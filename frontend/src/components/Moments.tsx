import { useState, useEffect, useRef } from 'react';
import { Send, Plus, Calendar, Heart, Image, Video, FileText, Sparkles, MessageSquare, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';
import { projectId } from '../utils/supabase/info';
import { motion, AnimatePresence } from 'motion/react';

interface MomentsProps {
  accessToken: string;
  userRole: 'parent' | 'child';
  userId: string;
  userName: string;
  onBack?: () => void;
}

interface Moment {
  id: string;
  type: 'text' | 'image' | 'video' | 'virtue' | 'value';
  content: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  title?: string;
  releaseDate?: string;
  isReleased: boolean;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  tags?: string[];
  similarity?: number; // Vector similarity score
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export function Moments({ accessToken, userRole, userId, userName, onBack }: MomentsProps) {
  const [moments, setMoments] = useState<Moment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddMode, setIsAddMode] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // New moment form
  const [newMoment, setNewMoment] = useState({
    type: 'text' as Moment['type'],
    content: '',
    title: '',
    releaseDate: '',
    tags: [] as string[],
  });

  useEffect(() => {
    fetchMoments();
    initializeChat();
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const fetchMoments = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/get-moments`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMoments(data.moments || []);
      }
    } catch (error) {
      console.error('Error fetching moments:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const initializeChat = () => {
    setChatMessages([
      {
        id: '1',
        role: 'assistant',
        content: userRole === 'parent' 
          ? "Hello! I'm here to help you create meaningful moments and memories for your children. What would you like to share today?"
          : "Hi! I'm here to help you explore the special moments your parents have shared with you. Feel free to ask me anything!",
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput,
      timestamp: new Date().toISOString(),
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/chat-moments`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: chatInput,
            context: {
              userRole,
              recentMoments: moments.slice(0, 5),
            },
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const assistantMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.response,
          timestamp: new Date().toISOString(),
        };
        setChatMessages(prev => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('Error sending chat message:', error);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleCreateMoment = async () => {
    if (!newMoment.content.trim()) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/create-moment`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(newMoment),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMoments(prev => [data.moment, ...prev]);
        setIsAddMode(false);
        setNewMoment({
          type: 'text',
          content: '',
          title: '',
          releaseDate: '',
          tags: [],
        });
      }
    } catch (error) {
      console.error('Error creating moment:', error);
    }
  };

  const getMomentIcon = (type: Moment['type']) => {
    switch (type) {
      case 'image': return <Image className="w-5 h-5" />;
      case 'video': return <Video className="w-5 h-5" />;
      case 'virtue': return <Sparkles className="w-5 h-5" />;
      case 'value': return <Heart className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getMomentColor = (type: Moment['type']) => {
    switch (type) {
      case 'image': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'video': return 'bg-purple-500/10 text-purple-600 border-purple-500/20';
      case 'virtue': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      case 'value': return 'bg-rose-500/10 text-rose-600 border-rose-500/20';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f8f5f1] via-white to-[#f8f5f1]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div 
                className="w-10 h-10 bg-gradient-to-br from-[#5b8fa3] to-[#ff9f7f] rounded-full flex items-center justify-center"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              >
                <Sparkles className="w-5 h-5 text-white" />
              </motion.div>
              <div>
                <h1 className="text-xl font-semibold text-[#2c2c2c]">Moments</h1>
                <p className="text-sm text-muted-foreground">Cherished memories and values</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {userRole === 'parent' && (
                <Dialog open={isAddMode} onOpenChange={setIsAddMode}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-[#5b8fa3] to-[#ff9f7f] hover:opacity-90 text-white">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Moment
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-[#ff9f7f]" />
                        Create a New Moment
                      </DialogTitle>
                      <DialogDescription>
                        Share a special memory, value, or virtue with your children
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                      <div>
                        <Label>Type of Moment</Label>
                        <div className="grid grid-cols-5 gap-2 mt-2">
                          {(['text', 'image', 'video', 'virtue', 'value'] as const).map((type) => (
                            <Button
                              key={type}
                              variant={newMoment.type === type ? 'default' : 'outline'}
                              className={`flex-col h-auto py-3 ${
                                newMoment.type === type ? 'bg-[#5b8fa3] text-white' : ''
                              }`}
                              onClick={() => setNewMoment({ ...newMoment, type })}
                            >
                              {getMomentIcon(type)}
                              <span className="text-xs mt-1 capitalize">{type}</span>
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="title">Title (Optional)</Label>
                        <Input
                          id="title"
                          value={newMoment.title}
                          onChange={(e) => setNewMoment({ ...newMoment, title: e.target.value })}
                          placeholder="Give your moment a title"
                        />
                      </div>

                      <div>
                        <Label htmlFor="content">
                          {newMoment.type === 'virtue' ? 'Virtue' : 
                           newMoment.type === 'value' ? 'Value' : 
                           'Message'}
                        </Label>
                        <Textarea
                          id="content"
                          value={newMoment.content}
                          onChange={(e) => setNewMoment({ ...newMoment, content: e.target.value })}
                          placeholder={
                            newMoment.type === 'virtue' ? 'Share a virtue you want to pass on...' :
                            newMoment.type === 'value' ? 'Share a value that\'s important to you...' :
                            'Write your message here...'
                          }
                          className="min-h-[120px]"
                        />
                      </div>

                      <div>
                        <Label htmlFor="releaseDate">Release Date (Optional)</Label>
                        <Input
                          id="releaseDate"
                          type="datetime-local"
                          value={newMoment.releaseDate}
                          onChange={(e) => setNewMoment({ ...newMoment, releaseDate: e.target.value })}
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          Leave empty to release immediately
                        </p>
                      </div>

                      <div className="flex gap-2 pt-4">
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => setIsAddMode(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          className="flex-1 bg-gradient-to-r from-[#5b8fa3] to-[#ff9f7f] text-white"
                          onClick={handleCreateMoment}
                        >
                          Create Moment
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
              {onBack && (
                <Button variant="ghost" onClick={onBack}>
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Moments Feed */}
        <ScrollArea className="h-[calc(100vh-300px)]" ref={scrollRef}>
          <AnimatePresence mode="popLayout">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Sparkles className="w-8 h-8 text-[#5b8fa3]" />
                </motion.div>
              </div>
            ) : moments.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#5b8fa3]/10 to-[#ff9f7f]/10 rounded-full mb-4">
                  <Sparkles className="w-8 h-8 text-[#5b8fa3]" />
                </div>
                <h3 className="text-lg font-semibold text-[#2c2c2c] mb-2">No moments yet</h3>
                <p className="text-muted-foreground mb-4">
                  {userRole === 'parent' 
                    ? 'Start creating beautiful moments for your children'
                    : 'Your parents haven\'t shared any moments yet'}
                </p>
                {userRole === 'parent' && (
                  <Button
                    className="bg-gradient-to-r from-[#5b8fa3] to-[#ff9f7f] text-white"
                    onClick={() => setIsAddMode(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Moment
                  </Button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-6 pb-6">
                {moments.map((moment, index) => (
                  <motion.div
                    key={moment.id}
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ 
                      duration: 0.5, 
                      delay: index * 0.1,
                      type: 'spring',
                      stiffness: 100
                    }}
                  >
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow border-l-4 border-l-[#5b8fa3]">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-10 h-10">
                              <AvatarFallback className="bg-gradient-to-br from-[#5b8fa3] to-[#ff9f7f] text-white">
                                {moment.createdByName.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-[#2c2c2c]">{moment.createdByName}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(moment.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </p>
                            </div>
                          </div>
                          <Badge variant="outline" className={getMomentColor(moment.type)}>
                            {getMomentIcon(moment.type)}
                            <span className="ml-1 capitalize">{moment.type}</span>
                          </Badge>
                        </div>
                        {moment.title && (
                          <CardTitle className="text-lg mt-3">{moment.title}</CardTitle>
                        )}
                      </CardHeader>
                      <CardContent>
                        {moment.mediaUrl && moment.type === 'image' && (
                          <motion.img
                            src={moment.mediaUrl}
                            alt={moment.title || 'Moment'}
                            className="w-full rounded-lg mb-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5 }}
                          />
                        )}
                        {moment.mediaUrl && moment.type === 'video' && (
                          <video
                            src={moment.mediaUrl}
                            controls
                            className="w-full rounded-lg mb-4"
                          />
                        )}
                        <motion.p
                          className="text-[#2c2c2c] leading-relaxed whitespace-pre-wrap"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          {moment.content}
                        </motion.p>
                        {moment.tags && moment.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-4">
                            {moment.tags.map((tag, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                        {moment.releaseDate && !moment.isReleased && (
                          <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>
                              Scheduled for {new Date(moment.releaseDate).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        {moment.similarity && moment.similarity > 0.7 && (
                          <motion.div
                            className="mt-4 p-3 bg-[#5b8fa3]/5 rounded-lg border border-[#5b8fa3]/20"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                          >
                            <div className="flex items-center gap-2 text-sm text-[#5b8fa3]">
                              <Sparkles className="w-4 h-4" />
                              <span>Related to other moments you've shared</span>
                            </div>
                          </motion.div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </ScrollArea>

        {/* Chat Interface */}
        <Card className="mt-6 bg-white/80 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#5b8fa3]" />
              <CardTitle className="text-lg">AI Assistant</CardTitle>
            </div>
            <CardDescription>
              Ask questions or get suggestions for creating meaningful moments
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Chat Messages */}
            <ScrollArea className="h-40 pr-4" ref={chatScrollRef}>
              <div className="space-y-3">
                {chatMessages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-lg ${
                        message.role === 'user'
                          ? 'bg-gradient-to-r from-[#5b8fa3] to-[#ff9f7f] text-white'
                          : 'bg-gray-100 text-[#2c2c2c]'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                    </div>
                  </motion.div>
                ))}
                {isChatLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-gray-100 p-3 rounded-lg">
                      <motion.div
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="flex gap-1"
                      >
                        <div className="w-2 h-2 bg-[#5b8fa3] rounded-full" />
                        <div className="w-2 h-2 bg-[#5b8fa3] rounded-full" />
                        <div className="w-2 h-2 bg-[#5b8fa3] rounded-full" />
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </div>
            </ScrollArea>

            {/* Chat Input */}
            <div className="flex gap-2">
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask me anything or share your thoughts..."
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!chatInput.trim() || isChatLoading}
                className="bg-gradient-to-r from-[#5b8fa3] to-[#ff9f7f] text-white"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
