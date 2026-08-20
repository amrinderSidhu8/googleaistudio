import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Lock, 
  Mail, 
  KeyRound, 
  LogIn, 
  UserPlus, 
  AlertCircle, 
  ArrowLeft, 
  Headset, 
  ShieldCheck, 
  Sparkles,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';
import { AuthUser } from '../types';
import { signInWithSupabase, signUpWithSupabase, isSupabaseConnected } from '../lib/supabase';

interface LoginFormProps {
  onLoginSuccess: (user: AuthUser) => void;
  onNavigateToSubmit: () => void;
  onOpenConfigModal?: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onLoginSuccess,
  onNavigateToSubmit,
  onOpenConfigModal,
}) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const isSupabaseLive = isSupabaseConnected();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim()) {
      setErrorMessage('Please enter your email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsLoading(true);

    try {
      if (isSignUp) {
        const res = await signUpWithSupabase(email, password);
        if (res.error) {
          setErrorMessage(res.error);
        } else if (res.user) {
          if (res.message) {
            setInfoMessage(res.message);
          } else {
            onLoginSuccess(res.user);
          }
        }
      } else {
        const res = await signInWithSupabase(email, password);
        if (res.error) {
          setErrorMessage(res.error);
        } else if (res.user) {
          onLoginSuccess(res.user);
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = async () => {
    setEmail('agent@supportdesk.internal');
    setPassword('demo1234');
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await signInWithSupabase('agent@supportdesk.internal', 'demo1234');
      if (res.error) {
        // If supabase requires explicit signup first, try signup or local fallback
        const signupRes = await signUpWithSupabase('agent@supportdesk.internal', 'demo1234');
        if (signupRes.user) {
          onLoginSuccess(signupRes.user);
          return;
        }
        setErrorMessage(res.error);
      } else if (res.user) {
        onLoginSuccess(res.user);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Demo login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md"
      >
        {/* Card Container */}
        <div className="bg-surface rounded-2xl border border-outline-variant shadow-sm overflow-hidden">
          {/* Header Banner */}
          <div className="bg-surface-container-low p-6 sm:p-8 border-b border-outline-variant text-center">
            <div className="w-12 h-12 rounded-2xl bg-primary text-on-primary mx-auto flex items-center justify-center shadow-xs mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-on-surface tracking-tight">
              {isSignUp ? 'Create Agent Account' : 'Support Agent Login'}
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
              Screen 2 (Resolve Queue) requires an authenticated support agent.
            </p>
          </div>

          {/* Form Content */}
          <div className="p-6 sm:p-8 space-y-5">
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-3.5 bg-error-container text-on-error-container text-xs rounded-xl flex items-start gap-2.5 border border-error/20"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </motion.div>
            )}

            {infoMessage && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-3.5 bg-secondary-container text-on-secondary-container text-xs rounded-xl flex items-start gap-2.5 border border-secondary/20"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{infoMessage}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email field */}
              <div className="space-y-1.5">
                <label 
                  htmlFor="login-email-input" 
                  className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                >
                  Email Address <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agent@company.com"
                    autoComplete="email"
                    disabled={isLoading}
                    className="w-full bg-surface-container-low pl-10 pr-3.5 py-2.5 rounded-xl border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  />
                </div>
              </div>

              {/* Password field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label 
                    htmlFor="login-password-input" 
                    className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                  >
                    Password <span className="text-error">*</span>
                  </label>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password-input"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete={isSignUp ? 'new-password' : 'current-password'}
                    disabled={isLoading}
                    className="w-full bg-surface-container-low pl-10 pr-3.5 py-2.5 rounded-xl border border-outline-variant text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  />
                </div>
              </div>

              {/* Primary Submit Button */}
              <button
                id="btn-login-submit"
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 bg-primary text-on-primary font-semibold text-sm rounded-xl shadow-xs hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                    <span>{isSignUp ? 'Creating account...' : 'Authenticating...'}</span>
                  </span>
                ) : (
                  <>
                    {isSignUp ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                    <span>{isSignUp ? 'Sign Up with Supabase' : 'Log in'}</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Demo Shortcut */}
            <div className="pt-2 border-t border-outline-variant">
              <button
                id="btn-quick-demo-login"
                type="button"
                onClick={handleQuickDemoLogin}
                disabled={isLoading}
                className="w-full py-2 px-3 bg-surface-container-low hover:bg-surface-container hover:text-on-surface text-on-surface-variant text-xs font-semibold rounded-xl border border-outline-variant transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>1-Click Demo Agent Login</span>
              </button>
            </div>

            {/* Switch Sign in / Sign up Mode */}
            <div className="text-center pt-1">
              <button
                id="btn-toggle-auth-mode"
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setErrorMessage(null);
                  setInfoMessage(null);
                }}
                className="text-xs text-primary hover:underline font-medium cursor-pointer"
              >
                {isSignUp 
                  ? 'Already have an agent account? Log in' 
                  : 'Need a new Supabase login? Create account'}
              </button>
            </div>
          </div>

          {/* Footer Back navigation */}
          <div className="bg-surface-container-low px-6 py-3.5 border-t border-outline-variant flex items-center justify-between text-xs text-on-surface-variant">
            <button
              id="btn-back-to-submit-from-login"
              type="button"
              onClick={onNavigateToSubmit}
              className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Submit Ticket (Screen 1)</span>
            </button>

            {onOpenConfigModal && (
              <button
                id="btn-login-open-config"
                type="button"
                onClick={onOpenConfigModal}
                className="text-outline hover:text-on-surface text-[11px] underline cursor-pointer"
              >
                {isSupabaseLive ? 'Supabase Connected' : 'Supabase Config'}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
