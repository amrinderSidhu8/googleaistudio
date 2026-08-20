import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Plus, 
  Layers,
  Sparkles,
  Bot,
  HelpCircle,
  Wrench,
  Check,
  Laptop,
  Wifi,
  AppWindow,
  Receipt,
  ChevronDown,
  Sliders,
  Database
} from 'lucide-react';
import { 
  TicketPriority, 
  Ticket, 
  Reply, 
  AITriageResult, 
  ITSMCategory
} from '../types';
import { 
  SERVICENOW_CATEGORIES, 
  PRIORITY_OPTIONS
} from '../lib/categories';

interface SubmitTicketScreenProps {
  onSubmitTicketWithTriage: (
    subject: string,
    description: string,
    priority: TicketPriority,
    options?: {
      category?: string;
    },
    onProgressUpdate?: (step: 'saving' | 'triaging' | 'applying') => void
  ) => Promise<{ 
    ticket: Ticket; 
    triageResult: AITriageResult; 
    aiReply: Reply | null;
    isStoredInSupabase?: boolean;
    supabaseError?: string | null;
  } | null>;
  onViewAllTickets: () => void;
  onOpenConfigModal?: () => void;
}

const TEMPLATES = [
  {
    label: '🔥 Outage / Bug',
    category: 'Technical Issues' as ITSMCategory,
    subject: 'Production API returning 504 Gateway Timeout during checkout',
    description: 'The checkout endpoint /api/v1/checkout is timing out intermittently. Multiple customers report inability to complete orders.',
    priority: 'Urgent' as TicketPriority,
  },
  {
    label: '🌐 VPN Dropout',
    category: 'Network & Connectivity' as ITSMCategory,
    subject: 'Office VPN tunnel drops session when transferring large files',
    description: 'Remote engineers on Wireguard/OpenVPN subnet report frequent session terminations during asset syncs.',
    priority: 'High' as TicketPriority,
  },
  {
    label: '💳 Billing Query',
    category: 'Billing & Invoicing' as ITSMCategory,
    subject: 'Need VAT invoice breakdown for last month subscription',
    description: 'Could you please issue a PDF copy of our team tax invoice with our company VAT ID listed on it?',
    priority: 'Medium' as TicketPriority,
  },
  {
    label: '💡 Feature Suggestion',
    category: 'General Inquiry & Feedback' as ITSMCategory,
    subject: 'Feature Request: Add Slack notifications for high priority alerts',
    description: 'It would be super helpful if our team could receive real-time webhook notifications in Slack when urgent tickets are raised!',
    priority: 'Low' as TicketPriority,
  },
];

