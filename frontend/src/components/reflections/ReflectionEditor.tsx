/**
 * Reflection Editor
 * Create and edit reflections with text, voice, or video
 */

'use client';

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { 
  X, 
  Save, 
  Sparkles, 
  Heart,
  Tag,
  Lock,
  Share2,
  Mic,
  Video as VideoIcon,
  StopCircle,
  Play
} from 'lucide-react';
import { GuardrailsStatus } from '../GuardrailsFeedback';
import type { Reflection, ReflectionPrompt, ReflectionType } from './types';

interface ReflectionEditorProps {
  type: ReflectionType;
  prompt?: ReflectionPrompt | null;
  initialData?: Partial<Reflection>;
  onSave: (reflection: Partial<Reflection>) => void;
  onCancel: () => void;
}

export function ReflectionEditor({
  type,
  prompt,
  initialData,
  onSave,
  onCancel,
}: ReflectionEditorProps) {
  const [content, setContent] = useState(initialData?.content || '');
  const [emotions, setEmotions] = useState<string[]>(initialData?.emotions || []);
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [isPrivate, setIsPrivate] = useState(initialData?.isPrivate ?? false);
  const [shareWithChild, setShareWithChild] = useState(initialData?.shareWithChild ?? false);
  const [isValidating, setIsValidating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const emotionOptions = [
    { label: 'Joy', emoji: '😊', color: 'bg-yellow-100 border-yellow-300' },
    { label: 'Pride', emoji: '🌟', color: 'bg-amber-100 border-amber-300' },
    { label: 'Love', emoji: '❤️', color: 'bg-rose-100 border-rose-300' },
    { label: 'Gratitude', emoji: '🙏', color: 'bg-green-100 border-green-300' },
    { label: 'Hope', emoji: '🌈', color: 'bg-blue-100 border-blue-300' },
    { label: 'Nostalgia', emoji: '🕰️', color: 'bg-purple-100 border-purple-300' },
    { label: 'Peace', emoji: '☮️', color: 'bg-teal-100 border-teal-300' },
    { label: 'Wonder', emoji: '✨', color: 'bg-pink-100 border-pink-300' },
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const toggleEmotion = (emotion: string) => {
    if (emotions.includes(emotion)) {
      setEmotions(emotions.filter(e => e !== emotion));
    } else {
      setEmotions([...emotions, emotion]);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;

    setIsValidating(true);

    // Simulate validation delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    onSave({
      content,
      emotions,
      tags,
      isPrivate,
      shareWithChild,
      type,
      promptId: prompt?.id,
      relatedMemories: prompt?.relatedMemories || [],
      relatedMoments: prompt?.relatedMoments || [],
    });

    setIsValidating(false);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between rounded-t-2xl z-10">
          <div>
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-amber-500" />
              New Reflection
            </h2>
            {prompt && (
              <p className="text-sm text-muted-foreground mt-1">
                {prompt.prompt}
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Recording Controls for Voice/Video */}
          {(type === 'voice' || type === 'video') && (
            <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 mx-auto bg-white rounded-full flex items-center justify-center">
                  {type === 'voice' ? (
                    <Mic className="w-10 h-10 text-purple-500" />
                  ) : (
                    <VideoIcon className="w-10 h-10 text-pink-500" />
                  )}
                </div>

                {isRecording ? (
                  <>
                    <div className="text-2xl font-mono font-bold text-purple-700">
                      {formatDuration(recordingDuration)}
                    </div>
                    <div className="flex gap-2 justify-center">
                      <Button
                        onClick={() => setIsRecording(false)}
                        variant="outline"
                        className="gap-2"
                      >
                        <StopCircle className="w-4 h-4" />
                        Stop
                      </Button>
                    </div>
                    <div className="flex gap-1 justify-center">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <motion.div
                          key={i}
                          className="w-2 bg-purple-500 rounded-full"
                          animate={{
                            height: [10, 30, 10],
                          }}
                          transition={{
                            duration: 0.5,
                            repeat: Infinity,
                            delay: i * 0.1,
                          }}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-muted-foreground">
                      {type === 'voice' ? 'Record your voice' : 'Record a video message'}
                    </p>
                    <Button
                      onClick={() => setIsRecording(true)}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Recording
                    </Button>
                  </>
                )}
              </div>
            </Card>
          )}

          {/* Text Editor */}
          {type === 'text' && (
            <div className="space-y-2">
              <Label htmlFor="reflection-content">Your Reflection</Label>
              <Textarea
                id="reflection-content"
                placeholder="Share your thoughts, feelings, and insights..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                className="resize-none"
              />
              <div className="text-xs text-muted-foreground text-right">
                {content.length} characters
              </div>
            </div>
          )}

          {/* Validation Status */}
          {isValidating && <GuardrailsStatus isValidating={true} />}

          {/* Emotions */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              How are you feeling?
            </Label>
            <div className="flex flex-wrap gap-2">
              {emotionOptions.map((emotion) => (
                <button
                  key={emotion.label}
                  onClick={() => toggleEmotion(emotion.label.toLowerCase())}
                  className={`px-3 py-2 rounded-full border-2 transition-all ${
                    emotions.includes(emotion.label.toLowerCase())
                      ? emotion.color + ' scale-105'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-1">{emotion.emoji}</span>
                  <span className="text-sm">{emotion.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Tags
            </Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
              />
              <Button onClick={handleAddTag} variant="outline">
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    {tag}
                    <button onClick={() => handleRemoveTag(tag)}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Privacy Settings */}
          <Card className="p-4 space-y-4 bg-blue-50 border-blue-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                <div>
                  <Label htmlFor="private" className="cursor-pointer">
                    Keep Private
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Only you can see this reflection
                  </p>
                </div>
              </div>
              <Switch
                id="private"
                checked={isPrivate}
                onCheckedChange={setIsPrivate}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2 className="w-4 h-4" />
                <div>
                  <Label htmlFor="share" className="cursor-pointer">
                    Share with Child
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Send a moderated version to their feed
                  </p>
                </div>
              </div>
              <Switch
                id="share"
                checked={shareWithChild}
                onCheckedChange={setShareWithChild}
                disabled={isPrivate}
              />
            </div>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onCancel} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!content.trim() || isValidating}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              {isValidating ? (
                'Validating...'
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Reflection
                </>
              )}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
