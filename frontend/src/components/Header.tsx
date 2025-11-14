import { Heart, Menu, Moon, Sun } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';
import { useTheme } from './ThemeProvider';

interface HeaderProps {
  showNav?: boolean;
  onNavigate?: (page: 'home' | 'about' | 'privacy' | 'get-started' | 'pricing' | 'app') => void;
  currentPage?: string;
  onLogin?: () => void;
  showAdminLink?: boolean;
  onAdminClick?: () => void;
}

export function Header({ showNav = true, onNavigate, currentPage = 'home', onLogin, showAdminLink, onAdminClick }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'get-started', label: 'Get Started' },
    { id: 'about', label: 'About' },
    { id: 'privacy', label: 'Privacy' },
    {id: 'pricing', label: "Pricing" }
  ];

  return (
    <header className="bg-card/90 backdrop-blur-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => onNavigate?.('home')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-10 h-10 bg-[#5b8fa3] dark:bg-[#7db3c7] rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="text-xl text-foreground font-medium">Timeless Love</span>
          </button>

          {/* Desktop Navigation */}
          {showNav && (
            <nav className="hidden md:flex items-center gap-6">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate?.(item.id as any)}
                  className={`text-sm transition-colors hover:text-[#5b8fa3] dark:hover:text-[#7db3c7] ${
                    currentPage === item.id
                      ? 'text-[#5b8fa3] dark:text-[#7db3c7] font-medium'
                      : 'text-muted-foreground'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              
              {/* Theme Toggle Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="ml-2"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4" />
                )}
              </Button>
            </nav>
          )}

          {/* Mobile Menu Button */}
          {showNav && (
            <div className="md:hidden flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4" />
                ) : (
                  <Sun className="w-4 h-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <Menu className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Navigation */}
        {showNav && mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate?.(item.id as any);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-4 py-2 rounded-lg transition-colors ${
                    currentPage === item.id
                      ? 'bg-secondary text-[#5b8fa3] dark:text-[#7db3c7] font-medium'
                      : 'text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}