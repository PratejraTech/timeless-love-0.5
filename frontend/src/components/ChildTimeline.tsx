import { Heart, Sparkles, Calendar } from 'lucide-react';
import { Memory } from './ParentDashboard';

interface ChildTimelineProps {
  memories: Memory[];
}

export function ChildTimeline({ memories }: ChildTimelineProps) {
  // Sort memories by creation date (newest first)
  const sortedMemories = [...memories].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Group memories by year
  const memoriesByYear = sortedMemories.reduce((acc, memory) => {
    const year = new Date(memory.createdAt).getFullYear();
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(memory);
    return acc;
  }, {} as Record<number, Memory[]>);

  const years = Object.keys(memoriesByYear).sort((a, b) => Number(b) - Number(a));

  const getMonthName = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  };

  return (
    <div className="space-y-8">
      {/* Timeline Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-white px-6 py-3 rounded-full shadow-sm">
          <Calendar className="w-5 h-5 text-purple-500" />
          <span className="text-gray-900">Your Memory Timeline</span>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-200 via-pink-200 to-blue-200" />

        {years.map((year) => (
          <div key={year} className="mb-12">
            {/* Year Marker */}
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white shadow-lg relative z-10">
                <span className="font-bold">{year}</span>
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-purple-200 to-transparent" />
            </div>

            {/* Memories for this year */}
            <div className="space-y-8 ml-8 pl-8">
              {memoriesByYear[Number(year)].map((memory, index) => (
                <div
                  key={memory.id}
                  className="relative"
                >
                  {/* Timeline dot */}
                  <div className="absolute -left-8 top-6 w-4 h-4 bg-white border-4 border-purple-400 rounded-full" />

                  {/* Memory Card */}
                  <div className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow overflow-hidden border border-gray-100">
                    <div className="md:flex">
                      {/* Media */}
                      <div className="md:w-2/5 aspect-video md:aspect-auto bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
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
                        ) : memory.fileType.startsWith('audio/') ? (
                          <div className="p-6 w-full">
                            <Sparkles className="w-12 h-12 text-purple-400 mx-auto mb-4" />
                            <audio src={memory.fileUrl} controls className="w-full" />
                          </div>
                        ) : (
                          <Sparkles className="w-16 h-16 text-purple-400" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="md:w-3/5 p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2 text-sm text-purple-600 mb-2">
                              <Heart className="w-4 h-4 fill-purple-600" />
                              <span>{getMonthName(memory.createdAt)}</span>
                            </div>
                            <h3 className="text-xl text-gray-900 mb-2">{memory.title}</h3>
                          </div>
                        </div>

                        {memory.description && (
                          <p className="text-gray-700 mb-4 leading-relaxed">
                            {memory.description}
                          </p>
                        )}

                        {/* Tags */}
                        {memory.tags && memory.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {memory.tags.map((tag, tagIndex) => (
                              <span
                                key={tagIndex}
                                className="px-3 py-1 rounded-full text-sm bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Love message for extra warmth */}
                        {index === 0 && memoriesByYear[Number(year)].length === 1 && (
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <p className="text-sm italic text-gray-500">
                              A precious moment captured with love 💖
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Timeline end */}
        <div className="flex items-center gap-4 ml-8">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center shadow-lg">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <p className="text-gray-500 italic">More memories to come... ✨</p>
        </div>
      </div>
    </div>
  );
}
