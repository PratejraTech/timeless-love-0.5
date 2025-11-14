import { assertEquals, assertExists, assert } from 'https://deno.land/std@0.192.0/testing/asserts.ts';
import { stub, restore } from 'https://deno.land/std@0.192.0/testing/mock.ts';

// Mock GCS Service for testing
class MockGCSService {
  private mockBucket = 'test-timeless-love-memories';
  private mockFiles = new Map<string, { buffer: ArrayBuffer; metadata: any }>();

  async initializeUserStorage(userId: string) {
    console.log(`[MOCK] Initializing storage for user: ${userId}`);
    return { 
      success: true, 
      bucket: this.mockBucket,
      userFolder: `users/${userId}/`
    };
  }

  async uploadFile(
    userId: string,
    memoryId: string,
    fileBuffer: ArrayBuffer,
    fileName: string,
    contentType: string
  ) {
    console.log(`[MOCK] Uploading file: ${fileName} for user: ${userId}`);
    
    if (!fileBuffer || fileBuffer.byteLength === 0) {
      return { 
        success: false, 
        error: 'Empty file buffer' 
      };
    }

    const path = `users/${userId}/memories/${memoryId}/${fileName}`;
    const metadata = {
      contentType,
      size: fileBuffer.byteLength,
      uploadedAt: new Date().toISOString(),
    };

    this.mockFiles.set(path, { buffer: fileBuffer, metadata });

    return {
      success: true,
      url: `https://storage.googleapis.com/${this.mockBucket}/${path}`,
      path,
      bucket: this.mockBucket,
    };
  }

  async downloadFile(userId: string, memoryId: string, fileName: string) {
    const path = `users/${userId}/memories/${memoryId}/${fileName}`;
    const file = this.mockFiles.get(path);

    if (!file) {
      return { 
        success: false, 
        error: 'File not found' 
      };
    }

    return {
      success: true,
      buffer: file.buffer,
      metadata: file.metadata,
    };
  }

  async deleteFile(userId: string, memoryId: string, fileName: string) {
    const path = `users/${userId}/memories/${memoryId}/${fileName}`;
    const existed = this.mockFiles.has(path);
    
    if (existed) {
      this.mockFiles.delete(path);
    }

    return {
      success: existed,
      error: existed ? null : 'File not found',
    };
  }

  async listUserFiles(userId: string) {
    const prefix = `users/${userId}/`;
    const files = Array.from(this.mockFiles.entries())
      .filter(([path]) => path.startsWith(prefix))
      .map(([path, data]) => ({
        path,
        size: data.metadata.size,
        contentType: data.metadata.contentType,
        uploadedAt: data.metadata.uploadedAt,
      }));

    return {
      success: true,
      files,
    };
  }

  // Test helper to clear mock data
  clearMockData() {
    this.mockFiles.clear();
  }

  // Test helper to get mock file count
  getMockFileCount() {
    return this.mockFiles.size;
  }
}

// Tests
Deno.test('GCS Service - Initialize User Storage', async () => {
  const mockGCS = new MockGCSService();
  const userId = 'test-user-123';

  const result = await mockGCS.initializeUserStorage(userId);

  assertEquals(result.success, true);
  assertExists(result.bucket);
  assertEquals(result.userFolder, `users/${userId}/`);
});

Deno.test('GCS Service - Upload File Success', async () => {
  const mockGCS = new MockGCSService();
  const userId = 'test-user-123';
  const memoryId = 'test-memory-456';
  const fileName = 'test-photo.jpg';
  const contentType = 'image/jpeg';
  
  // Create mock file buffer
  const encoder = new TextEncoder();
  const fileBuffer = encoder.encode('Mock image data').buffer;

  const result = await mockGCS.uploadFile(
    userId,
    memoryId,
    fileBuffer,
    fileName,
    contentType
  );

  assertEquals(result.success, true);
  assertExists(result.url);
  assertExists(result.path);
  assert(result.url?.includes(fileName));
  assertEquals(result.bucket, 'test-timeless-love-memories');
});

Deno.test('GCS Service - Upload Empty File Fails', async () => {
  const mockGCS = new MockGCSService();
  const userId = 'test-user-123';
  const memoryId = 'test-memory-456';
  const fileName = 'empty.jpg';
  const contentType = 'image/jpeg';
  
  // Empty buffer
  const fileBuffer = new ArrayBuffer(0);

  const result = await mockGCS.uploadFile(
    userId,
    memoryId,
    fileBuffer,
    fileName,
    contentType
  );

  assertEquals(result.success, false);
  assertExists(result.error);
});

