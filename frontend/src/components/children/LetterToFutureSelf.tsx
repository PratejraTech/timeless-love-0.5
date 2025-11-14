/**
 * Letter to My Future Self
 * AI-assisted letter builder for children with age-appropriate prompts
 * Highly interactive and animated
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Heart, 
  Target, 
  Star, 
  TrendingUp,
  Award,
  Calendar,
  Send,
  ChevronRight,
  ChevronLeft,
  Wand2,
  Save,
  Mail
} from 'lucide-react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { useSubmitInteraction } from '../../lib/api/middleware';

// ============================================================================
// TYPES
// ============================================================================

interface LetterPrompt {
  id: string;
  category: 'memory' | 'goal' | 'feeling' | 'gratitude' | 'dream' | 'favorite';
  icon: any;
  color: string;
  gradient: string;
  question: string;
  placeholder: string;
  subPrompts?: string[];
}

interface LetterSection {
  prompt_id: string;
  category: string;
  question: string;
  answer: string;
}

interface LetterToFutureSelfProps {
  relationshipId: string;
  toRoleProfileId: string;
  childAge: number;
  onClose: () => void;
  onSaved?: () => void;
}

// ============================================================================
// AGE-APPROPRIATE PROMPTS
// ============================================================================

const getPromptsForAge = (age: number): LetterPrompt[] => {
  const basePrompts: LetterPrompt[] = [
    {
      id: 'favorite-memory',
      category: 'memory',
      icon: Heart,
      color: 'text-pink-500',
      gradient: 'from-pink-500 to-rose-500',
      question: age < 10 
        ? "What made you really happy this year?" 
        : "What's your favorite memory from this year?",
      placeholder: age < 10
        ? "Like playing with friends, getting a new toy, or a fun trip..."
        : "Describe a special moment that made you smile...",
      subPrompts: age < 10
        ? ["Who was there?", "What did you do?", "How did it make you feel?"]
        : ["Where were you?", "Who were you with?", "Why was it special?"]
    },
    {
      id: 'goals',
      category: 'goal',
      icon: Target,
      color: 'text-blue-500',
      gradient: 'from-blue-500 to-indigo-500',
      question: age < 10
        ? "What do you want to learn or do next year?"
        : "What are your goals for the future?",
      placeholder: age < 10
        ? "Like learning to ride a bike, making new friends, or reading more books..."
        : "School goals, personal achievements, or skills you want to develop...",
      subPrompts: age < 10
        ? ["What sounds fun?", "Who can help you?", "When will you start?"]
        : ["What steps will you take?", "Why is this important to you?", "How will you know you succeeded?"]
    },
    {
      id: 'feelings',
      category: 'feeling',
      icon: Sparkles,
      color: 'text-purple-500',
      gradient: 'from-purple-500 to-pink-500',
      question: age < 10
        ? "How do you feel about yourself right now?"
        : "What are you most proud of about yourself?",
      placeholder: age < 10
        ? "I feel happy because... I'm good at... I like that I..."
        : "Accomplishments, qualities, or growth you're proud of...",
      subPrompts: age < 10
        ? ["What are you good at?", "What makes you special?"]
        : ["What have you overcome?", "What strengths have you discovered?"]
    },
    {
      id: 'gratitude',
      category: 'gratitude',
      icon: Star,
      color: 'text-yellow-500',
      gradient: 'from-yellow-500 to-orange-500',
      question: age < 10
        ? "What are you thankful for?"
        : "Who or what are you most grateful for?",
      placeholder: age < 10
        ? "My family, my friends, my pet, my favorite things..."
        : "People who support you, opportunities you have, things that bring joy...",
      subPrompts: age < 10
        ? ["Why are they special?", "How do they help you?"]
        : ["How have they impacted your life?", "What have they taught you?"]
    },
    {
      id: 'dreams',
      category: 'dream',
      icon: TrendingUp,
      color: 'text-green-500',
      gradient: 'from-green-500 to-emerald-500',
      question: age < 10
        ? "What do you want to be when you grow up?"
        : "What are your dreams for the future?",
      placeholder: age < 10
        ? "I want to be a... I want to do... I dream of..."
        : "Career aspirations, life goals, places you want to go...",
      subPrompts: age < 10
        ? ["Why does this sound cool?", "What would you do?"]
        : ["What excites you about this?", "What steps can you take now?"]
    },
    {
      id: 'favorites',
      category: 'favorite',
      icon: Award,
      color: 'text-red-500',
      gradient: 'from-red-500 to-pink-500',
      question: age < 10
        ? "What are your favorite things right now?"
        : "What matters most to you right now?",
      placeholder: age < 10
        ? "Favorite game, book, song, food, activity..."
        : "Values, interests, hobbies, beliefs...",
      subPrompts: age < 10
        ? ["Why do you like it?", "When did you start liking it?"]
        : ["Why is this important to you?", "How does it shape who you are?"]
    },
  ];

  return basePrompts;
};

// ============================================================================
// COMPONENT
// ============================================================================

export function LetterToFutureSelf({
  relationshipId,
  toRoleProfileId,
  childAge,
  onClose,
  onSaved,
}: LetterToFutureSelfProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [sections, setSections] = useState<LetterSection[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [showSubPrompts, setShowSubPrompts] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [generatedPreview, setGeneratedPreview] = useState('');

  const { submit, isLoading, error } = useSubmitInteraction();
  const prompts = getPromptsForAge(childAge);
  const currentPrompt = prompts[currentStep];
  const totalSteps = prompts.length + 1; // +1 for delivery date step

  // Progress percentage
  const progress = ((currentStep + 1) / totalSteps) * 100;

  // Handle answer submission for current prompt
  const handleNextPrompt = () => {
    if (currentAnswer.trim()) {
      setSections([
        ...sections,
        {
          prompt_id: currentPrompt.id,
          category: currentPrompt.category,
          question: currentPrompt.question,
          answer: currentAnswer,
        },
      ]);
      setCurrentAnswer('');
      setShowSubPrompts(false);
    }

    if (currentStep < prompts.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Move to delivery date step
      setCurrentStep(prompts.length);
    }
  };

  // Handle going back
  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      if (currentStep <= prompts.length) {
        const previousSection = sections[sections.length - 1];
        if (previousSection) {
          setCurrentAnswer(previousSection.answer);
          setSections(sections.slice(0, -1));
        }
      }
    }
  };

  // Handle skip
  const handleSkip = () => {
    if (currentStep < prompts.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setCurrentStep(prompts.length);
    }
  };

  // Generate AI preview
  const handleGeneratePreview = async () => {
    setIsGeneratingPreview(true);
    
    // Simulate AI generation (replace with actual API call)
    setTimeout(() => {
      const preview = `Dear Future Me,\n\n${sections.map(s => `${s.answer}\n`).join('\n')}\n\nWith love from the past,\n${new Date().getFullYear()} Me`;
      setGeneratedPreview(preview);
      setIsGeneratingPreview(false);
    }, 2000);
  };

  // Submit letter via middleware
  const handleSubmitLetter = async () => {
    try {
      const letterContent = sections.map(s => 
        `${s.question}\n${s.answer}`
      ).join('\n\n');

      await submit({
        relationship_id: relationshipId,
        to_role_profile_id: toRoleProfileId,
        body_text: letterContent,
        metadata: {
          event_type: 'letter_to_future_self',
          topic_tags: sections.map(s => s.category),
          must_preserve_points: sections.map(s => s.answer),
        },
      });

      onSaved?.();
      onClose();
    } catch (err) {
      console.error('Failed to save letter:', err);
    }
  };

  // Render prompt step
  const renderPromptStep = () => {
    const Icon = currentPrompt.icon;

    return (
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        {/* Icon Header */}
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br ${currentPrompt.gradient} mb-4`}
          >
            <Icon className="w-10 h-10 text-white" />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-2xl font-semibold text-[#2c2c2c] mb-2"
          >
            {currentPrompt.question}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-gray-600"
          >
            Question {currentStep + 1} of {prompts.length}
          </motion.p>
        </div>

        {/* Answer Input */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Textarea
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            placeholder={currentPrompt.placeholder}
            className="min-h-[200px] text-lg resize-none"
            autoFocus
          />
        </motion.div>

        {/* Sub-prompts */}
        {currentPrompt.subPrompts && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSubPrompts(!showSubPrompts)}
              className="text-[#5b8fa3]"
            >
              <Wand2 className="w-4 h-4 mr-2" />
              {showSubPrompts ? 'Hide' : 'Need ideas?'}
            </Button>

            <AnimatePresence>
              {showSubPrompts && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 p-4 bg-[#5b8fa3]/5 rounded-lg space-y-2"
                >
                  {currentPrompt.subPrompts.map((prompt, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-[#5b8fa3] mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-gray-700">{prompt}</p>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-4">
          <div className="flex gap-2">
            {currentStep > 0 && (
              <Button
                variant="ghost"
                onClick={handleBack}
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={handleSkip}
            >
              Skip
            </Button>
            <Button
              onClick={handleNextPrompt}
              disabled={!currentAnswer.trim()}
              className="bg-gradient-to-r from-[#5b8fa3] to-[#4a7a8f] text-white"
            >
              {currentStep < prompts.length - 1 ? 'Next' : 'Continue'}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </motion.div>
    );
  };

  // Render delivery date step
  const renderDeliveryDateStep = () => {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="space-y-6"
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mb-4"
          >
            <Calendar className="w-10 h-10 text-white" />
          </motion.div>

          <h2 className="text-2xl font-semibold text-[#2c2c2c] mb-2">
            When should you receive this letter?
          </h2>
          <p className="text-gray-600">
            Pick a date in the future when you'll be older
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="delivery-date" className="text-[#2c2c2c]">
              Delivery Date
            </Label>
            <Input
              id="delivery-date"
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="mt-2"
            />
          </div>

          {deliveryDate && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-[#5b8fa3]/5 rounded-lg"
            >
              <p className="text-sm text-gray-700">
                <Sparkles className="w-4 h-4 inline mr-1 text-[#5b8fa3]" />
                You'll receive this letter on <strong>{new Date(deliveryDate).toLocaleDateString()}</strong>
              </p>
            </motion.div>
          )}
        </div>

        {/* Preview Button */}
        <Button
          onClick={handleGeneratePreview}
          disabled={isGeneratingPreview || !deliveryDate}
          variant="outline"
          className="w-full"
        >
          {isGeneratingPreview ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#5b8fa3] mr-2" />
              Generating preview...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4 mr-2" />
              Preview Your Letter
            </>
          )}
        </Button>

        {/* Preview */}
        {generatedPreview && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-gradient-to-br from-white to-[#f8f5f1] rounded-lg border-2 border-[#5b8fa3]/20"
          >
            <h3 className="text-lg font-semibold text-[#2c2c2c] mb-3 flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#5b8fa3]" />
              Your Letter Preview
            </h3>
            <p className="text-sm text-gray-700 whitespace-pre-line">
              {generatedPreview}
            </p>
          </motion.div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4">
          <Button
            variant="ghost"
            onClick={handleBack}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>

          <Button
            onClick={handleSubmitLetter}
            disabled={!deliveryDate || isLoading}
            className="bg-gradient-to-r from-green-500 to-emerald-500 text-white"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send to Future Me
              </>
            )}
          </Button>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8f5f1] to-white p-6">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-[#2c2c2c] mb-2">
                Letter to My Future Self ✨
              </h1>
              <p className="text-gray-600">
                Capture this moment and send it to yourself in the future
              </p>
            </div>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#5b8fa3] to-[#4a7a8f]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Content */}
        <Card className="border-2 border-[#5b8fa3]/20">
          <CardContent className="p-8">
            <AnimatePresence mode="wait">
              {currentStep < prompts.length ? renderPromptStep() : renderDeliveryDateStep()}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg"
          >
            {error}
          </motion.div>
        )}
      </div>
    </div>
  );
}
