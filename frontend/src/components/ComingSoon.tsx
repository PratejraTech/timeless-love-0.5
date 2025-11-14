import { useState } from 'react';
import { Heart, Clock, Shield, Sparkles, Mail, Check } from 'lucide-react';
import { Button } from './ui/button';

interface ComingSoonProps {
  onNavigate: (page: 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app') => void;
}

export function ComingSoon({ onNavigate }: ComingSoonProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Handle form submission for SendPulse
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    // SendPulse will handle the submission
    // Show success message after a brief delay
    setTimeout(() => {
      setIsSubmitted(true);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#f8f5f1] to-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <Heart className="size-8 text-[#e07856]" fill="#e07856" />
              <span className="text-2xl text-[#2c2c2c]">Timeless Love</span>
            </button>
            <Button
              variant="ghost"
              onClick={() => onNavigate('home')}
            >
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-[#5b8fa3]/10 px-4 py-2 rounded-full mb-6">
              <Sparkles className="size-4 text-[#5b8fa3]" />
              <span className="text-sm text-[#5b8fa3]">Coming Soon</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl mb-6 text-[#2c2c2c] max-w-4xl mx-auto leading-tight">
              Messages Through Time,
              <br />
              <span className="text-[#5b8fa3]">Love That Lasts Forever</span>
            </h1>
            
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Create a treasure chest of memories for your children. 
              Record messages, upload photos and videos that unlock at just the right moment.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <div className="size-12 bg-[#e07856]/10 rounded-xl flex items-center justify-center mb-4">
                <Clock className="size-6 text-[#e07856]" />
              </div>
              <h3 className="text-xl mb-3 text-[#2c2c2c]">Timed Release</h3>
              <p className="text-gray-600 leading-relaxed">
                Schedule messages to be delivered on birthdays, graduations, weddings, or any special milestone.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <div className="size-12 bg-[#5b8fa3]/10 rounded-xl flex items-center justify-center mb-4">
                <Shield className="size-6 text-[#5b8fa3]" />
              </div>
              <h3 className="text-xl mb-3 text-[#2c2c2c]">Privacy-First</h3>
              <p className="text-gray-600 leading-relaxed">
                Encrypted storage, content moderation, and age-appropriate delivery ensure your memories are safe.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
              <div className="size-12 bg-[#e07856]/10 rounded-xl flex items-center justify-center mb-4">
                <Heart className="size-6 text-[#e07856]" />
              </div>
              <h3 className="text-xl mb-3 text-[#2c2c2c]">AI-Enhanced</h3>
              <p className="text-gray-600 leading-relaxed">
                Smart captions, emotional tone detection, and memory suggestions help preserve your family's story.
              </p>
            </div>
          </div>

          {/* Sign Up Form */}
          <div className="max-w-2xl mx-auto">
            <div className="bg-gradient-to-br from-white to-[#f8f5f1] rounded-3xl p-8 md:p-12 shadow-xl border border-gray-200">
              {isSubmitted ? (
                <div className="text-center py-8">
                  <div className="size-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="size-8 text-green-600" />
                  </div>
                  <h3 className="text-2xl mb-3 text-[#2c2c2c]">You're on the list! 🎉</h3>
                  <p className="text-gray-600 mb-6">
                    We'll notify you as soon as Timeless Love is ready for your family.
                  </p>
                  <Button
                    onClick={() => setIsSubmitted(false)}
                    variant="ghost"
                  >
                    Sign up another email
                  </Button>
                </div>
              ) : (
                <>
                  <div className="text-center mb-8">
                    <div className="size-12 bg-[#5b8fa3]/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <Mail className="size-6 text-[#5b8fa3]" />
                    </div>
                    <h2 className="text-3xl mb-3 text-[#2c2c2c]">
                      Be the First to Know
                    </h2>
                    <p className="text-gray-600">
                      Join our waitlist and get early access when we launch.
                    </p>
                  </div>

                  {/* SendPulse Simple Subscription Form */}
                  <form 
                    action="https://login.sendpulse.com/forms/simple/u/eyJ1c2VyX2lkIjo5MjcxNzI1LCJhZGRyZXNzX2Jvb2tfaWQiOjQ3MTc0NCwibGFuZyI6ImVuIn0=" 
                    method="post"
                    onSubmit={handleSubmit}
                    className="space-y-6"
                  >
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-[#2c2c2c] mb-2">
                        First name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        placeholder="Sarah"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-[#2c2c2c] mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        placeholder="sarah@example.com"
                      />
                    </div>

                    <input type="hidden" name="sender" value="Y29yZUBwcmF0ZWpyYS5idWlsZA==" />

                    <button
                      type="submit"
                      className="w-full bg-[#5b8fa3] hover:bg-[#4a7a8f] text-white py-6 text-lg rounded-md transition-colors flex items-center justify-center gap-2"
                    >
                      <Mail className="size-5" />
                      Join the Waitlist
                    </button>

                    <p className="text-xs text-gray-500 text-center">
                      By signing up, you agree to receive updates about Timeless Love.
                      You can unsubscribe at any time.
                    </p>
                  </form>
                  {/* End SendPulse Form */}
                </>
              )}
            </div>
          </div>

          {/* Social Proof */}
          <div className="text-center mt-16">
            <p className="text-sm text-gray-500 mb-4">TRUSTED BY FAMILIES WORLDWIDE</p>
            <div className="flex items-center justify-center gap-8 text-gray-400">
              <div className="text-center">
                <div className="text-3xl text-[#2c2c2c] mb-1">500+</div>
                <div className="text-sm">Families Waiting</div>
              </div>
              <div className="h-12 w-px bg-gray-300"></div>
              <div className="text-center">
                <div className="text-3xl text-[#2c2c2c] mb-1">10,000+</div>
                <div className="text-sm">Memories Ready</div>
              </div>
              <div className="h-12 w-px bg-gray-300"></div>
              <div className="text-center">
                <div className="text-3xl text-[#2c2c2c] mb-1">∞</div>
                <div className="text-sm">Love Preserved</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Heart className="size-6 text-[#e07856]" fill="#e07856" />
              <span className="text-lg text-[#2c2c2c]">Timeless Love</span>
            </div>
            
            <div className="flex gap-6 text-sm text-gray-600">
              <button
                onClick={() => onNavigate('about')}
                className="hover:text-[#5b8fa3] transition-colors"
              >
                About
              </button>
              <button
                onClick={() => onNavigate('privacy')}
                className="hover:text-[#5b8fa3] transition-colors"
              >
                Privacy
              </button>
              <button
                onClick={() => onNavigate('pricing')}
                className="hover:text-[#5b8fa3] transition-colors"
              >
                Pricing
              </button>
            </div>

            <div className="text-sm text-gray-500">
              © 2024 Timeless Love. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