export const SubmitTicketScreen: React.FC<SubmitTicketScreenProps> = ({
  onSubmitTicketWithTriage,
  onViewAllTickets,
  onOpenConfigModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ITSMCategory>('Technical Issues');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('Medium');
  
  const [initialSelectedPriority, setInitialSelectedPriority] = useState<TicketPriority>('Medium');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [triageStep, setTriageStep] = useState<'saving' | 'triaging' | 'applying' | null>(null);
  
  const [submissionResult, setSubmissionResult] = useState<{
    ticket: Ticket;
    triageResult: AITriageResult;
    aiReply: Reply | null;
    isStoredInSupabase?: boolean;
    supabaseError?: string | null;
  } | null>(null);

  const [formError, setFormError] = useState<string | null>(null);

  const handleCategoryChange = (newCat: ITSMCategory) => {
    setSelectedCategory(newCat);
  };

  const handleApplyTemplate = (tmpl: typeof TEMPLATES[0]) => {
    setSelectedCategory(tmpl.category);
    setSubject(tmpl.subject);
    setDescription(tmpl.description);
    setPriority(tmpl.priority);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!subject.trim()) {
      setFormError('Please enter a subject for your ticket.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please provide a description of the issue or inquiry.');
      return;
    }

    setIsSubmitting(true);
    setInitialSelectedPriority(priority);

    try {
      const res = await onSubmitTicketWithTriage(
        subject,
        description,
        priority,
        {
          category: selectedCategory,
        },
        (step) => setTriageStep(step)
      );

      if (res && res.ticket) {
        setSubmissionResult(res);
        setSubject('');
        setDescription('');
      } else {
        setFormError('Could not complete ticket submission. Please try again.');
      }
    } catch (err: any) {
      setFormError(err?.message || 'An unexpected error occurred during submission.');
    } finally {
      setIsSubmitting(false);
      setTriageStep(null);
    }
  };

  const handleResetForm = () => {
    setSubmissionResult(null);
    setFormError(null);
  };

  const getCategoryIcon = (id: ITSMCategory) => {
    switch (id) {
      case 'Technical Issues':
        return Wrench;
      case 'Hardware & Devices':
        return Laptop;
      case 'Network & Connectivity':
        return Wifi;
      case 'Software & Applications':
        return AppWindow;
      case 'Billing & Invoicing':
        return Receipt;
      case 'General Inquiry & Feedback':
      default:
        return HelpCircle;
    }
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <AnimatePresence mode="wait">
        {submissionResult ? (
          /* Confirmation Message Screen with Triage Breakdown */
          <motion.div
            key="confirmation-state"
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -10 }}
            transition={{ duration: 0.2 }}
            id="ticket-submit-confirmation"
            className="bg-surface-container-lowest rounded-2xl p-6 sm:p-9 border border-outline-variant shadow-[0px_4px_20px_rgba(15,23,42,0.06)] space-y-6"
          >
            {/* Top Confirmation Header */}
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-secondary-container text-primary rounded-full flex items-center justify-center mx-auto border border-outline-variant shadow-xs">
                <CheckCircle2 className="w-8 h-8 text-primary" />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <Check className="w-3.5 h-3.5" />
                  ServiceNow Incident Logged &amp; Triaged
                </span>

                {submissionResult.isStoredInSupabase ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300">
                    <Database className="w-3 h-3 text-emerald-700" />
                    Synced to Supabase
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200" title="Saved locally. Connect Supabase from the header database icon to sync to Postgres.">
                    <Database className="w-3 h-3 text-slate-500" />
                    Stored in Local DB
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-2xl font-bold text-on-surface tracking-tight">
                  {submissionResult.ticket.status === 'resolved'
                    ? 'Automated AI Resolution Complete'
                    : 'Ticket Routed to Resolver Queue'}
                </h2>
                <p className="text-on-surface-variant text-sm max-w-md mx-auto">
                  {submissionResult.ticket.status === 'resolved'
                    ? 'Our AI triage assistant analyzed the ticket content and provided an immediate resolution.'
                    : 'Ticket saved and routed to the resolver queue for investigation.'}
                </p>
              </div>

              {!submissionResult.isStoredInSupabase && (
                <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3.5 text-left max-w-xl mx-auto text-xs space-y-2 text-amber-900 dark:text-amber-200">
                  <div className="flex items-center gap-2 font-bold">
                    <Database className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                    <span>Supabase Postgres Notice</span>
                  </div>
                  <p className="opacity-90">
                    This ticket was saved to your browser&apos;s local storage. To record tickets in your remote Supabase Postgres database, ensure you have created the <code className="bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded font-mono">public.tickets</code> table and RLS policies using the SQL migration script.
                  </p>
                  {submissionResult.supabaseError && (
                    <div className="bg-white/80 dark:bg-black/30 p-2 rounded font-mono text-[11px] text-amber-950 dark:text-amber-100 border border-amber-200/60">
                      Error: {submissionResult.supabaseError}
                    </div>
                  )}
                  {onOpenConfigModal && (
                    <button
                      type="button"
                      onClick={onOpenConfigModal}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer mt-1"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>Open Supabase Setup &amp; Copy SQL</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* AI Triage & ITSM Breakdown Card */}
            <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant space-y-4">
              <div className="flex items-center justify-between border-b border-outline-variant/60 pb-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Incident Summary &amp; Routing
                  </span>
                </div>
                <span className="font-mono text-xs font-semibold text-on-surface-variant">
                  #INC-{submissionResult.ticket.id.slice(0, 6).toUpperCase()}
                </span>
              </div>

              {/* ITSM Category & Routing Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {/* ITSM Category */}
                <div className="bg-surface-container-lowest p-3 rounded-lg border border-outline-variant space-y-1">
                  <span className="text-[11px] text-on-surface-variant font-medium">
                    ITSM Category:
                  </span>
                  <p className="font-bold text-on-surface truncate">
                    {submissionResult.ticket.category || 'General'}
                  </p>
                  <p className="text-[10px] text-primary font-medium truncate">
                    ServiceNow ITIL
                  </p>
                </div>

                {/* Priority */}
                <div className="bg-surface-container-lowest p-3 rounded-lg border border-outline-variant space-y-1">
                  <span className="text-[11px] text-on-surface-variant font-medium">
                    Priority:
                  </span>
                  <div className="flex items-center gap-1.5 font-semibold text-on-surface">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary text-on-primary">
                      {submissionResult.ticket.priority}
                    </span>
                    {submissionResult.ticket.priority !== initialSelectedPriority && (
                      <span className="text-[10px] text-primary" title={`AI updated priority from ${initialSelectedPriority}`}>
                        (AI adjusted)
                      </span>
                    )}
                  </div>
                </div>

                {/* Final Status */}
                <div className="bg-surface-container-lowest p-3 rounded-lg border border-outline-variant space-y-1">
                  <span className="text-[11px] text-on-surface-variant font-medium">
                    Current Status:
                  </span>
                  <div className="flex items-center gap-1.5 font-semibold">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        submissionResult.ticket.status === 'resolved'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-sky-50 text-sky-800 border border-sky-200'
                      }`}
                    >
                      {submissionResult.ticket.status === 'resolved' ? 'Resolved (Auto AI)' : 'Open in Queue'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Subject & Description Recap */}
              <div className="bg-surface-container-lowest p-3.5 rounded-lg border border-outline-variant space-y-1">
                <p className="font-semibold text-sm text-on-surface">
                  {submissionResult.ticket.subject}
                </p>
                <p className="text-xs text-on-surface-variant line-clamp-2 leading-relaxed">
                  {submissionResult.ticket.description}
                </p>
              </div>

              {/* Generated AI Reply Box (For Feedback / Comment categories) */}
              {submissionResult.aiReply && (
                <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-900">
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                    <span>Automated AI Response ({submissionResult.triageResult.ai_category}):</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 italic bg-white/80 p-3 rounded-lg border border-sky-100 leading-relaxed">
                    "{submissionResult.aiReply.body}"
                  </p>
                  <p className="text-[11px] text-sky-700">
                    This response was generated and logged to the ticket thread with author label 'AI'.
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                id="btn-view-all-tickets-link"
                onClick={onViewAllTickets}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-semibold text-sm shadow-xs transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                <span>View all tickets</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </button>

              <button
                id="btn-submit-another-ticket"
                onClick={handleResetForm}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-surface-container-lowest hover:bg-surface-container-low text-on-surface border border-outline-variant font-medium text-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 text-on-surface-variant" />
                <span>Raise another ticket</span>
              </button>
            </div>
          </motion.div>
        ) : (
          /* Form View */
          <motion.div
            key="form-state"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Header Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
                    Raise Incident / Ticket
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-secondary-container text-on-secondary-container">
                    <Sparkles className="w-3 h-3 text-primary" />
                    ServiceNow ITSM
                  </span>
                </div>
                <p className="text-on-surface-variant text-sm mt-1">
                  Select an incident category to submit your request with Gemini AI triage and priority evaluation.
                </p>
              </div>

              {/* Quick Template Quick Fill buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider mr-1">
                  Quick Fill:
                </span>
                {TEMPLATES.map((t, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyTemplate(t)}
                    title={`Fill sample: ${t.subject}`}
                    className="text-xs px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline-variant text-on-surface transition-colors cursor-pointer"
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Error banner */}
            {formError && (
              <div
                id="form-error-alert"
                className="flex items-center gap-2.5 p-4 rounded-xl bg-error-container border border-error text-on-error-container text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0 text-error" />
                <span>{formError}</span>
              </div>
            )}

            {/* Main Form Card */}
            <form
              id="ticket-submission-form"
              onSubmit={handleSubmit}
              className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 sm:p-8 shadow-[0px_4px_16px_rgba(15,23,42,0.04)] space-y-6"
            >
              {/* 1. ServiceNow Category Selector Cards */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    1. Incident Category <span className="text-error">*</span>
                  </label>
                  <span className="text-[11px] text-on-surface-variant">
                    ServiceNow ITIL Categorization
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {SERVICENOW_CATEGORIES.map((cat) => {
                    const isSelected = selectedCategory === cat.id;
                    const IconComp = getCategoryIcon(cat.id);
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        id={`category-btn-${cat.id.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                        onClick={() => handleCategoryChange(cat.id)}
                        disabled={isSubmitting}
                        className={`p-3 rounded-xl text-left border transition-all relative flex flex-col justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? 'border-primary bg-secondary-container/40 ring-1 ring-primary shadow-xs'
                            : 'border-outline-variant hover:border-outline bg-surface-container-low hover:bg-surface-container'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className={`p-1.5 rounded-lg ${
                              isSelected ? 'bg-primary text-on-primary' : 'bg-surface text-primary'
                            }`}
                          >
                            <IconComp className="w-4 h-4" />
                          </div>
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-primary" />
                          )}
                        </div>

                        <div>
                          <p className="text-xs font-bold text-on-surface leading-tight">
                            {cat.label}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Priority Dropdown Selection */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="ticket-priority-select"
                    className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5"
                  >
                    <Sliders className="w-3.5 h-3.5 text-primary" />
                    <span>2. Priority</span> <span className="text-error">*</span>
                  </label>
                  <span className="text-[11px] text-on-surface-variant">
                    Selected: <strong className="text-on-surface font-bold">{priority}</strong>
                  </span>
                </div>

                <div className="relative">
                  <select
                    id="ticket-priority-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    disabled={isSubmitting}
                    className="w-full appearance-none bg-surface-container-low px-3.5 py-2.5 pr-8 rounded-lg border border-outline-variant text-xs sm:text-sm text-on-surface font-medium focus:border-primary focus:ring-1 focus:ring-primary outline-none cursor-pointer"
                  >
                    {PRIORITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-outline absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* 3. Subject field */}
              <div className="space-y-1.5">
                <label
                  htmlFor="ticket-subject-input"
                  className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                >
                  3. Subject / Short Description <span className="text-error">*</span>
                </label>
                <div className="halo-focus rounded-lg border border-outline-variant bg-surface-container-low transition-all">
                  <input
                    type="text"
                    id="ticket-subject-input"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="E.g., Production API returning 504 Gateway Timeout during checkout..."
                    required
                    maxLength={150}
                    disabled={isSubmitting}
                    className="w-full px-3.5 py-2.5 bg-transparent border-none focus:ring-0 text-sm text-on-surface placeholder:text-outline outline-none"
                  />
                </div>
              </div>

              {/* 4. Description textarea */}
              <div className="space-y-1.5">
                <label
                  htmlFor="ticket-description-input"
                  className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                >
                  4. Detailed Description &amp; Reproduction Steps <span className="text-error">*</span>
                </label>
                <div className="halo-focus rounded-lg border border-outline-variant bg-surface-container-low transition-all">
                  <textarea
                    id="ticket-description-input"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide full details. Include error codes, timestamps, affected user accounts, steps to reproduce, or feedback details..."
                    rows={4}
                    required
                    disabled={isSubmitting}
                    className="w-full px-3.5 py-3 bg-transparent border-none focus:ring-0 text-sm text-on-surface placeholder:text-outline outline-none resize-y"
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-on-surface-variant px-1">
                  <span>Gemini AI verifies priority and triggers automated resolution for comments/feedback.</span>
                  <span>{description.length} characters</span>
                </div>
              </div>

              {/* Live Triage Progress Indicator if submitting */}
              {isSubmitting && (
                <div className="p-3.5 bg-secondary-container/30 border border-secondary-container rounded-xl text-xs space-y-2 animate-pulse">
                  <div className="flex items-center gap-2 font-semibold text-primary">
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>
                      {triageStep === 'saving'
                        ? '1/3 Logging incident in database with ServiceNow categories...'
                        : triageStep === 'triaging'
                        ? '2/3 Calling Gemini AI for priority validation & automated triage...'
                        : '3/3 Applying results & routing to resolver queue...'}
                    </span>
                  </div>
                </div>
              )}

              {/* Form Action Divider & Submit Button */}
              <div className="pt-3 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-on-surface-variant text-center sm:text-left space-y-0.5">
                  <p>
                    Category: <strong className="text-on-surface">{selectedCategory}</strong> &bull; Priority: <strong className="text-on-surface">{priority}</strong>
                  </p>
                  <p className="text-[11px]">
                    Saved as <code className="font-mono text-primary bg-surface-container px-1 py-0.5 rounded">pending_review</code>, then evaluated by AI.
                  </p>
                </div>

                <button
                  type="submit"
                  id="btn-submit-ticket-form"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-2.5 rounded-full bg-primary hover:bg-on-primary-fixed-variant text-on-primary font-semibold text-sm shadow-[0px_4px_12px_rgba(0,0,0,0.08)] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      <span>Triaging with AI...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit &amp; Triage Incident</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

