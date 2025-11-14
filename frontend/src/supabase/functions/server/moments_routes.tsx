import { Context } from 'npm:hono@4';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as gcs from './gcs_service.tsx';
import * as pinecone from './pinecone_service.tsx';
import * as mongodb from './mongodb_service.tsx';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

/**
 * GET /get-moments
 * Fetch moments for the authenticated user
 * - Parents: see all moments they created
 * - Children: see only released moments
 */
export async function getMoments(c: Context) {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Verify user
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) {
      return c.json({ error: 'Unauthorized: Invalid token' }, 401);
    }

    // Get user profile to check role
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || !profileData) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    const userRole = profileData.role;

    // Fetch moments from MongoDB
    const mongoClient = await mongodb.getClient();
    const momentsCollection = mongoClient.db('timeless_love').collection('moments');

    let moments;
    if (userRole === 'parent') {
      // Parents see all their moments
      moments = await momentsCollection
        .find({ userId: user.id })
        .sort({ createdAt: -1 })
        .toArray();
    } else if (userRole === 'child') {
      // Children see only released moments
      const now = new Date();
      moments = await momentsCollection
        .find({
          childId: user.id,
          $or: [
            { isReleased: true },
            { releaseDate: { $lte: now } }
          ]
        })
        .sort({ createdAt: -1 })
        .toArray();
    } else {
      return c.json({ error: 'Invalid role' }, 400);
    }

    // Calculate similarity for each moment
    const momentsWithSimilarity = await Promise.all(
      moments.map(async (moment) => {
        try {
          // Query similar moments if vectorId exists
          if (moment.vectorId) {
            const similarMoments = await pinecone.querySimilar(moment.vectorId, 5);
            const maxSimilarity = similarMoments.length > 1 
              ? Math.max(...similarMoments.slice(1).map(m => m.score || 0))
              : 0;
            
            return {
              ...moment,
              id: moment._id.toString(),
              similarity: maxSimilarity,
            };
          }
          
          return {
            ...moment,
            id: moment._id.toString(),
            similarity: 0,
          };
        } catch (error) {
          console.error('Error calculating similarity:', error);
          return {
            ...moment,
            id: moment._id.toString(),
            similarity: 0,
          };
        }
      })
    );

    return c.json({ moments: momentsWithSimilarity });
  } catch (error) {
    console.error('Error in getMoments:', error);
    return c.json({ error: 'Internal server error while fetching moments' }, 500);
  }
}

/**
 * POST /create-moment
 * Create a new moment
 * - Generates vector embeddings
 * - Stores in MongoDB
 * - Uploads media to GCS if applicable
 */
export async function createMoment(c: Context) {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Verify user
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) {
      return c.json({ error: 'Unauthorized: Invalid token' }, 401);
    }

    // Get user profile
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profileData) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    // Only parents can create moments
    if (profileData.role !== 'parent') {
      return c.json({ error: 'Only parents can create moments' }, 403);
    }

    const body = await c.req.json();
    const { type, content, title, releaseDate, tags, childId, mediaData } = body;

    if (!content || !type) {
      return c.json({ error: 'Content and type are required' }, 400);
    }

    // Handle media upload if present
    let mediaUrl: string | undefined;
    let thumbnailUrl: string | undefined;
    
    if (mediaData && (type === 'image' || type === 'video')) {
      try {
        const bucketName = 'make-b79fc48d-moments';
        const fileName = `${user.id}/${Date.now()}_${Math.random().toString(36).substring(7)}`;
        
        // Upload to GCS
        const buffer = Buffer.from(mediaData, 'base64');
        await gcs.uploadFile(bucketName, fileName, buffer);
        
        // Get signed URL
        const signedUrl = await gcs.getSignedUrl(bucketName, fileName);
        mediaUrl = signedUrl;
        
        // TODO: Generate thumbnail for images/videos
        thumbnailUrl = signedUrl;
      } catch (error) {
        console.error('Error uploading media:', error);
        return c.json({ error: 'Failed to upload media' }, 500);
      }
    }

    // Generate vector embedding for content
    let vectorId: string | undefined;
    try {
      const embedding = await pinecone.createEmbedding(content);
      
      // Store in Pinecone
      const momentId = `moment_${Date.now()}_${user.id}`;
      await pinecone.upsert([{
        id: momentId,
        values: embedding,
        metadata: {
          userId: user.id,
          childId: childId || '',
          type,
          content: content.substring(0, 500), // Limit metadata size
          createdAt: new Date().toISOString(),
        }
      }]);
      
      vectorId = momentId;
    } catch (error) {
      console.error('Error creating embedding:', error);
      // Continue without embedding - not critical
    }

    // Create moment in MongoDB
    const mongoClient = await mongodb.getClient();
    const momentsCollection = mongoClient.db('timeless_love').collection('moments');

    const now = new Date();
    const scheduledReleaseDate = releaseDate ? new Date(releaseDate) : null;
    const isReleased = !scheduledReleaseDate || scheduledReleaseDate <= now;

    const newMoment = {
      userId: user.id,
      childId: childId || null,
      type,
      title: title || null,
      content,
      mediaUrl: mediaUrl || null,
      thumbnailUrl: thumbnailUrl || null,
      releaseDate: scheduledReleaseDate,
      isReleased,
      tags: tags || [],
      vectorId: vectorId || null,
      createdBy: user.id,
      createdByName: profileData.display_name || profileData.email || 'Parent',
      createdAt: now,
      updatedAt: now,
    };

    const result = await momentsCollection.insertOne(newMoment);

    // Return created moment
    const createdMoment = {
      ...newMoment,
      id: result.insertedId.toString(),
      similarity: 0,
    };

    return c.json({ moment: createdMoment }, 201);
  } catch (error) {
    console.error('Error in createMoment:', error);
    return c.json({ error: 'Internal server error while creating moment' }, 500);
  }
}

