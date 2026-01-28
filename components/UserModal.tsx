import React, { useState, useEffect } from 'react';
import { UserRole } from '../types';
import { X, Lock, User, AlertCircle, Loader2, Phone, FileText, Mail } from 'lucide-react';

export interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'login' | 'register' | 'profile';
  user?: any;
  targetRole?: UserRole;
  onLogin?: (email: string, password: string, role?: UserRole) => Promise<boolean>;
  onRegister?: (name: string, email: string, password: string, rut?: string, phone?: string) => Promise<{ success: boolean; message?: string }>;
  onUpdateProfile?: (data: { name?: string; phone?: string; rut?: string }) => Promise<boolean>;
  onDeleteAccount?: () => Promise<boolean>;
}

const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  mode,
  user,
  targetRole,
  onLogin,
  onRegister,
  onUpdateProfile,
  onDeleteAccount
}) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', rut: '', phone: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (mode === 'profile' && user) {
        setFormData({
          name: user.name || '',
          email: user.email || '',
          password: '',
          rut: user.rut || '',
          phone: user.phone || '',
        });
      } else {
        setFormData({ name: '', email: '', password: '', rut: '', phone: '' });
      }
      setError('');
      setSuccess(false);
      setIsLoading(false);
    }
  }, [isOpen, mode, user]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validation
    if (mode === 'login') {
      if (!formData.email || !formData.password) {
        setError('Please enter both email and password');
        return;
      }
    } else if (mode === 'register') {
      if (!formData.name || !formData.email || !formData.password) {
        setError('Please fill in all required fields');
        return;
      }
    }

    setIsLoading(true);
    try {
      if (mode === 'login' && onLogin) {
        const loginSuccess = await onLogin(formData.email, formData.password, targetRole);
        if (!loginSuccess) setError('Invalid credentials');
      } else if (mode === 'register' && onRegister) {
        const result = await onRegister(
          formData.name,
          formData.email,
          formData.password,
          formData.rut || undefined,
          formData.phone || undefined
        );
        if (!result.success) setError(result.message || 'Registration failed. Please try again.');
      } else if (mode === 'profile' && onUpdateProfile) {
        const updateSuccess = await onUpdateProfile({
          name: formData.name,
          rut: formData.rut || undefined,
          phone: formData.phone || undefined,
        });
        if (!updateSuccess) setError('Failed to update profile');
        else setSuccess(true);
      }
    } catch (e) {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      setIsLoading(true);
      setError('');
      try {
        if (onDeleteAccount) {
          const deleteSuccess = await onDeleteAccount();
          if (!deleteSuccess) {
            setError('Failed to delete account');
          }
        }
      } catch (e) {
        setError('An error occurred');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const getModalTitle = () => {
    switch (mode) {
      case 'login':
        return targetRole === UserRole.ADMIN ? 'Admin Login' : 'Client Login';
      case 'register':
        return 'Create Account';
      case 'profile':
        return 'My Profile';
      default:
        return '';
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-brand-gray border border-gray-700 rounded-2xl max-w-md w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-fadeIn">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-brand-dark rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-700">
            {mode === 'login' && <Lock className="w-8 h-8 text-brand-green" />}
            {mode === 'register' && <User className="w-8 h-8 text-brand-green" />}
            {mode === 'profile' && <User className="w-8 h-8 text-brand-green" />}
          </div>
          <h2 className="text-2xl font-bold text-white">{getModalTitle()}</h2>
          {mode === 'login' && (
            <p className="text-gray-400 text-sm mt-1">Enter your credentials to continue</p>
          )}
        </div>

        {success && (
          <div className="p-3 bg-green-900/30 border border-green-800 rounded-lg flex items-center gap-2 text-sm text-green-200 mb-4">
            <AlertCircle className="w-4 h-4" /> Profile updated successfully!
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-900/30 border border-red-800 rounded-lg flex items-center gap-2 text-sm text-red-200 mb-4">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {mode === 'profile' && user && (
          <div className="bg-brand-dark/50 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-400">Logged in as:</p>
            <p className="text-lg font-bold text-white">{user.name}</p>
            <p className="text-sm text-gray-400">{user.email}</p>
            {user.rut && <p className="text-sm text-gray-400">RUT: {user.rut}</p>}
            {user.phone && <p className="text-sm text-gray-400">Phone: {user.phone}</p>}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name field - register and profile only */}
          {(mode === 'register' || mode === 'profile') && (
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-brand-dark border border-gray-700 rounded-lg px-4 py-2 pl-10 text-white focus:outline-none focus:border-brand-green transition-colors"
                  placeholder="John Doe"
                  disabled={isLoading}
                  required={mode === 'register'}
                />
              </div>
            </div>
          )}

          {/* Email field - login and register */}
          {(mode === 'login' || mode === 'register') && (
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-brand-dark border border-gray-700 rounded-lg px-4 py-2 pl-10 text-white focus:outline-none focus:border-brand-green transition-colors"
                  placeholder={targetRole === UserRole.ADMIN ? "admin@nucleoactivo.cl" : "john@example.com"}
                  disabled={isLoading}
                  required
                />
              </div>
            </div>
          )}

          {/* Password field - login and register */}
          {(mode === 'login' || mode === 'register') && (
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-brand-dark border border-gray-700 rounded-lg px-4 py-2 pl-10 text-white focus:outline-none focus:border-brand-green transition-colors"
                  placeholder="••••••"
                  disabled={isLoading}
                  required
                />
              </div>
            </div>
          )}

          {/* RUT field - register only */}
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">RUT (Optional)</label>
              <div className="relative">
                <FileText className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={formData.rut}
                  onChange={(e) => setFormData({ ...formData, rut: e.target.value })}
                  className="w-full bg-brand-dark border border-gray-700 rounded-lg px-4 py-2 pl-10 text-white focus:outline-none focus:border-brand-green transition-colors"
                  placeholder="12.345.678-9"
                  disabled={isLoading}
                />
              </div>
            </div>
          )}

          {/* Phone field - register only */}
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone (Optional)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-brand-dark border border-gray-700 rounded-lg px-4 py-2 pl-10 text-white focus:outline-none focus:border-brand-green transition-colors"
                  placeholder="+56 9 1234 5678"
                  disabled={isLoading}
                />
              </div>
            </div>
          )}

          {/* Profile mode: editable fields */}
          {mode === 'profile' && (
            <>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">RUT</label>
                <div className="relative">
                  <FileText className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    value={formData.rut}
                    onChange={(e) => setFormData({ ...formData, rut: e.target.value })}
                    className="w-full bg-brand-dark border border-gray-700 rounded-lg px-4 py-2 pl-10 text-white focus:outline-none focus:border-brand-green transition-colors"
                    placeholder="12.345.678-9"
                    disabled={isLoading}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-brand-dark border border-gray-700 rounded-lg px-4 py-2 pl-10 text-white focus:outline-none focus:border-brand-green transition-colors"
                    placeholder="+56 9 1234 5678"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </>
          )}

          {/* Delete account button in profile mode */}
          {mode === 'profile' && (
            <div className="pt-4 border-t border-gray-700">
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={isLoading}
                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-800 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <AlertCircle className="w-4 h-4" />
                Delete Account
              </button>
            </div>
          )}

          {/* Action buttons */}
          <div className="mt-4 pt-4 border-t border-gray-700 space-y-3">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand-green hover:bg-brand-green/90 disabled:bg-brand-green/50 text-brand-darker font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'login' && 'Login'}
              {mode === 'register' && 'Create Account'}
              {mode === 'profile' && 'Update Profile'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full text-gray-400 hover:text-white text-sm font-medium py-2"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;
