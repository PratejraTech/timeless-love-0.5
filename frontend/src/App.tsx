import { useState, useEffect } from 'react';
import { Landing } from './components/Landing';
import { ParentSignup } from './components/ParentSignup';
import { ChildSignup } from './components/ChildSignup';
import { Login } from './components/Login';
import { ParentDashboard } from './components/ParentDashboard';
import { ChildDashboard } from './components/ChildDashboard';
import { AboutPage } from './components/AboutPage';
import { PrivacyPage } from './components/PrivacyPage';
import { GetStarted } from './components/GetStarted';
import { PricingPage } from './components/PricingPage';
import { TrialSignup } from './components/TrialSignup';
import { ComingSoon } from './components/ComingSoon';
import { Admin } from './components/Admin';
import { Moments } from './components/Moments';
import { ThemeProvider } from './components/ThemeProvider';
import { SEOHead, seoPresets } from './components/SEOHead';
import { SocialPreviewGenerator } from './components/SocialPreviewGenerator';
import { getSupabaseClient } from './utils/supabase/client';
import { projectId } from './utils/supabase/info';

const supabase = getSupabaseClient();

export type UserRole = 'parent' | 'child' | 'admin' | null;

export interface UserProfile {
  id: string;
  displayName: string;
  role: UserRole;
  email?: string;
  dateOfBirth?: string;
  favoriteColor?: string;
  parentEmail?: string;
}

