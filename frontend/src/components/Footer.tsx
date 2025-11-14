import { Heart } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: 'home' | 'about' | 'privacy' | 'get-started' | 'app' | 'admin') => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-white border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-[#5b8fa3] rounded-full flex items-center justify-center">
                <Heart className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="text-lg font-medium text-foreground">Timeless Love</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
              A family-centered memory preservation platform designed to help parents securely record, 
              upload, and share cherished messages, photos, videos, and written notes for their children.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-medium text-foreground mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate?.('home')}
                  className="text-sm text-muted-foreground hover:text-[#5b8fa3] transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('about')}
                  className="text-sm text-muted-foreground hover:text-[#5b8fa3] transition-colors"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate?.('get-started')}
                  className="text-sm text-muted-foreground hover:text-[#5b8fa3] transition-colors"
                >
                  Get Started
                </button>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-medium text-foreground mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onNavigate?.('privacy')}
                  className="text-sm text-muted-foreground hover:text-[#5b8fa3] transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button className="text-sm text-muted-foreground hover:text-[#5b8fa3] transition-colors">
                  Terms of Service
                </button>
              </li>
              <li>
                <button className="text-sm text-muted-foreground hover:text-[#5b8fa3] transition-colors">
                  Data Security
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Timeless Love. Made with <Heart className="inline w-3 h-3 fill-[#ff9f7f] text-[#ff9f7f]" /> for families.
            </p>
            <div className="flex items-center gap-6">
              <button className="text-sm text-muted-foreground hover:text-[#5b8fa3] transition-colors">
                Contact
              </button>
              <button className="text-sm text-muted-foreground hover:text-[#5b8fa3] transition-colors">
                Support
              </button>
              <button 
                onClick={() => onNavigate?.('admin')}
                className="text-xs text-muted-foreground hover:text-[#5b8fa3] transition-colors opacity-50 hover:opacity-100"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}