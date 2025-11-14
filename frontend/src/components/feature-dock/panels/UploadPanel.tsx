/**
 * Upload Panel
 * Upload new memories and moments
 */

'use client';

import { useState } from 'react';
import { PanelProps } from '../types';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Card } from '../../ui/card';
import { Upload, Image, Video, FileText, CheckCircle } from 'lucide-react';

export default function UploadPanel({ isActive }: PanelProps) {
  const [uploadType, setUploadType] = useState<'memory' | 'moment'>('memory');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    setUploading(true);
    // Simulate upload
    await new Promise(resolve => setTimeout(resolve, 2000));
    setUploading(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Type Selector */}
      <div className="flex gap-4">
        <Button
          variant={uploadType === 'memory' ? 'default' : 'outline'}
          onClick={() => setUploadType('memory')}
          className="flex-1"
        >
          <Image className="w-4 h-4 mr-2" />
          Upload Memory
        </Button>
        <Button
          variant={uploadType === 'moment' ? 'default' : 'outline'}
          onClick={() => setUploadType('moment')}
          className="flex-1"
        >
          <FileText className="w-4 h-4 mr-2" />
          Create Moment
        </Button>
      </div>

      {/* Upload Form */}
      <Card className="p-6 space-y-6">
        {uploadType === 'memory' ? (
          <>
            <h3 className="text-lg font-semibold">Upload a Memory</h3>

            {/* File Upload */}
            <div className="space-y-2">
              <Label>File</Label>
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Photos, videos, or documents
                </p>
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="A special moment..."
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Share the story behind this memory..."
                rows={4}
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input
                id="tags"
                placeholder="family, milestone, birthday..."
              />
            </div>
          </>
        ) : (
          <>
            <h3 className="text-lg font-semibold">Create a Moment</h3>

            {/* Moment Type */}
            <div className="space-y-2">
              <Label>Type</Label>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">Virtue</Button>
                <Button variant="outline" size="sm">Value</Button>
                <Button variant="outline" size="sm">Text</Button>
              </div>
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="moment-title">Title</Label>
              <Input
                id="moment-title"
                placeholder="The Power of Kindness"
              />
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="moment-content">Message</Label>
              <Textarea
                id="moment-content"
                placeholder="Share your wisdom and values..."
                rows={6}
              />
            </div>
          </>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button variant="outline" className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={uploading}
            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            {uploading ? (
              <>Uploading...</>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                {uploadType === 'memory' ? 'Upload Memory' : 'Create Moment'}
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Success Message */}
      {uploading && (
        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-center gap-2 text-green-700">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">
              {uploadType === 'memory' ? 'Memory' : 'Moment'} uploaded successfully!
            </span>
          </div>
        </Card>
      )}
    </div>
  );
}
