import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Database, 
  Check, 
  Copy, 
  Terminal, 
  AlertCircle, 
  CheckCircle2, 
  Save, 
  ExternalLink,
  Info,
  RefreshCw,
  Server,
  KeyRound,
  ShieldCheck
} from 'lucide-react';
import { 
  getStoredSupabaseConfig, 
  saveSupabaseConfig, 
  SUPABASE_SQL_SCHEMA, 
  isSupabaseConnected,
  testSupabaseConnection 
} from '../lib/supabase';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved,
}) => {
  if (!isOpen) return null;

  const currentConfig = getStoredSupabaseConfig();
  const [url, setUrl] = useState(currentConfig.url);
  const [anonKey, setAnonKey] = useState(currentConfig.anonKey);
  const [copiedSql, setCopiedSql] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Diagnostics test state
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    error?: string;
    details?: {
      canConnect: boolean;
      hasTicketsTable: boolean;
      canInsertTickets: boolean;
      hasRepliesTable: boolean;
    };
  } | null>(null);

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  const handleTestConnection = async () => {
    if (!url.trim() || !anonKey.trim()) {
      setTestResult({
        success: false,
        message: 'Please enter both the Supabase URL and Anon Key before testing.',
        error: 'Missing URL or Anon Key',
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await testSupabaseConnection({
        url: url.trim(),
        anonKey: anonKey.trim(),
      });
      setTestResult(res);
    } catch (err: any) {
      setTestResult({
        success: false,
        message: 'Test failed: ' + (err?.message || 'Network error'),
        error: err?.message,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupabaseConfig({
      url: url.trim(),
      anonKey: anonKey.trim(),
    });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onConfigSaved();
      onClose();
    }, 800);
  };

  const isConnected = isSupabaseConnected();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        id="supabase-config-modal"
        className="bg-surface w-full max-w-2xl rounded-2xl shadow-xl border border-outline-variant overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-outline-variant bg-surface flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-secondary-container text-on-secondary-container">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-on-surface text-base">
                Supabase (Postgres) Database Setup
              </h2>
              <p className="text-xs text-on-surface-variant">
                Live persistence for <code className="text-primary font-mono">tickets</code> & <code className="text-primary font-mono">replies</code>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-on-surface-variant hover:text-on-surface rounded-full hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-xs sm:text-sm">
          {/* Status Alert */}
          <div
            className={`p-4 rounded-xl border flex items-start gap-3 ${
              isConnected
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                : 'bg-secondary-container text-on-secondary-container border-outline-variant'
            }`}
          >
            {isConnected ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <p className="font-semibold">
                {isConnected
                  ? 'Connected to Live Supabase Postgres'
                  : 'Operating with Local Persistence + Supabase Ready'}
              </p>
              <p className="text-xs opacity-90 leading-relaxed">
                {isConnected
                  ? 'Ticket submissions, status updates, and replies sync directly to your Supabase project tables.'
                  : 'Enter your Supabase Project URL and Anon key below, then click "Test Connection" to verify the tickets table & RLS policies.'}
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-on-surface">
                  Supabase Project URL
                </label>
                <span className="text-[11px] text-on-surface-variant">Project Settings &gt; API</span>
              </div>
              <input
                type="text"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setTestResult(null);
                }}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-lowest focus:border-primary focus:ring-1 focus:ring-primary outline-none text-xs text-on-surface placeholder:text-outline"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-on-surface">
                  Supabase Public Anon Key
                </label>
                <span className="text-[11px] text-on-surface-variant">anon / public key</span>
              </div>
              <input
                type="password"
                value={anonKey}
                onChange={(e) => {
                  setAnonKey(e.target.value);
                  setTestResult(null);
                }}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant bg-surface-container-lowest focus:border-primary focus:ring-1 focus:ring-primary outline-none text-xs text-on-surface placeholder:text-outline font-mono"
              />
            </div>

            {/* Test Connection Button & Result */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  id="btn-test-supabase"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold border border-outline-variant transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin text-primary' : 'text-on-surface-variant'}`} />
                  <span>{isTesting ? 'Testing Connection...' : 'Test Connection & Tables'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setUrl('');
                    setAnonKey('');
                    setTestResult(null);
                  }}
                  className="text-xs text-on-surface-variant hover:text-error underline cursor-pointer ml-auto"
                >
                  Clear credentials
                </button>
              </div>

              {testResult && (
                <div
                  className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                    testResult.success
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                      : 'bg-error-container text-on-error-container border-outline-variant'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {testResult.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-error shrink-0" />
                    )}
                    <span>{testResult.success ? 'Supabase Ready' : 'Configuration Notice'}</span>
                  </div>
                  <p className="leading-relaxed opacity-90">{testResult.message}</p>
                  {testResult.error && (
                    <div className="p-2 bg-surface rounded-lg border border-outline-variant/60 font-mono text-[11px] text-on-surface mt-1">
                      {testResult.error}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-outline-variant/60">
              <button
                type="submit"
                id="btn-save-supabase"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-semibold text-xs transition-colors cursor-pointer"
              >
                {saveSuccess ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save &amp; Connect</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* SQL Migration Script */}
          <div className="space-y-2 pt-3 border-t border-outline-variant">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-primary" />
                <span>Supabase SQL Migration (Schema &amp; RLS)</span>
              </span>
              <button
                type="button"
                id="btn-copy-sql"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1 text-xs text-primary bg-secondary-container hover:bg-secondary-container/80 px-2.5 py-1 rounded-lg border border-outline-variant transition-colors cursor-pointer"
              >
                {copiedSql ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700 font-medium">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-primary" />
                    <span>Copy SQL Script</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-on-surface-variant">
              Run this in your Supabase Project Dashboard &gt; <strong>SQL Editor</strong> &gt; <strong>New Query</strong>:
            </p>
            <pre className="bg-[#1e293b] text-slate-200 p-3.5 rounded-xl font-mono text-[11px] overflow-x-auto max-h-48 leading-relaxed">
              {SUPABASE_SQL_SCHEMA}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-surface-container-low border-t border-outline-variant flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};


