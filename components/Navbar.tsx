import React, { useState } from 'react';
import { Menu, X, Dumbbell, User, LayoutDashboard, LogOut, UserPlus } from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  currentRole: UserRole;
  onNavigate: (view: string) => void;
  onLogin: () => void;
  onLogout: () => void;
  onProfile: () => void;
  onRegister: () => void;
  currentView: string;
}

const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onNavigate,
  onLogin,
  onLogout,
  onProfile,
  onRegister,
  currentView
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleNav = (view: string) => {
    onNavigate(view);
    setIsOpen(false);
  };

  const handleMobileAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-brand-darker/90 backdrop-blur-md border-b border-brand-gray">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <div
            className="flex items-center cursor-pointer"
            onClick={() => handleNav('home')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleNav('home')}
          >
            <Dumbbell className="h-8 w-8 text-brand-green" />
            <span className="ml-2 text-xl font-bold text-white tracking-wide">
              Núcleo<span className="text-brand-green">Activo</span>
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <button
                onClick={() => handleNav('home')}
                className={`${currentView === 'home' ? 'text-brand-green' : 'text-gray-300 hover:text-white'} px-3 py-2 rounded-md text-sm font-medium transition-colors`}
              >
                Home
              </button>
              <button
                onClick={() => handleNav('classes')}
                className={`${currentView === 'classes' ? 'text-brand-green' : 'text-gray-300 hover:text-white'} px-3 py-2 rounded-md text-sm font-medium transition-colors`}
              >
                Book Class
              </button>

              {currentRole === UserRole.GUEST && (
                <div className="ml-4 flex items-center space-x-2">
                  <button
                    onClick={onRegister}
                    className="bg-transparent border border-brand-green text-brand-green hover:bg-brand-green hover:text-brand-darker px-4 py-2 rounded-md text-sm font-bold transition-all"
                  >
                    Register
                  </button>
                  <button
                    onClick={onLogin}
                    className="text-gray-400 hover:text-white text-sm px-3 py-2"
                  >
                    Login
                  </button>
                </div>
              )}

              {currentRole === UserRole.CLIENT && (
                <>
                  <button
                    onClick={() => handleNav('client-dashboard')}
                    className={`${currentView === 'client-dashboard' ? 'text-brand-green' : 'text-gray-300 hover:text-white'} px-3 py-2 rounded-md text-sm font-medium flex items-center gap-2`}
                  >
                    <User className="w-4 h-4" /> My Dashboard
                  </button>
                  <button
                    onClick={onProfile}
                    className="text-brand-green hover:text-white text-sm px-2 py-1"
                  >
                    Profile
                  </button>
                  <button
                    onClick={onLogout}
                    className="text-gray-400 hover:text-red-400 ml-4 transition-colors"
                    aria-label="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </>
              )}

              {currentRole === UserRole.ADMIN && (
                <>
                  <button
                    onClick={() => handleNav('admin-dashboard')}
                    className={`${currentView === 'admin-dashboard' ? 'text-brand-green' : 'text-gray-300 hover:text-white'} px-3 py-2 rounded-md text-sm font-medium flex items-center gap-2`}
                  >
                    <LayoutDashboard className="w-4 h-4" /> Admin Panel
                  </button>
                  <button
                    onClick={onLogout}
                    className="text-gray-400 hover:text-red-400 ml-4 transition-colors"
                    aria-label="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="bg-brand-gray inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none"
              aria-label="Toggle menu"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-brand-darker border-b border-brand-gray animate-slideUp">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <button
              onClick={() => handleNav('home')}
              className="text-gray-300 hover:text-brand-green block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              Home
            </button>
            <button
              onClick={() => handleNav('classes')}
              className="text-gray-300 hover:text-brand-green block px-3 py-2 rounded-md text-base font-medium w-full text-left"
            >
              Book Class
            </button>

            {currentRole === UserRole.GUEST && (
              <div className="mt-4 pt-4 border-t border-gray-700">
                <button
                  onClick={() => handleMobileAction(onRegister)}
                  className="text-brand-green block px-3 py-2 text-base font-bold w-full text-left flex items-center gap-2"
                >
                  <UserPlus className="w-4 h-4" /> Register Account
                </button>
                <button
                  onClick={() => handleMobileAction(onLogin)}
                  className="text-gray-300 block px-3 py-2 text-base font-medium w-full text-left"
                >
                  Login
                </button>
              </div>
            )}

            {currentRole === UserRole.CLIENT && (
              <>
                <button
                  onClick={() => handleNav('client-dashboard')}
                  className="text-gray-300 hover:text-brand-green block px-3 py-2 rounded-md text-base font-medium w-full text-left"
                >
                  My Dashboard
                </button>
                <button
                  onClick={() => handleMobileAction(onProfile)}
                  className="text-brand-green block px-3 py-2 rounded-md text-base font-medium w-full text-left"
                >
                  Profile
                </button>
              </>
            )}

            {currentRole === UserRole.ADMIN && (
              <button
                onClick={() => handleNav('admin-dashboard')}
                className="text-gray-300 hover:text-brand-green block px-3 py-2 rounded-md text-base font-medium w-full text-left"
              >
                Admin Panel
              </button>
            )}

            {currentRole !== UserRole.GUEST && (
              <button
                onClick={() => handleMobileAction(onLogout)}
                className="text-red-400 block px-3 py-2 rounded-md text-base font-medium w-full text-left mt-4 pt-4 border-t border-gray-700"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
