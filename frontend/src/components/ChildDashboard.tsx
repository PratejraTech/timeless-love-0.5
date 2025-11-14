import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Sparkles, LogOut, Heart, Calendar, Mail, Pen } from 'lucide-react';
import { UserProfile } from '../App';
import { Memory } from './ParentDashboard';
import { ChildTimeline } from './ChildTimeline';
import { LetterToFutureSelf } from './children/LetterToFutureSelf';
import { projectId } from '../utils/supabase/info';
import { useAPIAuth } from '../lib/api/middleware';

interface ChildDashboardProps {
  accessToken: string;
  userProfile: UserProfile;
  onLogout: () => void;
  onNavigateToMoments?: () => void;
}

export function ChildDashboard({ accessToken, userProfile, onLogout, onNavigateToMoments }: ChildDashboardProps) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('timeline');
  const [showLetterBuilder, setShowLetterBuilder] = useState(false);

  // Initialize API middleware with auth token
  useAPIAuth(accessToken);

  useEffect(() => {
    fetchMemories();
  }, []);

  const fetchMemories = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/get-child-memories`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMemories(data.memories || []);
      }
    } catch (error) {
      console.error('Error fetching memories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateAge = () => {
    if (!userProfile.dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(userProfile.dateOfBirth);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1;
    }
    return age;
  };

  const age = calculateAge();

  // Render Letter Builder modal
  if (showLetterBuilder) {
    return (
      <LetterToFutureSelf
        relationshipId="demo-relationship" // TODO: Get from user profile
        toRoleProfileId={userProfile.id}
        childAge={age || 10}
        onClose={() => setShowLetterBuilder(false)}
        onSaved={() => {
          setShowLetterBuilder(false);
          // Optionally refresh timeline
        }}
      />
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: userProfile.favoriteColor?.toLowerCase() || '#9333ea' }}
              >
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-gray-900">Hello, {userProfile.displayName}! ✨</h1>
                <p className="text-sm text-gray-600">
                  {age !== null && `${age} years old • `}
                  {memories.length} {memories.length === 1 ? 'memory' : 'memories'} waiting for you
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="hidden md:flex gap-2">
                <Button
                  variant={viewMode === 'timeline' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('timeline')}
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Timeline
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Gallery
                </Button>
              </div>
              {onNavigateToMoments && (
                <Button
                  onClick={onNavigateToMoments}
                  variant="outline"
                  size="sm"
                  className="bg-gradient-to-r from-[#5b8fa3] to-[#ff9f7f] hover:opacity-90 text-white border-none"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Moments
                </Button>
              )}
              <Button
                onClick={onLogout}
                variant="outline"
                size="sm"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Letter to Future Self CTA */}
        <div className="mb-8">
          <div 
            onClick={() => setShowLetterBuilder(true)}
            className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 cursor-pointer hover:shadow-lg transition-all transform hover:scale-[1.02] group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white/20 backdrop-blur rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Mail className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white mb-1">
                    Letter to My Future Self ✨
                  </h3>
                  <p className="text-white/90 text-sm">
                    Capture this moment and send it to yourself in the future
                  </p>
                </div>
              </div>
              <Button 
                variant="secondary" 
                className="bg-white text-purple-600 hover:bg-white/90"
                onClick={() => setShowLetterBuilder(true)}
              >
                <Pen className="w-4 h-4 mr-2" />
                Start Writing
              </Button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your memories...</p>
          </div>
        ) : memories.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-10 h-10 text-purple-500" />
            </div>
            <h2 className="text-2xl text-gray-900 mb-3">No memories yet</h2>
            <p className="text-gray-600 max-w-md mx-auto">
              Your parents haven't shared any memories with you yet, or they might be scheduled for later. 
              Check back soon! 💫
            </p>
          </div>
        ) : viewMode === 'timeline' ? (
          <ChildTimeline memories={memories} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {memories.map((memory) => (
              <div
                key={memory.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100"
              >
                <div className="aspect-video bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                  {memory.fileType.startsWith('image/') ? (
                    <img
                      src={memory.fileUrl}
                      alt={memory.title}
                      className="w-full h-full object-cover"
                    />
                  ) : memory.fileType.startsWith('video/') ? (
                    <video
                      src={memory.fileUrl}
                      className="w-full h-full object-cover"
                      controls
                    />
                  ) : (
                    <Sparkles className="w-12 h-12 text-purple-400" />
                  )}
                </div>
                
                <div className="p-4">
                  <h3 className="text-gray-900 mb-2">{memory.title}</h3>
                  {memory.description && (
                    <p className="text-sm text-gray-600 mb-3">{memory.description}</p>
                  )}
                  
                  {memory.tags && memory.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {memory.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  
                  <div className="text-xs text-gray-400">
                    {new Date(memory.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}