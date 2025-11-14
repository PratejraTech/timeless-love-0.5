import { Heart, UserPlus, Baby, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Header } from './Header';

interface GetStartedProps {
  onNavigate: (page: 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app' | 'parent-signup' | 'child-signup' | 'coming-soon') => void;
}

export function GetStarted({ onNavigate }: GetStartedProps) {
  return (
    <div className="min-h-screen bg-background">
      <Header showNav onNavigate={onNavigate} currentPage="get-started" />
      
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => onNavigate('home')}
          className="mb-6 text-[#2C5F7B] dark:text-[#7db3c7] hover:text-[#5b8fa3] dark:hover:text-[#6ba0b5]"
        >
          <ArrowLeft className="size-4 mr-2" />
          Back to Home
        </Button>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#5b8fa3] dark:bg-[#7db3c7] rounded-full mb-4">
            <Heart className="w-8 h-8 text-white fill-white" />
          </div>
          <h1 className="text-3xl md:text-4xl text-foreground mb-4">Get Started with Timeless Love</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose how you'd like to join our platform and start creating memories that last forever
          </p>
        </div>

        {/* How It Works */}
        <div className="mb-12">
          <h2 className="text-[#2C5F7B] text-center mb-8">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-[#A7C7E7]/20 rounded-full size-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-[#2C5F7B]">1</span>
              </div>
              <h3 className="text-[#2C5F7B] mb-2">Upload Memories</h3>
              <p className="text-sm text-muted-foreground">
                Parents upload photos, videos, and messages for their children
              </p>
            </div>
            <div className="text-center">
              <div className="bg-[#A7C7E7]/20 rounded-full size-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-[#2C5F7B]">2</span>
              </div>
              <h3 className="text-[#2C5F7B] mb-2">Schedule Release</h3>
              <p className="text-sm text-muted-foreground">
                Choose when memories are revealed: immediately, on a specific date, or when child reaches a certain age
              </p>
            </div>
            <div className="text-center">
              <div className="bg-[#A7C7E7]/20 rounded-full size-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-[#2C5F7B]">3</span>
              </div>
              <h3 className="text-[#2C5F7B] mb-2">Treasure Forever</h3>
              <p className="text-sm text-muted-foreground">
                Children receive memories at the perfect time, creating lasting family connections
              </p>
            </div>
          </div>
        </div>

        {/* Account Type Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Parent Account */}
          <Card className="border-2 border-[#A7C7E7] bg-white hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-[#A7C7E7]/20 rounded-full p-3">
                  <UserPlus className="size-6 text-[#2C5F7B]" />
                </div>
                <CardTitle className="text-[#2C5F7B]">Parent Account</CardTitle>
              </div>
              <CardDescription>
                Create and manage memories for your children
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm text-[#2C5F7B]">Features:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#FF9B85] flex-shrink-0" />
                    <span>Upload photos, videos, and messages</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#FF9B85] flex-shrink-0" />
                    <span>Schedule timed releases</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#FF9B85] flex-shrink-0" />
                    <span>Manage multiple children</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#FF9B85] flex-shrink-0" />
                    <span>View calendar of scheduled memories</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#FF9B85] flex-shrink-0" />
                    <span>AI-powered memory enhancement</span>
                  </li>
                </ul>
              </div>
              <Button 
                onClick={() => onNavigate('coming-soon')}
                className="w-full bg-[#2C5F7B] hover:bg-[#5b8fa3] text-white"
              >
                Create Parent Account
              </Button>
            </CardContent>
          </Card>

          {/* Child Account */}
          <Card className="border-2 border-[#FF9B85] bg-white hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="bg-[#FF9B85]/20 rounded-full p-3">
                  <Baby className="size-6 text-[#FF9B85]" />
                </div>
                <CardTitle className="text-[#2C5F7B]">Child Account</CardTitle>
              </div>
              <CardDescription>
                View memories shared by your parents
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm text-[#2C5F7B]">Features:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#A7C7E7] flex-shrink-0" />
                    <span>Beautiful timeline of memories</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#A7C7E7] flex-shrink-0" />
                    <span>Access age-appropriate content</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#A7C7E7] flex-shrink-0" />
                    <span>View photos and videos</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#A7C7E7] flex-shrink-0" />
                    <span>Simple, kid-friendly login</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ArrowRight className="size-4 mt-0.5 text-[#A7C7E7] flex-shrink-0" />
                    <span>Safe and secure platform</span>
                  </li>
                </ul>
              </div>
              <Button 
                onClick={() => onNavigate('coming-soon')}
                className="w-full bg-[#FF9B85] hover:bg-[#ff8770] text-white"
              >
                Create Child Account
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Security & Privacy Note */}
        <Card className="bg-[#A7C7E7]/10 border-[#A7C7E7]">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="bg-[#A7C7E7]/30 rounded-full p-3 flex-shrink-0">
                <Heart className="size-6 text-[#2C5F7B]" />
              </div>
              <div>
                <h3 className="text-[#2C5F7B] mb-2">Privacy & Security First</h3>
                <p className="text-sm text-muted-foreground">
                  Your family's memories are encrypted and stored securely. We never share your data 
                  with third parties. Parents maintain full control over when and how memories are 
                  released to their children.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Help Text */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>Already have an account? Look for the login option in the navigation menu.</p>
        </div>
      </div>
    </div>
  );
}