Deno.test('GCS Service - Download File Success', async () => {
  const mockGCS = new MockGCSService();
  const userId = 'test-user-123';
  const memoryId = 'test-memory-456';
  const fileName = 'test-photo.jpg';
  const contentType = 'image/jpeg';
  
  const encoder = new TextEncoder();
  const originalData = 'Mock image data';
  const fileBuffer = encoder.encode(originalData).buffer;

  // Upload first
  await mockGCS.uploadFile(userId, memoryId, fileBuffer, fileName, contentType);

  // Then download
  const result = await mockGCS.downloadFile(userId, memoryId, fileName);

  assertEquals(result.success, true);
  assertExists(result.buffer);
  assertExists(result.metadata);
  
  const decoder = new TextDecoder();
  const downloadedData = decoder.decode(result.buffer);
  assertEquals(downloadedData, originalData);
});

Deno.test('GCS Service - Download Non-existent File Fails', async () => {
  const mockGCS = new MockGCSService();
  const userId = 'test-user-123';
  const memoryId = 'test-memory-456';
  const fileName = 'nonexistent.jpg';

  const result = await mockGCS.downloadFile(userId, memoryId, fileName);

  assertEquals(result.success, false);
  assertExists(result.error);
});

Deno.test('GCS Service - Delete File Success', async () => {
  const mockGCS = new MockGCSService();
  const userId = 'test-user-123';
  const memoryId = 'test-memory-456';
  const fileName = 'test-photo.jpg';
  const contentType = 'image/jpeg';
  
  const encoder = new TextEncoder();
  const fileBuffer = encoder.encode('Mock image data').buffer;

  // Upload first
  await mockGCS.uploadFile(userId, memoryId, fileBuffer, fileName, contentType);

  // Then delete
  const result = await mockGCS.deleteFile(userId, memoryId, fileName);

  assertEquals(result.success, true);
  
  // Verify file is gone
  const downloadResult = await mockGCS.downloadFile(userId, memoryId, fileName);
  assertEquals(downloadResult.success, false);
});

Deno.test('GCS Service - List User Files', async () => {
  const mockGCS = new MockGCSService();
  const userId = 'test-user-123';
  
  const encoder = new TextEncoder();
  const fileBuffer = encoder.encode('Mock data').buffer;

  // Upload multiple files
  await mockGCS.uploadFile(userId, 'memory-1', fileBuffer, 'photo1.jpg', 'image/jpeg');
  await mockGCS.uploadFile(userId, 'memory-2', fileBuffer, 'photo2.jpg', 'image/jpeg');
  await mockGCS.uploadFile(userId, 'memory-3', fileBuffer, 'video.mp4', 'video/mp4');

  const result = await mockGCS.listUserFiles(userId);

  assertEquals(result.success, true);
  assertEquals(result.files.length, 3);
  
  // Verify file metadata
  result.files.forEach(file => {
    assertExists(file.path);
    assertExists(file.contentType);
    assertExists(file.uploadedAt);
    assert(file.size > 0);
  });
});

Deno.test('GCS Service - Multiple Users Isolation', async () => {
  const mockGCS = new MockGCSService();
  const user1 = 'user-1';
  const user2 = 'user-2';
  
  const encoder = new TextEncoder();
  const fileBuffer = encoder.encode('Mock data').buffer;

  // Upload files for different users
  await mockGCS.uploadFile(user1, 'memory-1', fileBuffer, 'photo1.jpg', 'image/jpeg');
  await mockGCS.uploadFile(user2, 'memory-2', fileBuffer, 'photo2.jpg', 'image/jpeg');

  // List files for user1
  const user1Files = await mockGCS.listUserFiles(user1);
  assertEquals(user1Files.files.length, 1);

  // List files for user2
  const user2Files = await mockGCS.listUserFiles(user2);
  assertEquals(user2Files.files.length, 1);
});

Deno.test('GCS Service - Large File Upload', async () => {
  const mockGCS = new MockGCSService();
  const userId = 'test-user-123';
  const memoryId = 'test-memory-456';
  
  // Create a larger buffer (1MB)
  const largeBuffer = new ArrayBuffer(1024 * 1024);
  const view = new Uint8Array(largeBuffer);
  for (let i = 0; i < view.length; i++) {
    view[i] = i % 256;
  }

  const result = await mockGCS.uploadFile(
    userId,
    memoryId,
    largeBuffer,
    'large-video.mp4',
    'video/mp4'
  );

  assertEquals(result.success, true);
  assertExists(result.url);
  
  // Verify it can be downloaded
  const downloadResult = await mockGCS.downloadFile(userId, memoryId, 'large-video.mp4');
  assertEquals(downloadResult.success, true);
  assertEquals(downloadResult.buffer?.byteLength, 1024 * 1024);
});

Deno.test('GCS Service - File Path Security', async () => {
  const mockGCS = new MockGCSService();
  const userId = 'test-user-123';
  const memoryId = 'test-memory-456';
  
  // Test that file paths are properly scoped to user
  const encoder = new TextEncoder();
  const fileBuffer = encoder.encode('Mock data').buffer;

  const result = await mockGCS.uploadFile(
    userId,
    memoryId,
    fileBuffer,
    'photo.jpg',
    'image/jpeg'
  );

  assertEquals(result.success, true);
  assert(result.path?.startsWith(`users/${userId}/`));
});

console.log('✅ All GCS Service tests defined');
