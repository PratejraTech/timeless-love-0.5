import { Heart, Camera, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { UserRole } from '../App';
import { Header } from './Header';
import { Footer } from './Footer';

interface LandingProps {
  onParentSignup: () => void;
  onChildSignup: () => void;
  onLogin: (role: UserRole) => void;
  onNavigate: (page: 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app' | 'coming-soon' | 'admin') => void;
}

export function Landing({ onParentSignup, onChildSignup, onLogin, onNavigate }: LandingProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header showNav onNavigate={onNavigate} currentPage="home" />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-16 md:py-24 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-[#5b8fa3] rounded-full mb-6">
              <Heart className="w-10 h-10 text-white fill-white" />
            </div>
            <h1 className="text-4xl md:text-6xl text-foreground mb-6">Timeless Love</h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-12">
              Preserve precious memories for your children. Share messages, photos, and videos that they'll treasure forever.
            </p>

            {/* Feature Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-16">
              <div className="bg-card rounded-2xl p-6 shadow-sm border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-[#5b8fa3]/10 dark:bg-[#7db3c7]/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Camera className="w-6 h-6 text-[#5b8fa3] dark:text-[#7db3c7]" />
                </div>
                <h3 className="text-foreground mb-2">Capture Moments</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Upload photos, videos, and voice messages that capture your love
                </p>
              </div>
              
              <div className="bg-card rounded-2xl p-6 shadow-sm border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-[#ff9f7f]/10 dark:bg-[#ffb299]/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-6 h-6 text-[#ff9f7f] dark:text-[#ffb299]" />
                </div>
                <h3 className="text-foreground mb-2">Timed Delivery</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Schedule memories to be revealed on special birthdays or milestones
                </p>
              </div>
              
              <div className="bg-card rounded-2xl p-6 shadow-sm border border-border hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-[#5b8fa3]/10 dark:bg-[#7db3c7]/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-6 h-6 text-[#5b8fa3] dark:text-[#7db3c7]" />
                </div>
                <h3 className="text-foreground mb-2">Safe & Private</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Your family's memories are encrypted and protected
                </p>
              </div>
            </div>

            {/* CTA Section */}
            <div className="bg-card rounded-3xl p-8 md:p-12 shadow-lg border border-border max-w-2xl mx-auto">
              <h2 className="text-2xl md:text-3xl text-foreground mb-8">Get Started</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">For Parents</p>
                  <Button
                    onClick={onParentSignup}
                    className="w-full bg-[#5b8fa3] hover:bg-[#4a7a8c] dark:bg-[#7db3c7] dark:hover:bg-[#6ba0b5] text-white"
                    size="lg"
                  >
                    Create Parent Account
                  </Button>
                  <Button
                    onClick={() => onLogin('parent')}
                    variant="outline"
                    className="w-full"
                    size="lg"
                  >
                    Parent Login
                  </Button>
                </div>

                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">For Children</p>
                  <Button
                    onClick={onChildSignup}
                    className="w-full bg-[#ff9f7f] hover:bg-[#ff8c66] dark:bg-[#ffb299] dark:hover:bg-[#ffa07f] text-white"
                    size="lg"
                  >
                    Create Child Account
                  </Button>
                  <Button
                    onClick={() => onLogin('child')}
                    variant="outline"
                    className="w-full"
                    size="lg"
                  >
                    Child Login
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  );
}