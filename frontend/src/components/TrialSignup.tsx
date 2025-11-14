import { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Badge } from './ui/badge';
import { ArrowLeft, CreditCard, Gift, Check, Sparkles } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { PRICING_PLANS, type PricingPlan } from './PricingPage';

interface TrialSignupProps {
  selectedPlanId?: string;
  onBack?: () => void;
  onSuccess?: () => void;
}

export function TrialSignup({ selectedPlanId = 'ai_plus', onBack, onSuccess }: TrialSignupProps) {
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    phone: '',
    referralSource: '',
    intendedUse: '',
    numberOfChildren: '1',
    childrenAges: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedPlan = PRICING_PLANS.find(p => p.id === selectedPlanId) || PRICING_PLANS[1];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Validate required fields
      if (!formData.displayName || !formData.email || !formData.password) {
        setError('Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      // Create trial signup
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/create-trial-signup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            ...formData,
            planId: selectedPlanId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create trial account');
        setIsLoading(false);
        return;
      }

      // Redirect to Stripe Setup for payment method collection
      if (data.setupUrl) {
        window.location.href = data.setupUrl;
      } else {
        setError('Failed to initialize payment setup');
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Trial signup error:', err);
      setError('Network error. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fef7f4] to-white p-6">
      <div className="max-w-4xl mx-auto">
        {onBack && (
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Pricing
          </Button>
        )}

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 mb-4">
            <Gift className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl text-foreground mb-2">
            Start Your 30-Day Free Trial
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Experience the full power of Timeless Love with zero commitment. No charges for 30 days.
          </p>
          <div className="mt-4">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 px-4 py-2">
              ✨ Full Access • Cancel Anytime • No Charges Until Trial Ends
            </Badge>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Left Column - Form */}
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Trial Account Information</CardTitle>
                <CardDescription>
                  We'll collect your payment details but won't charge you until after your 30-day trial
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-foreground">Basic Information</h3>
                    
                    <div>
                      <Label htmlFor="displayName">Full Name *</Label>
                      <Input
                        id="displayName"
                        name="displayName"
                        value={formData.displayName}
                        onChange={handleInputChange}
                        placeholder="Enter your name"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="your.email@example.com"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="password">Password *</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Create a secure password"
                        required
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Minimum 8 characters
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="phone">Phone Number (Optional)</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>

                  {/* Profile Information for Feature Engineering */}
                  <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-sm font-medium text-foreground">Help Us Personalize Your Experience</h3>
                    
                    <div>
                      <Label htmlFor="numberOfChildren">How many children do you have?</Label>
                      <Input
                        id="numberOfChildren"
                        name="numberOfChildren"
                        type="number"
                        min="1"
                        value={formData.numberOfChildren}
                        onChange={handleInputChange}
                        placeholder="1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="childrenAges">Children's ages (comma-separated)</Label>
                      <Input
                        id="childrenAges"
                        name="childrenAges"
                        value={formData.childrenAges}
                        onChange={handleInputChange}
                        placeholder="e.g., 5, 8, 12"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        This helps us provide age-appropriate content filtering
                      </p>
                    </div>

                    <div>
                      <Label htmlFor="intendedUse">What will you primarily use Timeless Love for?</Label>
                      <Input
                        id="intendedUse"
                        name="intendedUse"
                        value={formData.intendedUse}
                        onChange={handleInputChange}
                        placeholder="e.g., Birthday messages, Life advice, Family history"
                      />
                    </div>

                    <div>
                      <Label htmlFor="referralSource">How did you hear about us?</Label>
                      <Input
                        id="referralSource"
                        name="referralSource"
                        value={formData.referralSource}
                        onChange={handleInputChange}
                        placeholder="e.g., Google, Friend, Social Media"
                      />
                    </div>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Alert className="border-blue-200 bg-blue-50">
                    <CreditCard className="h-4 w-4 text-blue-600" />
                    <AlertTitle className="text-blue-800">Payment Method Required</AlertTitle>
                    <AlertDescription className="text-blue-700">
                      You'll securely add your payment method on the next page, but won't be charged until your trial ends.
                    </AlertDescription>
                  </Alert>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                    size="lg"
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Setting up your trial...
                      </>
                    ) : (
                      <>
                        <Gift className="w-4 h-4 mr-2" />
                        Start Free Trial - Continue to Payment Setup
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    By continuing, you agree to our Terms of Service and Privacy Policy
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Plan Summary */}
          <div className="md:col-span-1">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="text-lg">Your Trial Plan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: selectedPlan.color }}
                >
                  {selectedPlan.icon}
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-foreground">{selectedPlan.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{selectedPlan.description}</p>
                </div>

                <div className="pt-3 border-t">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-foreground">${selectedPlan.price}</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                  <p className="text-sm text-green-600 font-medium mt-1">
                    First 30 days FREE
                  </p>
                </div>

                <div className="pt-3 border-t">
                  <h4 className="text-sm font-medium text-foreground mb-3">What's Included:</h4>
                  <ul className="space-y-2">
                    {selectedPlan.features.slice(0, 5).map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                    {selectedPlan.features.length > 5 && (
                      <li className="text-sm text-muted-foreground pl-6">
                        + {selectedPlan.features.length - 5} more features
                      </li>
                    )}
                  </ul>
                </div>

                <div className="pt-3 border-t">
                  <div className="flex items-start gap-2 p-3 bg-purple-50 rounded-lg">
                    <Sparkles className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-purple-800">
                      <p className="font-medium">Trial Benefits</p>
                      <p className="mt-1">Full access to all features • Cancel anytime • No commitment</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
