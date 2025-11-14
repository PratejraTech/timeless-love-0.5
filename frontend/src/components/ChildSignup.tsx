import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ArrowLeft, Sparkles, Mail, CheckCircle2, Clock } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface ChildSignupProps {
  onSuccess: (email: string, password: string) => void;
  onBack: () => void;
}

export function ChildSignup({ onSuccess, onBack }: ChildSignupProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    displayName: '',
    favoriteColor: '',
    petName: '',
    dateOfBirth: '',
    parentEmail: '',
  });
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [signupResult, setSignupResult] = useState<{
    status: 'active' | 'pending_parent' | null;
    parentFound: boolean;
    parentInvited: boolean;
    parentEmail: string;
  }>({
    status: null,
    parentFound: false,
    parentInvited: false,
    parentEmail: '',
  });

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
    return emailRegex.test(email);
  };

  const validateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1;
    }
    return age;
  };

  const handleNextStep = () => {
    if (step === 1 && !formData.displayName) {
      setError('Please enter your name');
      return;
    }
    if (step === 2 && !formData.favoriteColor) {
      setError('Please enter your favorite color');
      return;
    }
    if (step === 3 && !formData.petName) {
      setError('Please enter a pet or nickname');
      return;
    }
    setError('');
    setStep(step + 1);
  };

  const handleSubmit = async () => {
    if (!formData.dateOfBirth || !formData.parentEmail) {
      setError('Please fill in all fields');
      return;
    }

    if (!validateEmail(formData.parentEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    const age = validateAge(formData.dateOfBirth);
    if (age < 0 || age > 18) {
      setError('Please enter a valid date of birth');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/signup-child`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Signup failed');
        setIsLoading(false);
        return;
      }

      // Store credentials for auto-login
      const password = `${formData.favoriteColor}${formData.petName}${formData.dateOfBirth}`.replace(/\s+/g, '');
      setCredentials({ email: data.childEmail, password });
      
      // Success - pass credentials for auto-login
      onSuccess(data.childEmail, password);

      // Set signup result
      setSignupResult({
        status: data.status,
        parentFound: data.parentFound,
        parentInvited: data.parentInvited,
        parentEmail: data.parentEmail,
      });
    } catch (err) {
      console.error('Signup error:', err);
      setError('Network error. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="max-w-md w-full">
        <Button
          variant="ghost"
          onClick={step === 1 ? onBack : () => setStep(step - 1)}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="bg-white rounded-3xl p-8 shadow-lg border border-border">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#ff9f7f] rounded-full mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl text-foreground">Create Your Account</h2>
            <p className="text-sm text-muted-foreground mt-2">Let's get to know you!</p>
            <div className="flex gap-2 justify-center mt-4">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`h-2 w-12 rounded-full ${
                    s <= step ? 'bg-[#ff9f7f]' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-100">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="displayName" className="text-lg">What's your name?</Label>
                <Input
                  id="displayName"
                  type="text"
                  placeholder="Enter your name"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="text-lg p-6 mt-2"
                  autoFocus
                />
              </div>
              <Button
                onClick={handleNextStep}
                className="w-full bg-[#ff9f7f] hover:bg-[#ff8c66] text-white"
              >
                Next
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="favoriteColor" className="text-lg">What's your favorite color?</Label>
                <p className="text-sm text-muted-foreground mt-1">This helps us remember you!</p>
                <Input
                  id="favoriteColor"
                  type="text"
                  placeholder="Blue, Pink, Rainbow..."
                  value={formData.favoriteColor}
                  onChange={(e) => setFormData({ ...formData, favoriteColor: e.target.value })}
                  className="text-lg p-6 mt-2"
                  autoFocus
                />
              </div>
              <Button
                onClick={handleNextStep}
                className="w-full bg-[#ff9f7f] hover:bg-[#ff8c66] text-white"
              >
                Next
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="petName" className="text-lg">Do you have a pet or special nickname?</Label>
                <p className="text-sm text-muted-foreground mt-1">This is your secret word!</p>
                <Input
                  id="petName"
                  type="text"
                  placeholder="Fluffy, Buddy, etc."
                  value={formData.petName}
                  onChange={(e) => setFormData({ ...formData, petName: e.target.value })}
                  className="text-lg p-6 mt-2"
                  autoFocus
                />
              </div>
              <Button
                onClick={handleNextStep}
                className="w-full bg-[#ff9f7f] hover:bg-[#ff8c66] text-white"
              >
                Next
              </Button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="dateOfBirth">When's your birthday?</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="parentEmail">Parent's Email</Label>
                <p className="text-sm text-muted-foreground mt-1">So your parent can share memories with you</p>
                <Input
                  id="parentEmail"
                  type="email"
                  placeholder="parent@email.com"
                  value={formData.parentEmail}
                  onChange={(e) => setFormData({ ...formData, parentEmail: e.target.value })}
                  className="mt-2"
                />
              </div>
              <Button
                onClick={handleSubmit}
                className="w-full bg-[#ff9f7f] hover:bg-[#ff8c66] text-white"
                disabled={isLoading}
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </div>
          )}
        </div>

        {step === 4 && (
          <div className="mt-4 bg-[#ff9f7f]/10 p-4 rounded-lg border border-[#ff9f7f]/20">
            <p className="text-sm text-foreground">
              <strong>Remember these to log in:</strong><br />
              Your name: {formData.displayName}<br />
              Your color: {formData.favoriteColor}<br />
              Your pet/nickname: {formData.petName}
            </p>
          </div>
        )}

        {signupResult.status === 'pending_parent' && (
          <Alert className="mt-4">
            <Mail className="h-4 w-4" />
            <AlertTitle>Parent Verification Pending</AlertTitle>
            <AlertDescription>
              We have sent an invitation to your parent at {signupResult.parentEmail}. Once they verify, your account will be activated.
            </AlertDescription>
          </Alert>
        )}

        {signupResult.status === 'active' && (
          <Alert className="mt-4" variant="success">
            <CheckCircle2 className="h-4 w-4" />
            <AlertTitle>Account Created</AlertTitle>
            <AlertDescription>
              Your account is now active. You can log in using the credentials provided.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}