/**
 * POST /chat-moments
 * AI chatbot for moments
 * - Helps parents create meaningful moments
 * - Helps children explore their memories
 */
export async function chatMoments(c: Context) {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Verify user
    const { data: { user }, error: userError } = await supabase.auth.getUser(accessToken);
    if (userError || !user) {
      return c.json({ error: 'Unauthorized: Invalid token' }, 401);
    }

    const body = await c.req.json();
    const { message, context } = body;

    if (!message) {
      return c.json({ error: 'Message is required' }, 400);
    }

    const userRole = context?.userRole || 'parent';
    const recentMoments = context?.recentMoments || [];

    // Build context for AI
    let systemPrompt = '';
    if (userRole === 'parent') {
      systemPrompt = `You are a helpful assistant for Timeless Love, a family memory preservation platform. 
You help parents create meaningful moments, virtues, and values to share with their children.
Be warm, supportive, and offer creative suggestions for moments they can create.
Focus on emotional connection, life lessons, and cherished memories.
Keep responses concise and actionable.`;
    } else {
      systemPrompt = `You are a helpful assistant for Timeless Love, helping children explore precious moments from their parents.
Be warm, encouraging, and help children understand the meaning behind their parents' messages.
Answer questions about memories and help them reflect on the love and wisdom shared.
Keep responses age-appropriate and positive.`;
    }

    // Add context about recent moments
    let contextText = '';
    if (recentMoments.length > 0) {
      contextText = '\n\nRecent moments:\n' + recentMoments
        .map((m: any) => `- ${m.type}: ${m.content?.substring(0, 100)}`)
        .join('\n');
    }

    // Call OpenAI (or use a simple mock response for now)
    // TODO: Integrate with actual AI service (OpenAI, Anthropic, etc.)
    
    // Mock response for now
    let response = '';
    
    if (userRole === 'parent') {
      if (message.toLowerCase().includes('virtue') || message.toLowerCase().includes('value')) {
        response = "That's a beautiful idea! Here are some virtues you could share:\n\n" +
          "✨ **Kindness**: 'Always be kind to others, even when it's hard. Kindness is a superpower that makes the world better.'\n\n" +
          "💪 **Courage**: 'Courage isn't the absence of fear - it's choosing to act despite being afraid.'\n\n" +
          "🙏 **Gratitude**: 'Be grateful for what you have. Gratitude transforms ordinary days into blessings.'\n\n" +
          "Would you like help writing a specific moment about any of these?";
      } else if (message.toLowerCase().includes('help') || message.toLowerCase().includes('suggest')) {
        response = "I'd love to help you create a meaningful moment! Here are some ideas:\n\n" +
          "📝 **Family Values**: Share an important value and why it matters to your family\n" +
          "📸 **Memory with Story**: Upload a photo and tell the story behind it\n" +
          "💡 **Life Lesson**: Share wisdom you've learned that you want to pass on\n" +
          "🎯 **Future Message**: Write something for your child to read when they're older\n\n" +
          "What type of moment would you like to create?";
      } else {
        response = "That sounds like a wonderful moment to share! When creating moments, consider:\n\n" +
          "• **Be specific**: Share concrete examples and stories\n" +
          "• **Be genuine**: Write from your heart\n" +
          "• **Be timeless**: Focus on values that will matter years from now\n" +
          "• **Add context**: Explain why this moment or message is important\n\n" +
          "Would you like me to help you refine your message?";
      }
    } else {
      // Child responses
      if (message.toLowerCase().includes('brave') || message.toLowerCase().includes('courage')) {
        response = "Your parents have shared some beautiful thoughts about bravery! 💪\n\n" +
          "Being brave doesn't mean you're never scared - it means you do important things even when you feel afraid. " +
          "Your parents want you to know that you have courage inside you, and they believe in you!\n\n" +
          "Would you like to see more moments about being brave?";
      } else {
        response = "That's a great question! 🌟\n\n" +
          "Your parents created these moments because they love you very much and want to share important things with you. " +
          "Each moment is like a treasure - a piece of their love and wisdom just for you.\n\n" +
          "Is there something specific you'd like to know about any of your moments?";
      }
    }

    return c.json({ response });
  } catch (error) {
    console.error('Error in chatMoments:', error);
    return c.json({ error: 'Internal server error in chat' }, 500);
  }
}
