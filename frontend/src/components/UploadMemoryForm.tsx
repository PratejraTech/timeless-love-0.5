import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { X, Upload, Image, Video, Music, FileText, Shield } from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { Memory, Child } from './ParentDashboard';
import { GuardrailsFeedback, GuardrailsStatus } from './GuardrailsFeedback';

interface UploadMemoryFormProps {
  accessToken: string;
  children: Child[];
  onSuccess: (memory: Memory) => void;
  onClose: () => void;
}

export function UploadMemoryForm({ accessToken, children, onSuccess, onClose }: UploadMemoryFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: '',
    releaseMode: 'immediate',
    recipientId: '',
    releaseDate: '',
    unlockAge: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [guardrailsError, setGuardrailsError] = useState<any>(null);
  const [isValidating, setIsValidating] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    if (!formData.title) {
      setError('Please enter a title');
      return;
    }

    if (formData.releaseMode === 'timed' && !formData.releaseDate) {
      setError('Please select a release date for timed delivery');
      return;
    }

    if (formData.releaseMode === 'age_unlock' && !formData.unlockAge) {
      setError('Please select an unlock age');
      return;
    }

    setIsUploading(true);
    setError('');
    setUploadProgress(10);

    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('title', formData.title);
      uploadFormData.append('description', formData.description);
      uploadFormData.append('tags', formData.tags);
      uploadFormData.append('releaseMode', formData.releaseMode);
      uploadFormData.append('recipientId', formData.recipientId);
      if (formData.releaseDate) {
        uploadFormData.append('releaseDate', formData.releaseDate);
      }
      if (formData.unlockAge) {
        uploadFormData.append('unlockAge', formData.unlockAge);
      }

      setUploadProgress(30);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/upload-memory`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
          body: uploadFormData,
        }
      );

      setUploadProgress(90);

      if (!response.ok) {
        const data = await response.json();
        
        // Check if it's a guardrails error
        if (response.status === 403 && data.reasons) {
          setGuardrailsError(data);
        } else {
          setError(data.error || 'Upload failed');
        }
        
        setIsUploading(false);
        setUploadProgress(0);
        return;
      }

      const data = await response.json();
      setUploadProgress(100);
      
      setTimeout(() => {
        onSuccess(data.memory);
      }, 500);
    } catch (err) {
      console.error('Upload error:', err);
      setError('Network error. Please try again.');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const getFileIcon = () => {
    if (!file) return <Upload className="w-8 h-8 text-gray-400" />;
    
    if (file.type.startsWith('image/')) return <Image className="w-8 h-8 text-purple-500" />;
    if (file.type.startsWith('video/')) return <Video className="w-8 h-8 text-pink-500" />;
    if (file.type.startsWith('audio/')) return <Music className="w-8 h-8 text-blue-500" />;
    return <FileText className="w-8 h-8 text-gray-500" />;
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between rounded-t-3xl">
          <h2 className="text-2xl text-gray-900">Upload a Memory</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isUploading}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* File Upload */}
          <div>
            <Label>Select File</Label>
            <div className="mt-2 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-400 transition-colors">
              <input
                type="file"
                accept="image/*,video/*,audio/*,.pdf,.txt"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                disabled={isUploading}
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <div className="flex flex-col items-center">
                  {getFileIcon()}
                  <p className="mt-2 text-gray-900">
                    {file ? file.name : 'Click to select a file'}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    Photos, videos, audio, or documents
                  </p>
                  {file && (
                    <p className="text-sm text-gray-500 mt-1">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  )}
                </div>
              </label>
            </div>
          </div>

          {/* Title */}
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              type="text"
              placeholder="A special moment..."
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              disabled={isUploading}
              required
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Share the story behind this memory..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              disabled={isUploading}
            />
          </div>

          {/* Tags */}
          <div>
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              type="text"
              placeholder="joy, family, birthday (comma separated)"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              disabled={isUploading}
            />
          </div>

          {/* Recipient */}
          {children.length > 0 && (
            <div>
              <Label htmlFor="recipient">For which child?</Label>
              <Select
                value={formData.recipientId}
                onValueChange={(value) => setFormData({ ...formData, recipientId: value })}
                disabled={isUploading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a child (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All children</SelectItem>
                  {children.map((child) => (
                    <SelectItem key={child.id} value={child.id}>
                      {child.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Release Mode */}
          <div>
            <Label htmlFor="releaseMode">When should this be revealed?</Label>
            <Select
              value={formData.releaseMode}
              onValueChange={(value) => setFormData({ ...formData, releaseMode: value })}
              disabled={isUploading}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="immediate">Immediately</SelectItem>
                <SelectItem value="timed">On a specific date</SelectItem>
                <SelectItem value="age_unlock">When they reach a certain age</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Release Date (conditional) */}
          {formData.releaseMode === 'timed' && (
            <div>
              <Label htmlFor="releaseDate">Release Date</Label>
              <Input
                id="releaseDate"
                type="date"
                value={formData.releaseDate}
                onChange={(e) => setFormData({ ...formData, releaseDate: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                disabled={isUploading}
                required
              />
            </div>
          )}

          {/* Unlock Age (conditional) */}
          {formData.releaseMode === 'age_unlock' && (
            <div>
              <Label htmlFor="unlockAge">Unlock Age</Label>
              <Input
                id="unlockAge"
                type="number"
                value={formData.unlockAge}
                onChange={(e) => setFormData({ ...formData, unlockAge: e.target.value })}
                min="0"
                disabled={isUploading}
                required
              />
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Guardrails Feedback */}
          {guardrailsError && (
            <GuardrailsFeedback 
              error={guardrailsError} 
              onDismiss={() => setGuardrailsError(null)}
            />
          )}

          {/* Validation Status */}
          {isValidating && (
            <GuardrailsStatus isValidating={true} />
          )}

          {/* Upload Progress */}
          {isUploading && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Uploading...</span>
                <span className="text-sm text-gray-600">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isUploading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUploading || !file}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            >
              {isUploading ? 'Uploading...' : 'Upload Memory'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}