import { useState, useEffect } from 'react';
import { Shield, Home, Info, Lock, DollarSign, Rocket, Users, Baby, Mail, AlertCircle, Sparkles, Heart } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { getSupabaseClient } from '../utils/supabase/client';

const supabase = getSupabaseClient();

interface AdminProps {
  onNavigate: (page: string) => void;
  onAdminLogin: (email: string, token: string) => void;
}

export function Admin({ onNavigate, onAdminLogin }: AdminProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [accessToken, setAccessToken] = useState('');

  useEffect(() => {
    checkAdminSession();
  }, []);

  const checkAdminSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (session?.user?.email?.endsWith('@timelesslove.ai')) {
        setIsAuthenticated(true);
        setAdminEmail(session.user.email);
        setAccessToken(session.access_token);
        onAdminLogin(session.user.email, session.access_token);
      }
    } catch (error) {
      console.error('Session check error:', error);
    }
  };

  const validateEmail = (email: string): boolean => {
    if (!email.endsWith('@timelesslove.ai')) {
      setError('Admin access is restricted to @timelesslove.ai email addresses only.');
      return false;
    }
    return true;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!validateEmail(email)) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin + '/admin',
        }
      });

      if (error) {
        setError(error.message);
      } else if (data.user) {
        setError('');
        alert('Admin account created! Please check your email to confirm your account.');
      }
    } catch (error: any) {
      setError(error.message || 'An error occurred during signup');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!validateEmail(email)) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
      } else if (data.session) {
        setIsAuthenticated(true);
        setAdminEmail(data.user.email || '');
        setAccessToken(data.session.access_token);
        onAdminLogin(data.user.email || '', data.session.access_token);
      }
    } catch (error: any) {
      setError(error.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setAdminEmail('');
    setAccessToken('');
    setEmail('');
    setPassword('');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f8f5f1] to-white flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#5b8fa3] rounded-full mx-auto mb-4">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-[#2c2c2c]">
              Admin Access
            </CardTitle>
            <CardDescription>
              {isSignup ? 'Create admin account' : 'Sign in to admin dashboard'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={isSignup ? handleSignup : handleLogin} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Admin Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@timelesslove.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Must be a @timelesslove.ai email address
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-[#5b8fa3] hover:bg-[#4a7a8c] text-white"
                disabled={loading}
              >
                {loading ? 'Processing...' : isSignup ? 'Create Admin Account' : 'Sign In'}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignup(!isSignup);
                    setError('');
                  }}
                  className="text-sm text-[#5b8fa3] hover:underline"
                >
                  {isSignup ? 'Already have an account? Sign in' : 'Need an admin account? Sign up'}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-[#f8f5f1]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#5b8fa3] rounded-full flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-[#2c2c2c]">Admin Dashboard</h1>
                <p className="text-sm text-muted-foreground">{adminEmail}</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-[#5b8fa3] text-[#5b8fa3] hover:bg-[#5b8fa3]/10"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-[#2c2c2c] mb-2">Page Navigation</h2>
          <p className="text-muted-foreground">
            Navigate to any page in the application for development and testing
          </p>
        </div>

        {/* Info Alert */}
        <Alert className="mb-6 border-[#5b8fa3] bg-[#5b8fa3]/5">
          <AlertCircle className="h-4 w-4 text-[#5b8fa3]" />
          <AlertDescription className="text-sm">
            <strong>Note:</strong> Dashboard pages (Parent/Child) are for UI testing only. 
            Admin accounts don't have parent/child data. Create a real parent or child account to test full functionality.
          </AlertDescription>
        </Alert>

        {/* Navigation Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Public Pages */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('home')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#5b8fa3]/10 rounded-xl flex items-center justify-center">
                  <Home className="w-6 h-6 text-[#5b8fa3]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Landing Page</CardTitle>
              </div>
              <CardDescription>
                Main homepage with hero section and feature overview
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('coming-soon')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#ff9f7f]/10 rounded-xl flex items-center justify-center">
                  <Rocket className="w-6 h-6 text-[#ff9f7f]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Coming Soon</CardTitle>
              </div>
              <CardDescription>
                Pre-launch waitlist page with HubSpot integration
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('about')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#A7C7E7]/10 rounded-xl flex items-center justify-center">
                  <Info className="w-6 h-6 text-[#5b8fa3]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">About</CardTitle>
              </div>
              <CardDescription>
                Information about Timeless Love platform
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('privacy')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#5b8fa3]/10 rounded-xl flex items-center justify-center">
                  <Lock className="w-6 h-6 text-[#5b8fa3]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Privacy Policy</CardTitle>
              </div>
              <CardDescription>
                Privacy policy and data protection information
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('pricing')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#ff9f7f]/10 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-[#ff9f7f]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Pricing</CardTitle>
              </div>
              <CardDescription>
                Pricing plans and 30-day trial information
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('get-started')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#A7C7E7]/10 rounded-xl flex items-center justify-center">
                  <Rocket className="w-6 h-6 text-[#5b8fa3]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Get Started</CardTitle>
              </div>
              <CardDescription>
                Onboarding and account type selection page
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Auth Pages */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('parent-signup')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#5b8fa3]/10 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-[#5b8fa3]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Parent Signup</CardTitle>
              </div>
              <CardDescription>
                Parent account creation flow
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('child-signup')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#ff9f7f]/10 rounded-xl flex items-center justify-center">
                  <Baby className="w-6 h-6 text-[#ff9f7f]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Child Signup</CardTitle>
              </div>
              <CardDescription>
                Child account creation flow
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('login')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#A7C7E7]/10 rounded-xl flex items-center justify-center">
                  <Lock className="w-6 h-6 text-[#5b8fa3]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Login</CardTitle>
              </div>
              <CardDescription>
                User login page (parent/child)
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('trial-signup')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#ff9f7f]/10 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-[#ff9f7f]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Trial Signup</CardTitle>
              </div>
              <CardDescription>
                30-day free trial signup with plan selection
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Dashboard Pages */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('parent-dashboard')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#5b8fa3]/10 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-[#5b8fa3]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Parent Dashboard</CardTitle>
              </div>
              <CardDescription>
                Parent portal for managing children and memories
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('child-dashboard')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-[#ff9f7f]/10 rounded-xl flex items-center justify-center">
                  <Baby className="w-6 h-6 text-[#ff9f7f]" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Child Dashboard</CardTitle>
              </div>
              <CardDescription>
                Child portal for viewing memories
              </CardDescription>
            </CardHeader>
          </Card>

          {/* New Features */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => window.location.href = '/feature-dock-demo'}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle className="text-[#2c2c2c]">FeatureDock Demo</CardTitle>
              </div>
              <CardDescription>
                Interactive feature consolidation system with 5 layouts
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => window.location.href = '/reflections-demo'}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center">
                  <Heart className="w-6 h-6 text-pink-600" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Reflections Demo</CardTitle>
              </div>
              <CardDescription>
                Parent reflections interface with AI prompts
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onNavigate('moments')}>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-amber-600" />
                </div>
                <CardTitle className="text-[#2c2c2c]">Moments</CardTitle>
              </div>
              <CardDescription>
                Virtues, values, and special moments feed
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Access Token Info */}
        <Card className="mt-8 bg-[#5b8fa3]/5 border-[#5b8fa3]">
          <CardHeader>
            <CardTitle className="text-[#2c2c2c] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#5b8fa3]" />
              Admin Session Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-sm font-medium text-[#2c2c2c]">Email</Label>
              <p className="text-sm text-muted-foreground font-mono bg-white px-3 py-2 rounded mt-1">
                {adminEmail}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-[#2c2c2c]">Access Token</Label>
              <p className="text-xs text-muted-foreground font-mono bg-white px-3 py-2 rounded mt-1 break-all">
                {accessToken.substring(0, 50)}...
              </p>
            </div>
            <div className="pt-3 border-t border-[#5b8fa3]/20">
              <p className="text-xs text-muted-foreground">
                ℹ️ This admin session allows you to navigate to any page for development and testing purposes.
                Authentication is restricted to @timelesslove.ai email addresses only.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}