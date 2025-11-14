import { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Gift, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Memory } from './ParentDashboard';

interface MemoryCalendarProps {
  memories: Memory[];
}

export function MemoryCalendar({ memories }: MemoryCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Get memories scheduled for a specific date
  const getMemoriesForDate = (date: Date) => {
    return memories.filter((memory) => {
      if (!memory.releaseDate) return false;
      const releaseDate = new Date(memory.releaseDate);
      return (
        releaseDate.getDate() === date.getDate() &&
        releaseDate.getMonth() === date.getMonth() &&
        releaseDate.getFullYear() === date.getFullYear()
      );
    });
  };

  // Generate calendar days
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const days = getDaysInMonth(currentDate);
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isPast = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const selectedMemories = selectedDate ? getMemoriesForDate(selectedDate) : [];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl text-foreground flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-[#5b8fa3]" />
            Memory Schedule
          </h3>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={previousMonth}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm text-foreground min-w-[150px] text-center">
              {monthName}
            </span>
            <Button variant="outline" size="sm" onClick={nextMonth}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Day headers */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center text-xs text-muted-foreground p-2">
              {day}
            </div>
          ))}

          {/* Calendar days */}
          {days.map((day, index) => {
            const memoriesOnDay = day ? getMemoriesForDate(day) : [];
            const hasMemories = memoriesOnDay.length > 0;
            const isSelected = selectedDate && day && 
              selectedDate.getDate() === day.getDate() &&
              selectedDate.getMonth() === day.getMonth() &&
              selectedDate.getFullYear() === day.getFullYear();

            return (
              <button
                key={index}
                onClick={() => day && setSelectedDate(day)}
                disabled={!day}
                className={`
                  aspect-square p-2 rounded-lg text-sm relative transition-all
                  ${!day ? 'invisible' : ''}
                  ${isToday(day) ? 'bg-[#5b8fa3]/10 border-2 border-[#5b8fa3]' : 'border border-border'}
                  ${isPast(day) && !isToday(day) ? 'text-muted-foreground' : 'text-foreground'}
                  ${isSelected ? 'bg-[#5b8fa3] text-white' : 'hover:bg-muted'}
                  ${hasMemories && !isSelected ? 'bg-[#ff9f7f]/10' : ''}
                `}
              >
                {day && (
                  <>
                    <span className="block">{day.getDate()}</span>
                    {hasMemories && (
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                        {memoriesOnDay.slice(0, 3).map((_, i) => (
                          <div
                            key={i}
                            className={`w-1 h-1 rounded-full ${
                              isSelected ? 'bg-white' : 'bg-[#ff9f7f]'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[#5b8fa3]/10 border-2 border-[#5b8fa3] rounded"></div>
            <span>Today</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[#ff9f7f]/10 border border-border rounded"></div>
            <span>Has scheduled memories</span>
          </div>
        </div>
      </div>

      {/* Selected Date Details */}
      {selectedDate && selectedMemories.length > 0 && (
        <div className="border-t border-border pt-6">
          <h4 className="text-foreground mb-4 flex items-center gap-2">
            <Gift className="w-4 h-4 text-[#ff9f7f]" />
            Memories scheduled for {selectedDate.toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric', 
              year: 'numeric' 
            })}
          </h4>
          <div className="space-y-3">
            {selectedMemories.map((memory) => (
              <div
                key={memory.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted hover:bg-muted/70 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-[#ff9f7f]/10 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-[#ff9f7f]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{memory.title}</p>
                  {memory.description && (
                    <p className="text-xs text-muted-foreground truncate mt-1">
                      {memory.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs px-2 py-1 rounded-full bg-[#5b8fa3]/10 text-[#5b8fa3]">
                      {memory.releaseMode === 'timed' ? 'Timed Release' : 'Age Unlock'}
                    </span>
                    {memory.enrichment?.processingStage && (
                      <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                        ✓ Ready
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedDate && selectedMemories.length === 0 && (
        <div className="border-t border-border pt-6 text-center text-muted-foreground text-sm">
          No memories scheduled for this date
        </div>
      )}
    </div>
  );
}
