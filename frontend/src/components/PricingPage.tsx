import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Check, Sparkles, Shield, Zap, ArrowLeft } from 'lucide-react';
import { Header } from './Header';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface PricingPageProps {
  onSelectPlan?: (planId: string) => void;
  onBack?: () => void;
  onNavigate?: (page: 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app') => void;
  showBackButton?: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  icon: React.ReactNode;
  highlighted?: boolean;
  color: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: 5,
    description: 'Perfect for getting started with memory preservation',
    features: [
      'Unlimited memory uploads',
      '5 GB secure storage',
      'Basic timed release',
      'One Child',
      'Photo & video support',
      'Email notifications',
    ],
    icon: <Shield className="w-6 h-6" />,
    color: '#5b8fa3',
  },
  {
    id: 'ai_plus',
    name: 'AI+',
    price: 10,
    description: 'Enhanced with AI-powered features',
    features: [
      'Everything in Basic',
      '25 GB secure storage',
      'AI-powered captions',
      'Smart content tagging',
      'Age-appropriate filtering',
      'Up to 6 children',
      'Priority email support',
    ],
    icon: <Sparkles className="w-6 h-6" />,
    highlighted: true,
    color: '#9333ea',
  },
  {
    id: 'helicopter_parent',
    name: 'Helicopter Parent',
    price: 20,
    description: 'Complete peace of mind with premium features',
    features: [
      'Everything in AI+',
      'Unlimited storage',
      'Advanced AI Vibe Checks',
      'Insights into what your children respond to',
      'Maximize the value of your Timeless Vault',
      'Content moderation',
      'Unlimited children',
      'Custom delivery schedules',
      'Video messages',
      'Priority support 24/7',
      'Family sharing',
    ],
    icon: <Zap className="w-6 h-6" />,
    color: '#ff9f7f',
  },
];

export function PricingPage({ onSelectPlan, onBack, onNavigate, showBackButton = false }: PricingPageProps) {
  const [selectedPlan, setSelectedPlan] = useState<string>('ai_plus');
  const [isLoadingCheckout, setIsLoadingCheckout] = useState<string | null>(null);

  const handleCheckout = async (planId: string) => {
    setIsLoadingCheckout(planId);
    setSelectedPlan(planId);
    
    try {
      // Create Stripe checkout session
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/create-checkout-session`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            planId,
            successUrl: `${window.location.origin}/payment-success`,
            cancelUrl: `${window.location.origin}/pricing`,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error('Checkout session error:', data.error);
        alert(data.error || 'Failed to create checkout session. Please try again.');
        setIsLoadingCheckout(null);
        return;
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert('Failed to redirect to checkout. Please try again.');
        setIsLoadingCheckout(null);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Network error. Please try again.');
      setIsLoadingCheckout(null);
    }
  };

  const handleStartTrial = (planId: string) => {
    setSelectedPlan(planId);
    if (onNavigate) {
      // Navigate to coming soon page
      (onNavigate as any)('coming-soon');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Add Header Navigation */}
      {onNavigate && <Header onNavigate={onNavigate} currentPage="pricing" />}
      
      <div className="bg-gradient-to-b from-[#fef7f4] to-white p-6 pt-12">
        <div className="max-w-7xl mx-auto">
          {showBackButton && onBack && (
            <Button
              variant="ghost"
              onClick={onBack}
              className="mb-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          )}

          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl text-foreground mb-4">
              Choose Your Plan
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Preserve precious memories for your children with our secure, AI-enhanced platform. 
              All plans include end-to-end encryption and timed release capabilities.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 px-4 py-2">
                ✨ Introductory Pricing - Limited Time Offer
              </Badge>
              <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 px-4 py-2">
                🎁 Start with a 30-Day Free Trial
              </Badge>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 items-stretch">
            {PRICING_PLANS.map((plan) => (
              <Card
                key={plan.id}
                className={`relative transition-all hover:shadow-lg flex flex-col ${
                  plan.highlighted
                    ? 'border-2 border-purple-500 shadow-xl scale-105'
                    : selectedPlan === plan.id
                    ? 'border-2 border-[#5b8fa3]'
                    : 'border border-border'
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-purple-600 text-white px-4 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div
                    className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-white"
                    style={{ backgroundColor: plan.color }}
                  >
                    {plan.icon}
                  </div>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription className="mt-2">{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl text-foreground">${plan.price}</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col">
                  <ul className="space-y-3 mb-6 flex-1">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-2 mt-auto">
                    <Button
                      onClick={() => handleStartTrial(plan.id)}
                      className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                    >
                      Start 30-Day Free Trial
                    </Button>
                    
                    <Button
                      onClick={() => handleCheckout(plan.id)}
                      variant="outline"
                      className="w-full"
                      disabled={isLoadingCheckout === plan.id}
                    >
                      {isLoadingCheckout === plan.id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 mr-2"></div>
                          Processing...
                        </>
                      ) : (
                        'Select Plan'
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* FAQ / Additional Info */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-border max-w-3xl mx-auto">
            <h3 className="text-xl text-foreground mb-4 text-center">
              Frequently Asked Questions
            </h3>
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-foreground">
                  <strong>Can I change my plan later?</strong>
                </p>
                <p className="text-muted-foreground mt-1">
                  Yes! You can upgrade or downgrade your plan at any time from your account settings.
                </p>
              </div>
              <div>
                <p className="text-foreground">
                  <strong>Is my data secure?</strong>
                </p>
                <p className="text-muted-foreground mt-1">
                  Absolutely. All memories are encrypted end-to-end and stored securely in the cloud with enterprise-grade security.
                </p>
              </div>
              <div>
                <p className="text-foreground">
                  <strong>Can I cancel anytime?</strong>
                </p>
                <p className="text-muted-foreground mt-1">
                  Yes, you can cancel your subscription at any time. Your memories remain accessible until the end of your billing period.
                </p>
              </div>
              <div>
                <p className="text-foreground">
                  <strong>What happens to scheduled memories if I cancel?</strong>
                </p>
                <p className="text-muted-foreground mt-1">
                  Scheduled memories will still be delivered on their scheduled dates even after cancellation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}