import { Storage } from 'npm:@google-cloud/storage@7';

// GCS Service for managing user buckets and media uploads
class GCSService {
  private storage: any;
  private projectId: string;
  private mainBucketName: string;

  constructor() {
    this.projectId = Deno.env.get('GCP_PROJECT_ID') || '';
    this.mainBucketName = Deno.env.get('GCS_BUCKET_NAME') || `${this.projectId}-timeless-love-media`;
    
    // Initialize GCS client with credentials from environment
    const credentials = Deno.env.get('GCP_SERVICE_ACCOUNT_KEY');
    
    if (credentials) {
      try {
        const credentialsJson = JSON.parse(credentials);
        this.storage = new Storage({
          projectId: this.projectId,
          credentials: credentialsJson,
        });
      } catch (error) {
        console.error('Error parsing GCP credentials:', error);
        // Fallback to default credentials (works in GCP environment)
        this.storage = new Storage({ projectId: this.projectId });
      }
    } else {
      // Use default credentials (works when running in GCP)
      this.storage = new Storage({ projectId: this.projectId });
    }
  }

  /**
   * Get or create user-specific folder structure in main bucket
   * Structure: /{userId}/memories/{memoryId}/
   *           /{userId}/profile/
   *           /{userId}/thumbnails/
   */
  private getUserPath(userId: string, folder: string = 'memories'): string {
    return `${userId}/${folder}`;
  }

  /**
   * Upload a file to user's GCS folder
   */
  async uploadFile(
    userId: string,
    memoryId: string,
    fileBuffer: ArrayBuffer,
    fileName: string,
    contentType: string
  ): Promise<{ success: boolean; url?: string; path?: string; error?: string }> {
    try {
      const bucket = this.storage.bucket(this.mainBucketName);
      const filePath = `${this.getUserPath(userId)}/${memoryId}/${fileName}`;
      const file = bucket.file(filePath);

      // Convert ArrayBuffer to Buffer
      const buffer = Buffer.from(fileBuffer);

      // Upload with metadata
      await file.save(buffer, {
        contentType,
        metadata: {
          cacheControl: 'public, max-age=31536000',
          metadata: {
            userId,
            memoryId,
            uploadedAt: new Date().toISOString(),
          },
        },
      });

      // Make file publicly readable (or use signed URLs for private access)
      // For this app, we'll use signed URLs for privacy
      const [url] = await file.getSignedUrl({
        action: 'read',
        expires: Date.now() + 365 * 24 * 60 * 60 * 1000, // 1 year
      });

      console.log(`File uploaded successfully to GCS: ${filePath}`);

      return {
        success: true,
        url,
        path: filePath,
      };
    } catch (error) {
      console.error('GCS upload error:', error);
      return {
        success: false,
        error: `Failed to upload to GCS: ${error}`,
      };
    }
  }

  /**
   * Get a signed URL for a file (for secure, time-limited access)
   */
  async getSignedUrl(
    filePath: string,
    expirationHours: number = 24
  ): Promise<{ success: boolean; url?: string; error?: string }> {
    try {
      const bucket = this.storage.bucket(this.mainBucketName);
      const file = bucket.file(filePath);

      const [url] = await file.getSignedUrl({
        action: 'read',
        expires: Date.now() + expirationHours * 60 * 60 * 1000,
      });

      return {
        success: true,
        url,
      };
    } catch (error) {
      console.error('Error generating signed URL:', error);
      return {
        success: false,
        error: `Failed to generate signed URL: ${error}`,
      };
    }
  }

  /**
   * Delete a file from GCS
   */
  async deleteFile(filePath: string): Promise<{ success: boolean; error?: string }> {
    try {
      const bucket = this.storage.bucket(this.mainBucketName);
      await bucket.file(filePath).delete();

      console.log(`File deleted from GCS: ${filePath}`);

      return { success: true };
    } catch (error) {
      console.error('Error deleting file from GCS:', error);
      return {
        success: false,
        error: `Failed to delete file: ${error}`,
      };
    }
  }

  /**
   * List files for a user
   */
  async listUserFiles(userId: string, folder: string = 'memories'): Promise<string[]> {
    try {
      const bucket = this.storage.bucket(this.mainBucketName);
      const prefix = this.getUserPath(userId, folder);

      const [files] = await bucket.getFiles({ prefix });

      return files.map((file: any) => file.name);
    } catch (error) {
      console.error('Error listing files:', error);
      return [];
    }
  }

  /**
   * Create thumbnail/optimized version of an image
   */
  async createThumbnail(
    userId: string,
    memoryId: string,
    sourceFilePath: string,
    thumbnailBuffer: ArrayBuffer
  ): Promise<{ success: boolean; url?: string; path?: string; error?: string }> {
    try {
      const bucket = this.storage.bucket(this.mainBucketName);
      const thumbnailPath = `${userId}/thumbnails/${memoryId}_thumb.jpg`;
      const file = bucket.file(thumbnailPath);

      const buffer = Buffer.from(thumbnailBuffer);

      await file.save(buffer, {
        contentType: 'image/jpeg',
        metadata: {
          cacheControl: 'public, max-age=31536000',
          metadata: {
            userId,
            memoryId,
            sourceFile: sourceFilePath,
            createdAt: new Date().toISOString(),
          },
        },
      });

      const [url] = await file.getSignedUrl({
        action: 'read',
        expires: Date.now() + 365 * 24 * 60 * 60 * 1000,
      });

      return {
        success: true,
        url,
        path: thumbnailPath,
      };
    } catch (error) {
      console.error('Error creating thumbnail:', error);
      return {
        success: false,
        error: `Failed to create thumbnail: ${error}`,
      };
    }
  }

  /**
   * Initialize user storage structure (called on signup)
   */
  async initializeUserStorage(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const bucket = this.storage.bucket(this.mainBucketName);
      
      // Create placeholder files to establish folder structure
      const folders = ['memories', 'profile', 'thumbnails'];
      
      for (const folder of folders) {
        const placeholderPath = `${userId}/${folder}/.keep`;
        const file = bucket.file(placeholderPath);
        
        await file.save('', {
          contentType: 'text/plain',
          metadata: {
            metadata: {
              userId,
              createdAt: new Date().toISOString(),
              purpose: 'folder-placeholder',
            },
          },
        });
      }

      console.log(`Initialized storage structure for user: ${userId}`);

      return { success: true };
    } catch (error) {
      console.error('Error initializing user storage:', error);
      return {
        success: false,
        error: `Failed to initialize user storage: ${error}`,
      };
    }
  }
}

// Export singleton instance
export const gcsService = new GCSService();
