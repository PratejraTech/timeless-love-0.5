/**
 * Reflections Demo Page
 * Showcase the Parent Reflections Interface
 */

'use client';

import { FeatureDock } from '../../components/feature-dock/FeatureDock';
import { MotionProvider } from '../../lib/ui/motion';
import { Card } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Heart, PenLine, ArrowLeft, Sparkles } from 'lucide-react';

export default function ReflectionsDemoPage() {
  const headerSlot = (
    <Card className="p-6 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
            <PenLine className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold">Parent Reflections</h1>
            <p className="text-white/90">Capture your parenting journey with emotional intelligence</p>
          </div>
        </div>
        <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
          Parent Portal
        </Badge>
      </div>
    </Card>
  );

  return (
    <MotionProvider defaultPreset="smooth">
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-rose-50 to-purple-50">
        {/* Navigation */}
        <div className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.history.back()}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex gap-2">
              <Badge variant="outline">
                <Sparkles className="w-3 h-3 mr-1" />
                AI-Powered
              </Badge>
              <Badge variant="outline">
                <Heart className="w-3 h-3 mr-1" />
                Emotionally Intelligent
              </Badge>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <FeatureDock
            layout="tabs"
            panels={['reflections']}
            defaultActive="reflections"
            headerSlot={headerSlot}
            enableSearch={false}
            animationPreset="smooth"
          />

          {/* Info Section */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 bg-white/80 backdrop-blur-sm">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">AI-Curated Prompts</h3>
              <p className="text-sm text-muted-foreground">
                Get personalized reflection prompts based on your recent memories and family moments
              </p>
            </Card>

            <Card className="p-6 bg-white/80 backdrop-blur-sm">
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-pink-600" />
              </div>
              <h3 className="font-semibold mb-2">Emotional Insights</h3>
              <p className="text-sm text-muted-foreground">
                Track your emotions, discover patterns, and understand your parenting journey better
              </p>
            </Card>

            <Card className="p-6 bg-white/80 backdrop-blur-sm">
              <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mb-4">
                <PenLine className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="font-semibold mb-2">Share with Love</h3>
              <p className="text-sm text-muted-foreground">
                Send moderated reflections to your child's feed, creating a narrative of your family story
              </p>
            </Card>
          </div>

          {/* Features List */}
          <Card className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Reflections Features
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                  </div>
                  <div>
                    <strong>AI Prompts:</strong> Context-aware reflection suggestions
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                  </div>
                  <div>
                    <strong>Multi-Format:</strong> Text, voice, and video reflections
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                  </div>
                  <div>
                    <strong>Emotion Tagging:</strong> 8 emotions with visual picker
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                  </div>
                  <div>
                    <strong>Privacy Controls:</strong> Keep private or share with child
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                  </div>
                  <div>
                    <strong>Engagement:</strong> Like, comment, and expand reflections
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                  </div>
                  <div>
                    <strong>Moderation:</strong> All shared content passes guardrails
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                  </div>
                  <div>
                    <strong>Analytics:</strong> Insights, patterns, and streak tracking
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                  </div>
                  <div>
                    <strong>Beautiful Design:</strong> Calm, warm, emotionally aware
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </MotionProvider>
  );
}
