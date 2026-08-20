import React from 'react';
import { 
  Headset, 
  Plus, 
  Layers, 
  Database, 
  RefreshCw, 
  Sparkles,
  Search,
  CheckCircle2,
  Ticket as TicketIcon,
  LogOut,
  User,
  Lock
} from 'lucide-react';
import { ActiveScreen, AuthUser } from '../types';

interface HeaderProps {
  activeScreen: ActiveScreen;
  setActiveScreen: (screen: ActiveScreen) => void;
  openTicketsCount: number;
  totalTicketsCount: number;
  isSupabaseLive: boolean;
  onOpenConfigModal: () => void;
  onRefreshData: () => void;
  isRefreshing: boolean;
  user?: AuthUser | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeScreen,
  setActiveScreen,
  openTicketsCount,
  totalTicketsCount,
  isSupabaseLive,
  onOpenConfigModal,
  onRefreshData,
  isRefreshing,
  user,
  onLogout,
}) => {
  return (
    <header id="app-header" className="w-full top-0 sticky bg-surface border-b border-outline-variant z-40 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-xs">
              <Headset className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-semibold text-primary text-lg tracking-tight">
                  Support Desk
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-secondary-container text-on-secondary-container">
                  Agent Portal
                </span>
              </div>
            </div>
          </div>

          {/* Center Navigation Switcher */}
          <nav id="nav-tabs" className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-full border border-outline-variant">
            <button
              id="tab-resolve-tickets"
              onClick={() => setActiveScreen('resolve')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 ${
                activeScreen === 'resolve'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Queue</span>
              {openTicketsCount > 0 ? (
                <span className={`inline-flex items-center justify-center px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  activeScreen === 'resolve' ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-primary text-on-primary'
                }`}>
                  {openTicketsCount}
                </span>
              ) : (
                <span className="inline-flex items-center justify-center px-1.5 py-0.2 rounded-full text-[10px] font-medium opacity-80">
                  {totalTicketsCount}
                </span>
              )}
            </button>

            <button
              id="tab-submit-ticket"
              onClick={() => setActiveScreen('submit')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 ${
                activeScreen === 'submit'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Ticket</span>
            </button>
          </nav>

          {/* Right Tools: Database status & Agent Avatar */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              id="btn-refresh-data"
              onClick={onRefreshData}
              disabled={isRefreshing}
              title="Sync & refresh tickets"
              className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-low rounded-full transition-colors active:scale-95"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-primary' : ''}`} />
            </button>

            <button
              id="btn-supabase-status"
              onClick={onOpenConfigModal}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                isSupabaseLive
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:bg-surface-container-high'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-primary" />
              <span className="hidden md:inline font-medium">
                {isSupabaseLive ? 'Supabase Live' : 'Supabase (Config)'}
              </span>
              <span
                className={`w-2 h-2 rounded-full ${
                  isSupabaseLive ? 'bg-emerald-500 animate-pulse' : 'bg-primary'
                }`}
              />
            </button>

            {/* Support Agent Avatar / Auth Pill */}
            {user ? (
              <div className="flex items-center gap-1.5 bg-surface-container-low pl-2 pr-1 py-1 rounded-full border border-outline-variant">
                <span className="hidden lg:inline text-xs font-semibold text-on-surface max-w-[120px] truncate" title={user.email}>
                  {user.email?.split('@')[0] || 'Agent'}
                </span>
                <div 
                  className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-[10px] shrink-0"
                  title={`Logged in as ${user.email || 'Agent'}`}
                >
                  {(user.email?.[0] || 'A').toUpperCase()}
                </div>
                {onLogout && (
                  <button
                    id="btn-header-logout"
                    onClick={onLogout}
                    title="Log out"
                    className="p-1 hover:bg-error-container hover:text-on-error-container text-on-surface-variant rounded-full transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <button
                id="btn-header-login"
                onClick={() => setActiveScreen('resolve')}
                className="flex items-center gap-1 px-2.5 py-1 bg-surface-container-low hover:bg-surface-container-high rounded-full border border-outline-variant text-xs text-on-surface font-medium transition-colors cursor-pointer"
                title="Agent login required for Queue"
              >
                <Lock className="w-3 h-3 text-on-surface-variant" />
                <span className="hidden sm:inline">Agent Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

