import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Clock, 
  Send, 
  Check, 
  AlertCircle,
  Copy,
  ChevronDown,
  Save,
  Lock,
  Sparkles,
  Bot,
  User,
  HelpCircle,
  Wrench,
  MessageSquare,
  Tag,
  Activity,
  Layers
} from 'lucide-react';
import { Ticket, Reply, TicketStatus, TicketPriority } from '../types';
import { getRepliesForTicket, createReply, updateTicketStatus } from '../lib/supabase';

interface TicketDetailModalProps {
  ticket: Ticket | null;
  onClose: () => void;
  onTicketUpdated: (updatedTicket: Ticket) => void;
}

export const TicketDetailModal: React.FC<TicketDetailModalProps> = ({
  ticket,
  onClose,
  onTicketUpdated,
}) => {
  if (!ticket) return null;

  const [replies, setReplies] = useState<Reply[]>([]);
  const [newReplyBody, setNewReplyBody] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<TicketStatus>(ticket.status);
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isLoadingReplies, setIsLoadingReplies] = useState(true);
  const [copiedId, setCopiedId] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setCurrentStatus(ticket.status);
    loadReplies();
  }, [ticket.id]);

  const loadReplies = async () => {
    setIsLoadingReplies(true);
    try {
      const res = await getRepliesForTicket(ticket.id);
      setReplies(res.data || []);
    } catch (err) {
      console.error('Error fetching replies:', err);
    } finally {
      setIsLoadingReplies(false);
    }
  };

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (newStatus === currentStatus) return;
    setIsSavingStatus(true);
    setCurrentStatus(newStatus);
    try {
      const res = await updateTicketStatus(ticket.id, newStatus);
      if (res.success) {
        const updated = { ...ticket, status: newStatus };
        onTicketUpdated(updated);
        setStatusMessage(`Status updated to "${newStatus}"`);
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      console.error('Failed to update status', err);
    } finally {
      setIsSavingStatus(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReplyBody.trim()) return;

    const formattedBody = isInternalNote 
      ? `[INTERNAL NOTE] ${newReplyBody}` 
      : newReplyBody;

    setIsSendingReply(true);
    try {
      const res = await createReply(ticket.id, formattedBody, 'agent');
      if (res.reply) {
        setReplies((prev) => [...prev, res.reply!]);
        setNewReplyBody('');
        setIsInternalNote(false);
      }
    } catch (err) {
      console.error('Failed to post reply', err);
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(ticket.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const getPriorityStyle = (p: TicketPriority) => {
    switch (p) {
      case 'Urgent':
        return 'bg-error-container text-on-error-container font-bold';
      case 'High':
        return 'bg-tertiary-container text-on-tertiary-container font-semibold';
      case 'Medium':
        return 'bg-secondary-container text-on-secondary-container font-semibold';
      case 'Low':
        return 'bg-surface-container-high text-on-surface-variant font-medium';
    }
  };

  const getCategoryBadge = (category?: string) => {
    switch (category) {
      case 'feedback':
        return {
          label: 'Feedback',
          className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        };
      case 'comment':
        return {
          label: 'Comment',
          className: 'bg-sky-50 text-sky-700 border-sky-200',
        };
      case 'other':
      default:
        return {
          label: 'Support Issue (other)',
          className: 'bg-amber-50 text-amber-800 border-amber-200',
        };
    }
  };

  const categoryBadge = getCategoryBadge(ticket.ai_category);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.18 }}
        id="ticket-detail-modal"
        className="bg-surface w-full max-w-3xl rounded-2xl shadow-xl border border-outline-variant overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Modal Top Header */}
        <div className="p-4 sm:px-6 sm:py-4 border-b border-outline-variant bg-surface flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="btn-copy-ticket-id"
                onClick={handleCopyId}
                title="Click to copy full ID"
                className="inline-flex items-center gap-1 font-mono text-xs text-primary bg-secondary-container hover:bg-secondary-container/80 px-2.5 py-0.5 rounded-full border border-outline-variant transition-colors cursor-pointer"
              >
                <span>#INC-{ticket.id.slice(0, 6).toUpperCase()}</span>
                {copiedId ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 text-primary" />
                )}
              </button>

              <span className={`text-xs px-2.5 py-0.5 rounded-full ${getPriorityStyle(ticket.priority)}`}>
                {ticket.priority}
              </span>

              <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${categoryBadge.className}`}>
                AI Triage: {ticket.ai_category || 'other'}
              </span>

              <span className="text-xs text-on-surface-variant flex items-center gap-1">
                <Clock className="w-3 h-3 text-outline" />
                {formatDate(ticket.created_at)}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-on-surface tracking-tight leading-snug">
              {ticket.subject}
            </h2>
          </div>

          <button
            id="btn-close-ticket-modal"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-full transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5 flex-1">
          {/* ServiceNow ITSM Metadata Card */}
          <div className="bg-surface-container-low rounded-xl p-3.5 border border-outline-variant space-y-3">
            <div className="flex items-center justify-between border-b border-outline-variant/60 pb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                ServiceNow ITSM Incident Attributes
              </span>
              <span className="text-[11px] text-on-surface-variant font-medium">
                ITIL v4 Compliant
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {/* Category */}
              <div className="bg-surface-container-lowest p-2.5 rounded-lg border border-outline-variant">
                <span className="text-[10px] text-on-surface-variant uppercase font-semibold block">Incident Category</span>
                <p className="font-bold text-on-surface truncate mt-0.5">{ticket.category || 'Technical Issues'}</p>
                <p className="text-[10px] text-primary font-medium truncate">ServiceNow ITIL</p>
              </div>

              {/* Priority */}
              <div className="bg-surface-container-lowest p-2.5 rounded-lg border border-outline-variant">
                <span className="text-[10px] text-on-surface-variant uppercase font-semibold block">Priority Level</span>
                <p className="font-semibold text-on-surface truncate mt-0.5 flex items-center gap-1.5">
                  <span className={`inline-block w-2 h-2 rounded-full ${
                    ticket.priority === 'Urgent' ? 'bg-error' :
                    ticket.priority === 'High' ? 'bg-tertiary' :
                    ticket.priority === 'Medium' ? 'bg-surface-tint' : 'bg-secondary-fixed-dim'
                  }`} />
                  {ticket.priority}
                </p>
                <span className="text-[10px] text-on-surface-variant">
                  Classification: {ticket.ai_category || 'other'}
                </span>
              </div>
            </div>
          </div>

          {/* Status Control Bar */}
          <div className="bg-surface-container-low rounded-xl p-3.5 border border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Current Status:
                </span>
                <span className="text-xs font-bold text-on-surface">
                  {currentStatus}
                </span>
                {isSavingStatus && (
                  <span className="text-xs text-primary animate-pulse flex items-center">
                    <Save className="w-3 h-3 mr-1" /> Saving...
                  </span>
                )}
              </div>
              <p className="text-[11px] text-on-surface-variant mt-0.5">
                Update status directly in the support database.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative inline-block w-full sm:w-auto">
                <select
                  id="detail-status-select"
                  value={currentStatus}
                  onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
                  disabled={isSavingStatus}
                  className="w-full sm:w-auto appearance-none bg-surface-container-lowest font-semibold text-xs text-on-surface pl-3 pr-8 py-1.5 rounded-lg border border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary outline-none shadow-xs cursor-pointer disabled:opacity-60"
                >
                  <option value="open">🔵 Open</option>
                  <option value="in_progress">🟣 In Progress</option>
                  <option value="resolved">🟢 Resolved</option>
                  <option value="pending_review">🟡 Pending Review</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-outline absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Status update alert toast */}
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-2.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-medium flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{statusMessage}</span>
            </motion.div>
          )}

          {/* Conversation Thread Structure */}
          <div className="flex flex-col gap-4 relative">
            {/* Customer Original Ticket Description */}
            <div className="flex gap-3 relative z-10">
              <div className="shrink-0 w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-on-surface text-xs font-bold font-mono">
                CU
              </div>
              <div className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-xl p-4 shadow-xs">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="font-semibold text-xs text-on-surface">Customer (Reporter)</span>
                  <span className="text-[11px] text-on-surface-variant">{formatDate(ticket.created_at)}</span>
                </div>
                <p className="text-on-surface text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                  {ticket.description}
                </p>
              </div>
            </div>

            {/* Existing Replies labeled as 'AI' or 'Agent' based on reply.author */}
            {isLoadingReplies ? (
              <div className="py-6 text-center text-on-surface-variant text-xs flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-outline-variant border-t-primary rounded-full animate-spin" />
                <span>Loading conversation thread...</span>
              </div>
            ) : replies.length === 0 ? (
              <div className="p-4 bg-surface-container-low rounded-xl border border-dashed border-outline-variant text-center sm:ml-12">
                <p className="text-xs font-medium text-on-surface">No replies yet</p>
                <p className="text-[11px] text-on-surface-variant">
                  Add a public reply or internal team resolution note below.
                </p>
              </div>
            ) : (
              replies.map((reply, idx) => {
                const isNote = reply.body.startsWith('[INTERNAL NOTE]');
                const cleanBody = isNote ? reply.body.replace('[INTERNAL NOTE]', '').trim() : reply.body;
                const isAI = reply.author === 'ai';

                if (isNote) {
                  return (
                    <div key={reply.id || idx} className="flex gap-3 relative z-10 sm:ml-12">
                      <div className="flex-1 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4 shadow-xs">
                        <div className="flex items-center gap-2 mb-2 text-[#92400E]">
                          <Lock className="w-3.5 h-3.5" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">Internal Agent Note</span>
                          <span className="text-[11px] ml-auto opacity-75">{formatDate(reply.created_at)}</span>
                        </div>
                        <p className="text-[#92400E] text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                          {cleanBody}
                        </p>
                      </div>
                    </div>
                  );
                }

                // AI Reply Card
                if (isAI) {
                  return (
                    <div key={reply.id || idx} className="flex gap-3 relative z-10 sm:ml-6">
                      <div className="shrink-0 w-9 h-9 rounded-full bg-gradient-to-tr from-sky-500 to-indigo-600 text-white flex items-center justify-center text-xs shadow-xs">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="flex-1 bg-sky-50/80 border border-sky-200 rounded-xl p-4 shadow-xs">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-sky-900">AI Assistant</span>
                            <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-sky-200 text-sky-800">
                              AI
                            </span>
                          </div>
                          <span className="text-[11px] text-sky-700 font-medium">
                            {formatDate(reply.created_at)}
                          </span>
                        </div>
                        <p className="text-slate-800 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                          {cleanBody}
                        </p>
                      </div>
                    </div>
                  );
                }

                // Human Support Agent Reply Card
                return (
                  <div key={reply.id || idx} className="flex gap-3 relative z-10 flex-row-reverse sm:flex-row">
                    <div className="shrink-0 w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center text-xs font-bold font-mono shadow-xs">
                      AG
                    </div>
                    <div className="flex-1 bg-secondary-container border border-outline-variant rounded-xl p-4 shadow-xs">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-xs text-on-surface">Support Agent</span>
                          <span className="px-2 py-0.2 rounded-full text-[10px] font-semibold bg-surface text-primary border border-outline-variant">
                            Agent
                          </span>
                        </div>
                        <span className="text-[11px] text-on-surface-variant">{formatDate(reply.created_at)}</span>
                      </div>
                      <p className="text-on-surface text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                        {cleanBody}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Reply Sticky Composer */}
        <div className="bg-surface border-t border-outline-variant p-3 sm:p-4 shrink-0">
          <form onSubmit={handleSendReply} className="space-y-2">
            <div className="flex items-center justify-between px-1 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsInternalNote(false)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    !isInternalNote
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  Agent Reply
                </button>
                <button
                  type="button"
                  onClick={() => setIsInternalNote(true)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                    isInternalNote
                      ? 'bg-[#FEF3C7] text-[#92400E]'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  <Lock className="w-3 h-3" />
                  <span>Internal Note</span>
                </button>
              </div>

              <span className="text-[11px] text-on-surface-variant hidden sm:inline">
                Replies are logged to the ticket activity thread
              </span>
            </div>

            <div className="flex gap-2 items-end bg-surface-container-lowest rounded-xl border border-outline-variant focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 p-2 transition-all">
              <textarea
                id="reply-body-input"
                rows={2}
                value={newReplyBody}
                onChange={(e) => setNewReplyBody(e.target.value)}
                placeholder={isInternalNote ? "Write an internal team note..." : "Type an agent reply to the customer..."}
                className="flex-1 bg-transparent border-none focus:ring-0 resize-none text-xs sm:text-sm text-on-surface placeholder:text-outline py-1 px-2 outline-none"
              />

              <button
                type="submit"
                id="btn-send-ticket-reply"
                disabled={isSendingReply || !newReplyBody.trim()}
                className="p-2 bg-primary text-on-primary hover:bg-on-primary-fixed-variant rounded-lg transition-colors flex items-center justify-center text-xs font-semibold px-4 gap-1.5 h-9 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSendingReply ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Send Reply</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
