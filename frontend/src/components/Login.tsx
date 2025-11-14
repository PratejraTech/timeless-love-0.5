import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ArrowLeft, Heart, Sparkles } from 'lucide-react';
import { UserRole } from '../App';
import { getSupabaseClient } from '../utils/supabase/client';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const supabase = getSupabaseClient();

interface LoginProps {
  role: UserRole;
  onSuccess: (accessToken: string) => void;
  onBack: () => void;
}

export function Login({ role, onSuccess, onBack }: LoginProps) {
  const [parentForm, setParentForm] = useState({
    email: '',
    password: '',
  });

  const [childForm, setChildForm] = useState({
    displayName: '',
    favoriteColor: '',
    petName: '',
    dateOfBirth: '',
    parentEmail: '',
  });

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleParentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: parentForm.email,
        password: parentForm.password,
      });

      if (authError) {
        setError(authError.message);
        setIsLoading(false);
        return;
      }

      if (data.session?.access_token) {
        onSuccess(data.session.access_token);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed. Please try again.');
      setIsLoading(false);
    }
  };

  const handleChildLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Construct email and password from security answers
      const childEmail = `${childForm.displayName.toLowerCase().replace(/\s+/g, '')}@timelesslove.family`;
      const password = `${childForm.favoriteColor}${childForm.petName}${childForm.dateOfBirth}`.replace(/\s+/g, '');

      // Try multiple potential email formats since we don't know the timestamp
      // In a real app, we'd have a better lookup mechanism
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: childEmail,
        password: password,
      });

      if (authError) {
        setError('Could not find your account. Make sure your name, color, pet name, and birthday are correct!');
        setIsLoading(false);
        return;
      }

      if (data.session?.access_token) {
        onSuccess(data.session.access_token);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed. Please check your information and try again.');
      setIsLoading(false);
    }
  };

  const isParent = role === 'parent';

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="max-w-md w-full">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="bg-white rounded-3xl p-8 shadow-lg border border-border">
          <div className="text-center mb-8">
            <div className={`inline-flex items-center justify-center w-16 h-16 ${
              isParent 
                ? 'bg-[#5b8fa3]' 
                : 'bg-[#ff9f7f]'
            } rounded-full mb-4`}>
              {isParent ? (
                <Heart className="w-8 h-8 text-white fill-white" />
              ) : (
                <Sparkles className="w-8 h-8 text-white" />
              )}
            </div>
            <h2 className="text-2xl text-foreground">
              {isParent ? 'Parent Login' : 'Child Login'}
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              {isParent ? 'Welcome back!' : 'Enter your special info!'}
            </p>
          </div>

          {isParent ? (
            <form onSubmit={handleParentLogin} className="space-y-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={parentForm.email}
                  onChange={(e) => setParentForm({ ...parentForm, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={parentForm.password}
                  onChange={(e) => setParentForm({ ...parentForm, password: e.target.value })}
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
                disabled={isLoading}
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleChildLogin} className="space-y-4">
              <div>
                <Label htmlFor="displayName">Your Name</Label>
                <Input
                  id="displayName"
                  type="text"
                  placeholder="Enter your name"
                  value={childForm.displayName}
                  onChange={(e) => setChildForm({ ...childForm, displayName: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="favoriteColor">Your Favorite Color</Label>
                <Input
                  id="favoriteColor"
                  type="text"
                  placeholder="Your favorite color"
                  value={childForm.favoriteColor}
                  onChange={(e) => setChildForm({ ...childForm, favoriteColor: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="petName">Your Pet or Nickname</Label>
                <Input
                  id="petName"
                  type="text"
                  placeholder="Your pet or nickname"
                  value={childForm.petName}
                  onChange={(e) => setChildForm({ ...childForm, petName: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="dateOfBirth">Your Birthday</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={childForm.dateOfBirth}
                  onChange={(e) => setChildForm({ ...childForm, dateOfBirth: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="parentEmail">Parent's Email</Label>
                <Input
                  id="parentEmail"
                  type="email"
                  placeholder="parent@email.com"
                  value={childForm.parentEmail}
                  onChange={(e) => setChildForm({ ...childForm, parentEmail: e.target.value })}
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
                className="w-full bg-[#ff9f7f] hover:bg-[#ff8c66] text-white"
                disabled={isLoading}
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}