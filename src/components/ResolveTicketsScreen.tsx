import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Clock, 
  MessageSquare, 
  AlertCircle, 
  ChevronRight, 
  CheckCircle2, 
  Layers, 
  Sparkles, 
  Plus, 
  Timer, 
  Hourglass, 
  Bot, 
  HelpCircle, 
  Wrench, 
  Inbox, 
  Filter, 
  Tag,
  LogOut,
  UserCheck
} from 'lucide-react';
import { Ticket, TicketStatus, TicketPriority, ITSMCategory, AuthUser } from '../types';
import { SERVICENOW_CATEGORIES } from '../lib/categories';

interface ResolveTicketsScreenProps {
  tickets: Ticket[];
  onSelectTicket: (ticket: Ticket) => void;
  onNavigateToSubmit: () => void;
  isLoading: boolean;
  user?: AuthUser | null;
  onLogout?: () => void;
}

export const ResolveTicketsScreen: React.FC<ResolveTicketsScreenProps> = ({
  tickets,
  onSelectTicket,
  onNavigateToSubmit,
  isLoading,
  user,
  onLogout,
}) => {
  // Screen 2 requirement: Only show tickets where ai_category = 'other' AND status = 'open'
  const [viewScope, setViewScope] = useState<'queue_only' | 'all'>('queue_only');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TicketPriority>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ITSMCategory | string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'priority'>('newest');

  // Strict Actionable Queue: ai_category = 'other' AND status = 'open'
  const isQueueTicket = (t: Ticket) => {
    const isOther = t.ai_category === 'other';
    const isOpen = t.status === 'open' || t.status === 'Open';
    return isOther && isOpen;
  };

  // Metrics
  const metrics = useMemo(() => {
    const queueTickets = tickets.filter(isQueueTicket);
    const autoResolved = tickets.filter(
      (t) => (t.ai_category === 'feedback' || t.ai_category === 'comment') || t.status === 'resolved' || t.status === 'Resolved'
    );
    const feedbackCount = tickets.filter((t) => t.ai_category === 'feedback').length;
    const commentCount = tickets.filter((t) => t.ai_category === 'comment').length;
    const techCount = tickets.filter((t) => t.category === 'Technical Issues').length;

    return {
      queueCount: queueTickets.length,
      autoResolvedCount: autoResolved.length,
      feedbackCount,
      commentCount,
      techCount,
      totalCount: tickets.length,
    };
  }, [tickets]);

  // Filtered & sorted tickets based on viewScope
  const filteredTickets = useMemo(() => {
    return tickets
      .filter((ticket) => {
        // Enforce Screen 2 default: ai_category = 'other' AND status = 'open'
        if (viewScope === 'queue_only') {
          if (!isQueueTicket(ticket)) return false;
        }

        const matchesPriority = priorityFilter === 'All' || ticket.priority === priorityFilter;
        const matchesCategory = categoryFilter === 'All' || ticket.category === categoryFilter;
        const matchesSearch =
          !searchQuery.trim() ||
          ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (ticket.category && ticket.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (ticket.subcategory && ticket.subcategory.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (ticket.assignment_group && ticket.assignment_group.toLowerCase().includes(searchQuery.toLowerCase())) ||
          ticket.id.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesPriority && matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        if (sortBy === 'oldest') {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
        if (sortBy === 'priority') {
          const rank: Record<TicketPriority, number> = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
          return rank[b.priority] - rank[a.priority];
        }
        return 0;
      });
  }, [tickets, viewScope, priorityFilter, categoryFilter, searchQuery, sortBy]);

  const getPriorityStyle = (priority: TicketPriority) => {
    switch (priority) {
      case 'Urgent':
        return {
          stripClass: 'bg-error',
          badgeClass: 'bg-error-container text-on-error-container font-bold',
          label: 'Urgent',
        };
      case 'High':
        return {
          stripClass: 'bg-tertiary',
          badgeClass: 'bg-tertiary-container text-on-tertiary-container font-semibold',
          label: 'High',
        };
      case 'Medium':
        return {
          stripClass: 'bg-surface-tint',
          badgeClass: 'bg-secondary-container text-on-secondary-container font-semibold',
          label: 'Medium',
        };
      case 'Low':
        return {
          stripClass: 'bg-secondary-fixed-dim',
          badgeClass: 'bg-surface-container-high text-on-surface-variant font-medium',
          label: 'Low',
        };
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

  const formatRelativeTime = (dateStr: string) => {
    try {
      const now = Date.now();
      const past = new Date(dateStr).getTime();
      const diffMinutes = Math.floor((now - past) / (1000 * 60));
      if (diffMinutes < 1) return 'Just now';
      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      const diffHours = Math.floor(diffMinutes / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="py-6 px-4 sm:px-6 lg:px-8 max-w-[1280px] mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold text-on-surface tracking-tight">
              Resolve Tickets
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-secondary-container text-on-secondary-container">
              <Wrench className="w-3 h-3 text-primary" />
              ITSM Incident Queue
            </span>
          </div>
          <p className="text-on-surface-variant text-sm mt-0.5">
            Showing actionable tickets triaged as <code className="font-semibold text-primary">ai_category = 'other'</code> and <code className="font-semibold text-primary">status = 'open'</code> categorized by ServiceNow domains.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          {/* Authenticated Agent Pill */}
          {user && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-low rounded-full border border-outline-variant text-xs text-on-surface font-medium">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="max-w-[140px] truncate text-on-surface font-semibold" title={user.email}>
                {user.email || 'Support Agent'}
              </span>
            </div>
          )}

          {/* Log Out Button */}
          {onLogout && (
            <button
              id="btn-logout"
              onClick={onLogout}
              title="Log out of agent session"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high hover:bg-error-container hover:text-on-error-container text-on-surface-variant text-xs font-semibold border border-outline-variant transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out</span>
            </button>
          )}

          <button
            id="btn-new-ticket-shortcut"
            onClick={onNavigateToSubmit}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary hover:bg-on-primary-fixed-variant text-on-primary text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Raise Incident</span>
          </button>
        </div>
      </div>

      {/* Metrics Section */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Actionable Open Queue */}
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-primary/30 flex flex-col gap-1 shadow-xs ring-1 ring-primary/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Open Queue (Other)
            </span>
            <Inbox className="w-4 h-4 text-primary" />
          </div>
          <span className="text-3xl font-bold text-on-surface tracking-tight">
            {metrics.queueCount}
          </span>
          <span className="text-xs text-primary font-medium">
            Requires agent investigation
          </span>
        </div>

        {/* Auto-Resolved by AI */}
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant flex flex-col gap-1 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              AI Auto-Resolved
            </span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-3xl font-bold text-on-surface tracking-tight">
            {metrics.autoResolvedCount}
          </span>
          <span className="text-xs text-emerald-700 font-medium">
            Feedback &amp; Comment resolved
          </span>
        </div>

        {/* Technical Issues Count */}
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant flex flex-col gap-1 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Technical Issues
            </span>
            <Wrench className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-3xl font-bold text-on-surface tracking-tight">
            {metrics.techCount}
          </span>
          <span className="text-xs text-secondary">Bugs &amp; system errors</span>
        </div>

        {/* Total Processed */}
        <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant flex flex-col gap-1 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Total Triaged
            </span>
            <CheckCircle2 className="w-4 h-4 text-secondary" />
          </div>
          <span className="text-3xl font-bold text-on-surface tracking-tight">
            {metrics.totalCount}
          </span>
          <span className="text-xs text-secondary">All historical tickets</span>
        </div>
      </section>

      {/* Filter and Search Bar Section */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Scope Filter Switcher */}
          <div className="flex items-center gap-2">
            <button
              id="filter-queue-only"
              onClick={() => setViewScope('queue_only')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                viewScope === 'queue_only'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-container-low'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Actionable Queue: other &amp; open ({metrics.queueCount})</span>
            </button>

            <button
              id="filter-view-all"
              onClick={() => setViewScope('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                viewScope === 'all'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:bg-surface-container-low'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Tickets ({metrics.totalCount})</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="ticket-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, subject, category, group..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-surface-container-lowest border border-outline-variant focus:border-primary focus:ring-2 focus:ring-primary/10 text-xs sm:text-sm text-on-surface placeholder:text-outline outline-none transition-all"
            />
          </div>
        </div>

        {/* Secondary Filter & Sort controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant pt-1 border-t border-outline-variant/60">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-on-surface">
              Showing {filteredTickets.length} {filteredTickets.length === 1 ? 'incident' : 'incidents'} in {viewScope === 'queue_only' ? 'Action Queue' : 'All Records'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* ServiceNow Category Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-outline hidden sm:inline">Category:</span>
              <select
                id="filter-category-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as any)}
                className="bg-surface-container-lowest border border-outline-variant rounded-md px-2 py-1 text-xs text-on-surface outline-none cursor-pointer max-w-[160px] truncate"
              >
                <option value="All">All Categories</option>
                {SERVICENOW_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-outline hidden sm:inline">Priority:</span>
              <select
                id="filter-priority-select"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as any)}
                className="bg-surface-container-lowest border border-outline-variant rounded-md px-2 py-1 text-xs text-on-surface outline-none cursor-pointer"
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            {/* Sort order */}
            <div className="flex items-center gap-1.5">
              <span className="text-outline hidden sm:inline">Sort:</span>
              <select
                id="sort-tickets-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-surface-container-lowest border border-outline-variant rounded-md px-2 py-1 text-xs text-on-surface outline-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority">Highest Priority</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Ticket List Grid */}
      {isLoading ? (
        <div className="py-16 text-center text-on-surface-variant text-sm flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-3 border-outline-variant border-t-primary rounded-full animate-spin" />
          <span>Fetching incidents from database...</span>
        </div>
      ) : filteredTickets.length === 0 ? (
        /* Empty State */
        <div className="bg-surface-container-lowest rounded-xl p-10 border border-outline-variant text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-secondary-container text-primary flex items-center justify-center mx-auto border border-outline-variant">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-on-surface">
              {viewScope === 'queue_only' ? 'Queue is clear! (No open incidents requiring action)' : 'No tickets match the selected filters'}
            </h3>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1 max-w-md mx-auto">
              {viewScope === 'queue_only'
                ? 'All feedback and comment tickets were automatically handled by AI, and there are currently no pending open technical issues.'
                : 'Try adjusting your search query, ServiceNow category, or priority filters.'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-2">
            {viewScope === 'queue_only' && (
              <button
                onClick={() => setViewScope('all')}
                className="px-4 py-2 rounded-full text-xs font-semibold text-primary bg-secondary-container hover:bg-secondary-container/80 transition-colors cursor-pointer"
              >
                View all triaged tickets ({metrics.totalCount})
              </button>
            )}
            <button
              onClick={onNavigateToSubmit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-on-primary bg-primary hover:bg-on-primary-fixed-variant shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Raise an incident</span>
            </button>
          </div>
        </div>
      ) : (
        /* Ticket Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
          <AnimatePresence>
            {filteredTickets.map((ticket) => {
              const priorityStyle = getPriorityStyle(ticket.priority);
              const categoryBadge = getCategoryBadge(ticket.ai_category);
              const isResolved = ticket.status === 'resolved' || ticket.status === 'Resolved';

              return (
                <motion.article
                  key={ticket.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  id={`ticket-card-${ticket.id}`}
                  onClick={() => onSelectTicket(ticket)}
                  className={`ticket-card-item bg-surface-container-lowest rounded-xl border border-outline-variant p-4 sm:p-5 flex flex-col gap-2.5 relative overflow-hidden transition-all cursor-pointer group hover:border-primary/50 hover:shadow-sm ${
                    isResolved ? 'opacity-75 hover:opacity-100' : ''
                  }`}
                >
                  {/* Left Priority Accent Strip */}
                  <div className={`absolute left-0 top-0 bottom-0 w-[4px] ${priorityStyle.stripClass}`} />

                  {/* Header Row: Priority Badge, Category Badge, Status */}
                  <div className="flex justify-between items-center pl-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-semibold ${priorityStyle.badgeClass}`}>
                        {priorityStyle.label}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${categoryBadge.className}`}>
                        AI: {ticket.ai_category || 'other'}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        isResolved
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-sky-50 text-sky-800 border border-sky-200'
                      }`}>
                        {ticket.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-on-surface-variant font-mono">
                      <span>#INC-{ticket.id.slice(0, 5).toUpperCase()}</span>
                    </div>
                  </div>

                  {/* ServiceNow Category Tag */}
                  {ticket.category && (
                    <div className="pl-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-container font-semibold text-on-surface">
                        <Tag className="w-3 h-3 text-primary" />
                        {ticket.category}
                      </span>
                    </div>
                  )}

                  {/* Ticket Subject */}
                  <h3 className="font-semibold text-[15px] leading-snug text-on-surface pl-1.5 group-hover:text-primary transition-colors line-clamp-1">
                    {ticket.subject}
                  </h3>

                  {/* Description Snippet */}
                  <p className="text-xs text-on-surface-variant line-clamp-2 pl-1.5 leading-relaxed">
                    {ticket.description}
                  </p>

                  {/* Footer Row: Timestamp, CTA */}
                  <div className="mt-auto pt-2.5 border-t border-outline-variant/60 flex items-center justify-between pl-1.5 text-xs text-on-surface-variant">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-outline" />
                      <span>{formatRelativeTime(ticket.created_at)}</span>
                    </div>

                    <div className="inline-flex items-center gap-1 text-primary font-semibold group-hover:translate-x-0.5 transition-transform">
                      <span>Investigate</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
