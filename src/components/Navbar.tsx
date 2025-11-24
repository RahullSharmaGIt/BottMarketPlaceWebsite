import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, User, LogOut, LayoutDashboard, ShoppingBag } from 'lucide-react';
import { Button } from './ui/Button';

interface NavbarProps {
  onOpenAuth: () => void;
}

export default function Navbar({ onOpenAuth }: NavbarProps) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-industrial-700 bg-industrial-900/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-accent-orange text-white font-bold">
                B
              </div>
              <span className="text-xl font-bold text-white">BoltMarket</span>
            </Link>
            
            <div className="hidden md:ml-10 md:flex md:items-center md:space-x-8">
              <Link to="/marketplace" className="text-sm font-medium text-industrial-300 hover:text-white transition-colors">
                Marketplace
              </Link>
              <Link to="/manufacturers" className="text-sm font-medium text-industrial-300 hover:text-white transition-colors">
                Manufacturers
              </Link>
              <Link to="/how-it-works" className="text-sm font-medium text-industrial-300 hover:text-white transition-colors">
                How it Works
              </Link>
            </div>
          </div>

          <div className="hidden md:flex md:items-center md:space-x-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link to={profile?.user_role === 'manufacturer' ? '/manufacturer-dashboard' : '/dashboard'}>
                  <Button variant="ghost" size="sm">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
                <div className="h-6 w-px bg-industrial-700" />
                <div className="flex items-center gap-3">
                  <span className="text-sm text-industrial-300">
                    {profile?.full_name || user.email}
                  </span>
                  <Button variant="ghost" size="sm" onClick={handleSignOut}>
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={onOpenAuth}>
                  Sign In
                </Button>
                <Button onClick={onOpenAuth}>
                  Get Started
                </Button>
              </div>
            )}
          </div>

          <div className="flex md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-industrial-300 hover:text-white"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-industrial-800 border-b border-industrial-700">
          <div className="space-y-1 px-2 pb-3 pt-2">
            <Link
              to="/marketplace"
              className="block rounded-md px-3 py-2 text-base font-medium text-industrial-300 hover:bg-industrial-700 hover:text-white"
            >
              Marketplace
            </Link>
            <Link
              to="/manufacturers"
              className="block rounded-md px-3 py-2 text-base font-medium text-industrial-300 hover:bg-industrial-700 hover:text-white"
            >
              Manufacturers
            </Link>
            {user ? (
              <>
                <Link
                  to={profile?.user_role === 'manufacturer' ? '/manufacturer-dashboard' : '/dashboard'}
                  className="block rounded-md px-3 py-2 text-base font-medium text-industrial-300 hover:bg-industrial-700 hover:text-white"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleSignOut}
                  className="block w-full text-left rounded-md px-3 py-2 text-base font-medium text-industrial-300 hover:bg-industrial-700 hover:text-white"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  onOpenAuth();
                  setIsMenuOpen(false);
                }}
                className="block w-full text-left rounded-md px-3 py-2 text-base font-medium text-accent-orange hover:bg-industrial-700"
              >
                Sign In / Sign Up
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