type ViewType = 'landing' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app' | 'parent-signup' | 'child-signup' | 'login' | 'parent-dashboard' | 'child-dashboard' | 'trial-signup' | 'coming-soon' | 'admin' | 'moments';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('landing');
  const [loginRole, setLoginRole] = useState<UserRole>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('ai_plus');

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (session?.access_token) {
        setAccessToken(session.access_token);
        await fetchUserProfile(session.access_token);
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserProfile = async (token: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b79fc48d/get-user-profile`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setUserProfile(data.profile);
        
        // Navigate to appropriate dashboard
        if (data.profile.role === 'parent') {
          setCurrentView('parent-dashboard');
        } else if (data.profile.role === 'child') {
          setCurrentView('child-dashboard');
        } else if (data.profile.role === 'admin') {
          setCurrentView('admin');
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const handleNavigate = (page: 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app') => {
    if (page === 'home') {
      setCurrentView('landing');
    } else if (page === 'get-started') {
      setCurrentView('get-started');
    } else if (page === 'app') {
      // If logged in, go to dashboard, otherwise go to landing
      if (accessToken && userProfile) {
        if (userProfile.role === 'parent') {
          setCurrentView('parent-dashboard');
        } else if (userProfile.role === 'child') {
          setCurrentView('child-dashboard');
        } else if (userProfile.role === 'admin') {
          setCurrentView('admin');
        }
      } else {
        setCurrentView('landing');
      }
    } else {
      setCurrentView(page);
    }
  };

  const handleNavigateExtended = (page: string) => {
    if (page === 'trial-signup') {
      setCurrentView('trial-signup');
    } else if (page === 'coming-soon') {
      setCurrentView('coming-soon');
    } else {
      handleNavigate(page as 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app');
    }
  };

  const handleParentSignup = () => {
    setCurrentView('parent-signup');
  };

  const handleChildSignup = () => {
    setCurrentView('child-signup');
  };

  const handleLogin = (role: UserRole) => {
    setLoginRole(role);
    setCurrentView('login');
  };

  const handleSignupSuccess = async (email: string, password: string) => {
    // Auto-login after signup
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Auto-login error:', error);
        setCurrentView('login');
        return;
      }

      if (data.session?.access_token) {
        setAccessToken(data.session.access_token);
        await fetchUserProfile(data.session.access_token);
      }
    } catch (error) {
      console.error('Auto-login error:', error);
      setCurrentView('login');
    }
  };

  const handleLoginSuccess = async (token: string) => {
    setAccessToken(token);
    await fetchUserProfile(token);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAccessToken(null);
    setUserProfile(null);
    setCurrentView('landing');
  };

  const handleBackToLanding = () => {
    setCurrentView('landing');
    setLoginRole(null);
  };

  if (isLoading) {
    return (
      <ThemeProvider>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5b8fa3] mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background">
        {/* SEO Head Component - Updates meta tags based on current view */}
        {currentView === 'landing' && <SEOHead {...seoPresets.landing} />}
        {currentView === 'about' && <SEOHead {...seoPresets.about} />}
        {currentView === 'pricing' && <SEOHead {...seoPresets.pricing} />}
        {currentView === 'coming-soon' && <SEOHead {...seoPresets.comingSoon} />}
        {currentView === 'parent-dashboard' && <SEOHead {...seoPresets.parentDashboard} />}
        {currentView === 'child-dashboard' && <SEOHead {...seoPresets.childDashboard} />}
        {!['landing', 'about', 'pricing', 'coming-soon', 'parent-dashboard', 'child-dashboard'].includes(currentView) && (
          <SEOHead />
        )}
        
        {/* Social Preview Generator - Generates Open Graph image */}
        <SocialPreviewGenerator />

        {currentView === 'landing' && (
          <Landing
            onParentSignup={handleParentSignup}
            onChildSignup={handleChildSignup}
            onLogin={handleLogin}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}

        {currentView === 'privacy' && (
          <PrivacyPage onNavigate={handleNavigate} />
        )}

        {currentView === 'pricing' && (
          <PricingPage onNavigate={handleNavigateExtended} onSelectPlan={(planId) => setSelectedPlanId(planId)} />
        )}

        {currentView === 'get-started' && (
          <GetStarted 
            onNavigate={(page) => {
              if (page === 'parent-signup') {
                handleParentSignup();
              } else if (page === 'child-signup') {
                handleChildSignup();
              } else if (page === 'coming-soon') {
                setCurrentView('coming-soon');
              } else {
                handleNavigate(page as 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app');
              }
            }} 
          />
        )}

        {currentView === 'parent-signup' && (
          <ParentSignup
            onSuccess={handleSignupSuccess}
            onBack={handleBackToLanding}
          />
        )}

        {currentView === 'child-signup' && (
          <ChildSignup
            onSuccess={handleSignupSuccess}
            onBack={handleBackToLanding}
          />
        )}

        {currentView === 'login' && (
          <Login
            role={loginRole}
            onSuccess={handleLoginSuccess}
            onBack={handleBackToLanding}
          />
        )}

        {currentView === 'parent-dashboard' && accessToken && userProfile && (
          userProfile.role === 'parent' || userProfile.role === 'admin' ? (
            <ParentDashboard
              accessToken={accessToken}
              userProfile={userProfile}
              onLogout={handleLogout}
              onNavigateToMoments={() => setCurrentView('moments')}
            />
          ) : (
            <div className="min-h-screen flex items-center justify-center bg-[#f8f5f1]">
              <div className="text-center">
                <p className="text-lg text-muted-foreground">Access denied. Parent account required.</p>
              </div>
            </div>
          )
        )}

        {currentView === 'child-dashboard' && accessToken && userProfile && (
          userProfile.role === 'child' || userProfile.role === 'admin' ? (
            <ChildDashboard
              accessToken={accessToken}
              userProfile={userProfile}
              onLogout={handleLogout}
              onNavigateToMoments={() => setCurrentView('moments')}
            />
          ) : (
            <div className="min-h-screen flex items-center justify-center bg-[#f8f5f1]">
              <div className="text-center">
                <p className="text-lg text-muted-foreground">Access denied. Child account required.</p>
              </div>
            </div>
          )
        )}

        {currentView === 'trial-signup' && (
          <TrialSignup
            selectedPlanId={selectedPlanId}
            onBack={() => setCurrentView('pricing')}
            onSuccess={handleSignupSuccess}
          />
        )}

        {currentView === 'coming-soon' && (
          <ComingSoon onNavigate={handleNavigate} />
        )}

        {currentView === 'admin' && (
          <Admin
            onNavigate={(page) => {
              // Admin can navigate to any page
              if (page === 'parent-signup') {
                setCurrentView('parent-signup');
              } else if (page === 'child-signup') {
                setCurrentView('child-signup');
              } else if (page === 'login') {
                setCurrentView('login');
              } else if (page === 'trial-signup') {
                setCurrentView('trial-signup');
              } else if (page === 'parent-dashboard') {
                setCurrentView('parent-dashboard');
              } else if (page === 'child-dashboard') {
                setCurrentView('child-dashboard');
              } else if (page === 'coming-soon') {
                setCurrentView('coming-soon');
              } else {
                handleNavigate(page as 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app');
              }
            }}
            onAdminLogin={(email, token) => {
              setAccessToken(token);
              setUserProfile({
                id: 'admin',
                displayName: email,
                role: 'admin',
                email: email,
              });
            }}
          />
        )}

        {currentView === 'moments' && accessToken && userProfile && (
          <Moments
            accessToken={accessToken}
            userRole={userProfile.role === 'parent' || userProfile.role === 'admin' ? 'parent' : 'child'}
            userId={userProfile.id}
            userName={userProfile.displayName}
            onBack={() => {
              if (userProfile.role === 'parent' || userProfile.role === 'admin') {
                setCurrentView('parent-dashboard');
              } else {
                setCurrentView('child-dashboard');
              }
            }}
          />
        )}
      </div>
    </ThemeProvider>
  );
}