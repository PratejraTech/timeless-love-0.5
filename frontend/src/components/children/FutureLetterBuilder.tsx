/**
 * Future Letter Builder - Children's Portal
 * AI-assisted interactive letter builder with age-appropriate prompts
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, Star, Calendar, Smile, Target, Music, Book, Send, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';

interface FutureLetterBuilderProps {
  childId: string;
  childName: string;
  childAge: number;
  accessToken: string;
  onComplete?: () => void;
  onCancel?: () => void;
}

interface PromptCard {
  id: string;
  icon: any;
  category: string;
  question: string;
  placeholder: string;
  subPrompts?: string[];
  color: string;
}

export function FutureLetterBuilder({
  childId,
  childName,
  childAge,
  accessToken,
  onComplete,
  onCancel
}: FutureLetterBuilderProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState('');

  // Age-appropriate prompts
  const prompts: PromptCard[] = getAgeAppropriatePrompts(childAge);

  const handleNext = () => {
    if (currentStep < prompts.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleAnswerChange = (promptId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [promptId]: value
    }));
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      // Send to backend middleware (will be implemented)
      const response = await fetch('/api/middleware/interactions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          relationship_id: childId,
          to_role_profile_id: childId, // Future self
          body_text: compileLetter(answers, prompts),
          event_type: 'future_letter',
          topic_tags: ['future_self', 'reflection', 'goals'],
          metadata: {
            delivery_date: deliveryDate,
            child_age_at_creation: childAge,
            prompt_categories: prompts.map(p => p.category),
          }
        })
      });

      if (response.ok) {
        setShowCelebration(true);
        setTimeout(() => {
          onComplete?.();
        }, 3000);
      }
    } catch (error) {
      console.error('Error submitting letter:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const progress = ((currentStep + 1) / (prompts.length + 1)) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 md:p-8">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              scale: 0
            }}
            animate={{
              y: [null, Math.random() * window.innerHeight],
              scale: [0, 1, 0],
              rotate: [0, 360]
            }}
            transition={{
              duration: 5 + Math.random() * 5,
              repeat: Infinity,
              delay: Math.random() * 2
            }}
          >
            <Sparkles className="w-6 h-6 text-purple-300 opacity-40" />
          </motion.div>
        ))}
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg mb-4">
            <Sparkles className="w-5 h-5 text-purple-500" />
            <span className="font-semibold text-purple-900">Letter to My Future Self</span>
            <Sparkles className="w-5 h-5 text-purple-500" />
          </div>
          <h1 className="text-3xl md:text-4xl mb-2 text-purple-900">
            Hi {childName}! 👋
          </h1>
          <p className="text-lg text-purple-700">
            Let's write a special letter to your future self!
          </p>
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          className="h-3 bg-white/50 rounded-full mb-8 overflow-hidden backdrop-blur-sm"
        >
          <motion.div
            className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {currentStep < prompts.length ? (
            <PromptStep
              key={currentStep}
              prompt={prompts[currentStep]}
              answer={answers[prompts[currentStep].id] || ''}
              onAnswerChange={(value) => handleAnswerChange(prompts[currentStep].id, value)}
              onNext={handleNext}
              onPrev={handlePrev}
              isFirst={currentStep === 0}
              isLast={currentStep === prompts.length - 1}
            />
          ) : (
            <ReviewStep
              answers={answers}
              prompts={prompts}
              deliveryDate={deliveryDate}
              onDeliveryDateChange={setDeliveryDate}
              onSubmit={handleSubmit}
              onPrev={handlePrev}
              isLoading={isLoading}
            />
          )}
        </AnimatePresence>

        {/* Celebration Modal */}
        <AnimatePresence>
          {showCelebration && (
            <CelebrationModal childName={childName} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Prompt Step Component
function PromptStep({
  prompt,
  answer,
  onAnswerChange,
  onNext,
  onPrev,
  isFirst,
  isLast
}: {
  prompt: PromptCard;
  answer: string;
  onAnswerChange: (value: string) => void;
  onNext: () => void;
  onPrev: () => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const Icon = prompt.icon;

  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -100, opacity: 0 }}
      transition={{ type: "spring", damping: 20 }}
    >
      <Card className="bg-white/90 backdrop-blur-sm border-2 shadow-2xl">
        <CardContent className="p-8">
          {/* Category Badge */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Badge className={`mb-6 ${prompt.color}`}>
              <Icon className="w-4 h-4 mr-2" />
              {prompt.category}
            </Badge>
          </motion.div>

          {/* Question */}
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-2xl md:text-3xl mb-4 text-purple-900"
          >
            {prompt.question}
          </motion.h2>

          {/* Sub-prompts */}
          {prompt.subPrompts && (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mb-6 space-y-2"
            >
              {prompt.subPrompts.map((sub, idx) => (
                <div key={idx} className="flex items-start gap-2 text-purple-700">
                  <Star className="w-4 h-4 mt-1 flex-shrink-0 text-yellow-500" />
                  <span className="text-sm">{sub}</span>
                </div>
              ))}
            </motion.div>
          )}

          {/* Text Area */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Textarea
              value={answer}
              onChange={(e) => onAnswerChange(e.target.value)}
              placeholder={prompt.placeholder}
              className="min-h-[200px] text-lg border-2 focus:border-purple-400 resize-none"
              autoFocus
            />
          </motion.div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <Button
              variant="ghost"
              onClick={onPrev}
              disabled={isFirst}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </Button>

            <Button
              onClick={onNext}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 gap-2"
            >
              {isLast ? 'Review Letter' : 'Next'}
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Review Step Component
function ReviewStep({
  answers,
  prompts,
  deliveryDate,
  onDeliveryDateChange,
  onSubmit,
  onPrev,
  isLoading
}: {
  answers: Record<string, string>;
  prompts: PromptCard[];
  deliveryDate: string;
  onDeliveryDateChange: (date: string) => void;
  onSubmit: () => void;
  onPrev: () => void;
  isLoading: boolean;
}) {
  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() + 1);
  const minDateString = minDate.toISOString().split('T')[0];

  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -100, opacity: 0 }}
    >
      <Card className="bg-white/90 backdrop-blur-sm border-2 shadow-2xl">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <Check className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-3xl mb-2 text-purple-900">Your Letter is Ready! 🎉</h2>
            <p className="text-purple-700">
              Review your answers and choose when you want to receive this letter
            </p>
          </div>

          {/* Letter Preview */}
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 mb-6 max-h-96 overflow-y-auto border-2 border-yellow-200">
            <div className="space-y-6">
              {prompts.map((prompt) => {
                const answer = answers[prompt.id];
                if (!answer) return null;

                return (
                  <div key={prompt.id}>
                    <h3 className="font-semibold text-purple-900 mb-2">{prompt.question}</h3>
                    <p className="text-purple-800 whitespace-pre-wrap">{answer}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Date */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-purple-900 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              When should you receive this letter?
            </label>
            <input
              type="date"
              value={deliveryDate}
              onChange={(e) => onDeliveryDateChange(e.target.value)}
              min={minDateString}
              className="w-full px-4 py-3 border-2 border-purple-200 rounded-lg focus:border-purple-400 focus:outline-none"
              required
            />
            <p className="text-sm text-purple-600 mt-2">
              Choose a date at least 1 year from now
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={onPrev}
              disabled={isLoading}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Edit Answers
            </Button>

            <Button
              onClick={onSubmit}
              disabled={!deliveryDate || isLoading}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 gap-2"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send to Future Me
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Celebration Modal
function CelebrationModal({ childName }: { childName: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 0, rotate: 180 }}
        transition={{ type: "spring", damping: 15 }}
        className="bg-white rounded-3xl p-8 md:p-12 max-w-md text-center shadow-2xl"
      >
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 10, -10, 0]
          }}
          transition={{ 
            duration: 1,
            repeat: Infinity,
            repeatDelay: 1
          }}
        >
          <Heart className="w-20 h-20 text-pink-500 mx-auto mb-6" fill="currentColor" />
        </motion.div>

        <h2 className="text-3xl mb-4 text-purple-900">Amazing Job, {childName}! 🎉</h2>
        <p className="text-lg text-purple-700 mb-6">
          Your letter has been saved and will be delivered to your future self on the date you chose.
          What a special gift to give yourself!
        </p>

        {/* Confetti Effect */}
        <div className="flex justify-center gap-2">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [-20, 20],
                rotate: [0, 360],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.2
              }}
            >
              <Sparkles className="w-6 h-6 text-yellow-500" />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

// Helper function to get age-appropriate prompts
function getAgeAppropriatePrompts(age: number): PromptCard[] {
  const basePrompts: PromptCard[] = [
    {
      id: 'favorite-things',
      icon: Heart,
      category: 'Favorites',
      question: 'What are your favorite things right now?',
      placeholder: 'Tell your future self about what you love today...',
      subPrompts: [
        'What\'s your favorite game or toy?',
        'Who are your best friends?',
        'What makes you really happy?'
      ],
      color: 'bg-pink-100 text-pink-700'
    },
    {
      id: 'dreams-goals',
      icon: Target,
      category: 'Dreams',
      question: 'What do you dream about for your future?',
      placeholder: 'What do you want to be when you grow up? What adventures do you want to have?',
      subPrompts: [
        'What do you want to be when you grow up?',
        'What places do you want to visit?',
        'What do you want to learn?'
      ],
      color: 'bg-blue-100 text-blue-700'
    },
    {
      id: 'special-memory',
      icon: Star,
      category: 'Memories',
      question: 'What\'s a special memory you want to remember?',
      placeholder: 'Describe a happy moment or adventure you had recently...',
      subPrompts: [
        'What happened that made it special?',
        'Who was there with you?',
        'How did it make you feel?'
      ],
      color: 'bg-yellow-100 text-yellow-700'
    },
    {
      id: 'learning',
      icon: Book,
      category: 'Learning',
      question: 'What are you learning about right now?',
      placeholder: 'What subjects or skills are you working on?',
      subPrompts: [
        'What\'s your favorite subject in school?',
        'What new skill are you proud of?',
        'What do you find challenging?'
      ],
      color: 'bg-green-100 text-green-700'
    },
    {
      id: 'message',
      icon: Smile,
      category: 'Message',
      question: 'What message do you want to give your future self?',
      placeholder: 'Write something encouraging or fun for your future self...',
      subPrompts: [
        'What advice would you give yourself?',
        'What do you hope you\'ll remember?',
        'What makes you special?'
      ],
      color: 'bg-purple-100 text-purple-700'
    }
  ];

  // Add age-specific prompts
  if (age >= 10) {
    basePrompts.push({
      id: 'challenges',
      icon: Target,
      category: 'Challenges',
      question: 'What challenges are you facing and how are you dealing with them?',
      placeholder: 'Share what\'s hard right now and what you\'re doing about it...',
      color: 'bg-orange-100 text-orange-700'
    });
  }

  if (age >= 13) {
    basePrompts.push({
      id: 'values',
      icon: Heart,
      category: 'Values',
      question: 'What matters most to you right now?',
      placeholder: 'What are your values and beliefs?',
      color: 'bg-red-100 text-red-700'
    });
  }

  return basePrompts;
}

// Helper function to compile letter
function compileLetter(answers: Record<string, string>, prompts: PromptCard[]): string {
  let letter = `Dear Future Me,\n\n`;
  
  prompts.forEach(prompt => {
    const answer = answers[prompt.id];
    if (answer) {
      letter += `${prompt.question}\n${answer}\n\n`;
    }
  });

  letter += `\nWith love,\nYour younger self ❤️`;
  
  return letter;
}
