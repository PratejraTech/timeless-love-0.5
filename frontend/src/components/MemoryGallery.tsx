import { Image, Video, Music, FileText, Clock, Check, Lock, Sparkles } from 'lucide-react';
import { Memory } from './ParentDashboard';

interface MemoryGalleryProps {
  memories: Memory[];
}

export function MemoryGallery({ memories }: MemoryGalleryProps) {
  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return <Image className="w-5 h-5" />;
    if (fileType.startsWith('video/')) return <Video className="w-5 h-5" />;
    if (fileType.startsWith('audio/')) return <Music className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  const getReleaseModeLabel = (mode: string) => {
    switch (mode) {
      case 'immediate':
        return 'Released';
      case 'timed':
        return 'Scheduled';
      case 'age_unlock':
        return 'Age Locked';
      default:
        return mode;
    }
  };

  const getReleaseModeColor = (mode: string) => {
    switch (mode) {
      case 'immediate':
        return 'bg-green-100 text-green-700';
      case 'timed':
        return 'bg-blue-100 text-blue-700';
      case 'age_unlock':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getProcessingIcon = (status: string) => {
    switch (status) {
      case 'safe':
        return <Lock className="w-3 h-3" />;
      case 'enriched':
        return <Sparkles className="w-3 h-3" />;
      default:
        return <Check className="w-3 h-3" />;
    }
  };

  const getTagColor = (tag: string) => {
    const colors = [
      'bg-pink-100 text-pink-700',
      'bg-purple-100 text-purple-700',
      'bg-blue-100 text-blue-700',
      'bg-green-100 text-green-700',
      'bg-yellow-100 text-yellow-700',
      'bg-red-100 text-red-700',
    ];
    const hash = tag.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {memories.map((memory) => (
        <div
          key={memory.id}
          className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-100"
        >
          {/* Media Preview */}
          <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center relative">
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
              <div className="text-gray-400">
                {getFileIcon(memory.fileType)}
              </div>
            )}
            
            {/* Status Badges */}
            <div className="absolute top-3 right-3 flex flex-col gap-2">
              <div className={`px-3 py-1 rounded-full text-xs flex items-center gap-1 ${getReleaseModeColor(memory.releaseMode)}`}>
                {memory.releaseMode === 'immediate' ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Clock className="w-3 h-3" />
                )}
                {getReleaseModeLabel(memory.releaseMode)}
              </div>
              {memory.status && (
                <div className="px-3 py-1 rounded-full text-xs flex items-center gap-1 bg-green-100 text-green-700">
                  {getProcessingIcon(memory.status)}
                  Encrypted 🔐
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-4">
            <h3 className="text-gray-900 mb-2 line-clamp-1">{memory.title}</h3>
            
            {memory.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {memory.description}
              </p>
            )}

            {/* Tags */}
            {memory.tags && memory.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {memory.tags.slice(0, 3).map((tag, index) => (
                  <span
                    key={index}
                    className={`px-2 py-1 rounded-full text-xs ${getTagColor(tag)}`}
                  >
                    {tag}
                  </span>
                ))}
                {memory.tags.length > 3 && (
                  <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                    +{memory.tags.length - 3}
                  </span>
                )}
              </div>
            )}

            {/* Metadata */}
            <div className="flex items-center gap-2 text-xs text-gray-500 border-t pt-3">
              <div className="flex items-center gap-1">
                {getFileIcon(memory.fileType)}
                <span className="line-clamp-1">{memory.metadata.originalName}</span>
              </div>
            </div>

            <div className="text-xs text-gray-400 mt-1">
              {new Date(memory.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}