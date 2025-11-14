import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ArrowLeft, Heart, CreditCard, CheckCircle2, Check } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { PRICING_PLANS } from './PricingPage';

interface ParentSignupProps {
  onSuccess: (email: string, password: string) => void;
  onBack: () => void;
}

export function ParentSignup({ onSuccess, onBack }: ParentSignupProps) {
  const [step, setStep] = useState<'details' | 'plan' | 'payment'>('details');
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
    selectedPlan: 'ai_plus',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState('');

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (!/[A-Za-z]/.test(password)) return 'Password must contain at least one letter';
    return null;
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.displayName.trim()) {
      setError('Please enter your name');
      return;
    }

    if (formData.displayName.trim().length < 2) {
      setError('Name must be at least 2 characters');
      return;
    }

    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Move to plan selection
    setStep('plan');
  };

  const handlePlanSelection = () => {
    setStep('payment');
  };

  const handleStripePayment = async () => {
    setError('');
    setIsLoading(true);

    try {
      // First, create the user account
      const signupResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/signup-parent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            displayName: formData.displayName,
            planId: formData.selectedPlan,
          }),
        }
      );

      const signupData = await signupResponse.json();

      if (!signupResponse.ok) {
        setError(signupData.error || 'Signup failed');
        setIsLoading(false);
        return;
      }

      setUserId(signupData.userId);

      // Create Stripe checkout session
      const checkoutResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/create-checkout-session`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            userId: signupData.userId,
            planId: formData.selectedPlan,
            email: formData.email,
          }),
        }
      );

      const checkoutData = await checkoutResponse.json();

      if (!checkoutResponse.ok) {
        setError(checkoutData.error || 'Failed to create payment session');
        setIsLoading(false);
        return;
      }

      // Redirect to Stripe Checkout
      if (checkoutData.checkoutUrl) {
        window.location.href = checkoutData.checkoutUrl;
      } else {
        setError('Failed to initialize payment');
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Signup/payment error:', err);
      setError('Network error. Please try again.');
      setIsLoading(false);
    }
  };

  const selectedPlanData = PRICING_PLANS.find(p => p.id === formData.selectedPlan);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="max-w-2xl w-full">
        <Button
          variant="ghost"
          onClick={step === 'details' ? onBack : () => setStep(step === 'payment' ? 'plan' : 'details')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className={`flex items-center gap-2 ${step === 'details' ? 'text-[#5b8fa3]' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step !== 'details' ? 'bg-green-500 text-white' : 'bg-[#5b8fa3] text-white'
            }`}>
              {step !== 'details' ? <CheckCircle2 className="w-5 h-5" /> : '1'}
            </div>
            <span className="text-sm">Account</span>
          </div>
          <div className="w-12 h-0.5 bg-gray-300"></div>
          <div className={`flex items-center gap-2 ${step === 'plan' ? 'text-[#5b8fa3]' : step === 'payment' ? 'text-green-500' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step === 'payment' ? 'bg-green-500 text-white' : step === 'plan' ? 'bg-[#5b8fa3] text-white' : 'bg-gray-300 text-white'
            }`}>
              {step === 'payment' ? <CheckCircle2 className="w-5 h-5" /> : '2'}
            </div>
            <span className="text-sm">Plan</span>
          </div>
          <div className="w-12 h-0.5 bg-gray-300"></div>
          <div className={`flex items-center gap-2 ${step === 'payment' ? 'text-[#5b8fa3]' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step === 'payment' ? 'bg-[#5b8fa3] text-white' : 'bg-gray-300 text-white'
            }`}>
              3
            </div>
            <span className="text-sm">Payment</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-lg border border-border">
          {/* Step 1: Account Details */}
          {step === 'details' && (
            <>
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#5b8fa3] rounded-full mb-4">
                  <Heart className="w-8 h-8 text-white fill-white" />
                </div>
                <h2 className="text-2xl text-foreground">Create Parent Account</h2>
                <p className="text-sm text-muted-foreground mt-2">Start preserving memories for your children</p>
              </div>

              <form onSubmit={handleDetailsSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="displayName">Your Name</Label>
                  <Input
                    id="displayName"
                    type="text"
                    placeholder="Enter your name"
                    value={formData.displayName}
                    onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="At least 6 characters"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                  />
                </div>

                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-[#5b8fa3] hover:bg-[#4a7a8c] text-white"
                >
                  Continue to Plan Selection
                </Button>
              </form>
            </>
          )}

          {/* Step 2: Plan Selection */}
          {step === 'plan' && (
            <>
              <div className="text-center mb-8">
                <h2 className="text-2xl text-foreground">Choose Your Plan</h2>
                <p className="text-sm text-muted-foreground mt-2">Select the plan that works best for your family</p>
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 px-3 py-1 mt-3">
                  ✨ Introductory Pricing
                </Badge>
              </div>

              <div className="space-y-4 mb-6">
                {PRICING_PLANS.map((plan) => (
                  <Card
                    key={plan.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      formData.selectedPlan === plan.id
                        ? 'border-2 border-[#5b8fa3] bg-[#5b8fa3]/5'
                        : 'border border-border'
                    }`}
                    onClick={() => setFormData({ ...formData, selectedPlan: plan.id })}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center text-white"
                            style={{ backgroundColor: plan.color }}
                          >
                            {plan.icon}
                          </div>
                          <div>
                            <CardTitle className="text-lg">{plan.name}</CardTitle>
                            <CardDescription className="text-sm">{plan.description}</CardDescription>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl text-foreground">${plan.price}</div>
                          <div className="text-xs text-muted-foreground">/month</div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ul className="grid grid-cols-2 gap-2 text-sm">
                        {plan.features.slice(0, 4).map((feature, index) => (
                          <li key={index} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                            <span className="text-foreground text-xs">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      {plan.features.length > 4 && (
                        <p className="text-xs text-muted-foreground mt-2">
                          +{plan.features.length - 4} more features
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Button
                onClick={handlePlanSelection}
                className="w-full bg-[#5b8fa3] hover:bg-[#4a7a8c] text-white"
              >
                Continue to Payment
              </Button>
            </>
          )}

          {/* Step 3: Payment */}
          {step === 'payment' && selectedPlanData && (
            <>
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-[#5b8fa3] rounded-full mb-4">
                  <CreditCard className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl text-foreground">Complete Payment</h2>
                <p className="text-sm text-muted-foreground mt-2">Secure payment powered by Stripe</p>
              </div>

              {/* Order Summary */}
              <Card className="mb-6 border-2 border-[#5b8fa3]/20">
                <CardHeader>
                  <CardTitle className="text-lg">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">Plan:</span>
                    <span className="text-foreground">{selectedPlanData.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">Billing:</span>
                    <span className="text-foreground">Monthly</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between items-center">
                    <span className="text-foreground">Total per month:</span>
                    <span className="text-2xl text-foreground">${selectedPlanData.price}</span>
                  </div>
                </CardContent>
              </Card>

              <Alert className="mb-6 border-blue-200 bg-blue-50">
                <CheckCircle2 className="h-4 w-4 text-blue-600" />
                <AlertTitle className="text-blue-800">Secure Payment</AlertTitle>
                <AlertDescription className="text-blue-700">
                  Your payment is processed securely by Stripe. We never store your card details.
                </AlertDescription>
              </Alert>

              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 mb-4">
                  {error}
                </div>
              )}

              <Button
                onClick={handleStripePayment}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
              >
                {isLoading ? (
                  'Processing...'
                ) : (
                  <>
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay with Stripe - ${selectedPlanData.price}/month
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground mt-4">
                By continuing, you agree to our Terms of Service and Privacy Policy.
                You can cancel your subscription at any time.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
