import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Heart, Upload, LogOut, Users, Calendar, Sparkles } from 'lucide-react';
import { UserProfile } from '../App';
import { UploadMemoryForm } from './UploadMemoryForm';
import { MemoryGallery } from './MemoryGallery';
import { MemoryCalendar } from './MemoryCalendar';
import { UploadSuccessToast } from './UploadSuccessToast';
import { ChildrenManagement } from './ChildrenManagement';
import { projectId } from '../utils/supabase/info';

interface ParentDashboardProps {
  accessToken: string;
  userProfile: UserProfile;
  onLogout: () => void;
  onNavigateToMoments?: () => void;
}

export interface Memory {
  id: string;
  parentId: string;
  title: string;
  description: string;
  fileUrl: string;
  filePath: string;
  fileType: string;
  tags: string[];
  releaseMode: 'immediate' | 'timed' | 'age_unlock';
  recipientId: string;
  unlockAge?: string | null;
  releaseDate?: string;
  status: string;
  processingStage?: string;
  isReleased?: boolean;
  deliveredAt?: string | null;
  createdAt: string;
  metadata: {
    fileSize: number;
    originalName: string;
  };
  enrichment?: {
    aiCaption: string;
    detectedObjects: string[];
    emotionalTone: string;
    ageAppropriate: boolean;
    suggestedTags: string[];
    processingStage?: string;
  };
}

export interface Child {
  id: string;
  displayName: string;
  role: string;
  dateOfBirth: string;
  favoriteColor: string;
}

export function ParentDashboard({ accessToken, userProfile, onLogout, onNavigateToMoments }: ParentDashboardProps) {
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [children, setChildren] = useState<Child[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'gallery' | 'calendar'>('gallery');
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [activeTab, setActiveTab] = useState<'memories' | 'children'>('memories');

  useEffect(() => {
    fetchMemories();
    fetchChildren();
  }, []);

  const fetchMemories = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/get-memories`,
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

  const fetchChildren = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/get-children`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setChildren(data.children || []);
      }
    } catch (error) {
      console.error('Error fetching children:', error);
    }
  };

  const handleUploadSuccess = (newMemory: Memory) => {
    setMemories([newMemory, ...memories]);
    setShowUploadForm(false);
    setShowSuccessToast(true);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
            <div>
              <h1 className="text-gray-900">Timeless Love</h1>
              <p className="text-sm text-gray-600">Welcome, {userProfile.displayName}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setShowUploadForm(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Memory
            </Button>
            <Button
              onClick={onLogout}
              variant="outline"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('memories')}
            className={`pb-3 px-4 transition-colors ${
              activeTab === 'memories'
                ? 'border-b-2 border-purple-600 text-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              <span>Memories</span>
            </div>
          </button>
          {onNavigateToMoments && (
            <button
              onClick={onNavigateToMoments}
              className="pb-3 px-4 transition-colors text-gray-600 hover:text-gray-900"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>Moments</span>
              </div>
            </button>
          )}
          <button
            onClick={() => setActiveTab('children')}
            className={`pb-3 px-4 transition-colors ${
              activeTab === 'children'
                ? 'border-b-2 border-purple-600 text-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Children</span>
            </div>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'children' ? (
          <ChildrenManagement accessToken={accessToken} />
        ) : (
          <>
            {/* Children Section */}
            {children.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="w-5 h-5 text-purple-600" />
                  <h2 className="text-xl text-gray-900">Your Children</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {children.map((child) => (
                    <div
                      key={child.id}
                      className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
                    >
                      <div
                        className="w-12 h-12 rounded-full mb-3 flex items-center justify-center text-white"
                        style={{ backgroundColor: child.favoriteColor?.toLowerCase() || '#9333ea' }}
                      >
                        {child.displayName.charAt(0).toUpperCase()}
                      </div>
                      <h3 className="text-gray-900">{child.displayName}</h3>
                      <p className="text-sm text-gray-500">
                        Birthday: {new Date(child.dateOfBirth).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Memories Section */}
            <div>
              <h2 className="text-xl text-gray-900 mb-4">Your Memories</h2>
              
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading memories...</p>
                </div>
              ) : memories.length === 0 ? (
                <div className="bg-white rounded-xl p-12 text-center shadow-sm">
                  <Upload className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl text-gray-900 mb-2">No memories yet</h3>
                  <p className="text-gray-600 mb-6">Start preserving precious moments for your children</p>
                  <Button
                    onClick={() => setShowUploadForm(true)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Your First Memory
                  </Button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-end gap-2 mb-4">
                    <Button
                      onClick={() => setViewMode('gallery')}
                      variant={viewMode === 'gallery' ? 'default' : 'outline'}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Gallery
                    </Button>
                    <Button
                      onClick={() => setViewMode('calendar')}
                      variant={viewMode === 'calendar' ? 'default' : 'outline'}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Calendar
                    </Button>
                  </div>
                  {viewMode === 'gallery' ? (
                    <MemoryGallery memories={memories} />
                  ) : (
                    <MemoryCalendar memories={memories} />
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Upload Form Modal */}
      {showUploadForm && (
        <UploadMemoryForm
          accessToken={accessToken}
          children={children}
          onSuccess={handleUploadSuccess}
          onClose={() => setShowUploadForm(false)}
        />
      )}

      {/* Upload Success Toast */}
      {showSuccessToast && (
        <UploadSuccessToast onClose={() => setShowSuccessToast(false)} />
      )}
    </div>
  );
}