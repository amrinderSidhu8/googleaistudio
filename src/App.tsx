/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { SubmitTicketScreen } from './components/SubmitTicketScreen';
import { ResolveTicketsScreen } from './components/ResolveTicketsScreen';
import { LoginForm } from './components/LoginForm';
import { TicketDetailModal } from './components/TicketDetailModal';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { Ticket, TicketPriority, ActiveScreen, Reply, AITriageResult, AuthUser } from './types';
import { 
  getTickets, 
  createTicket, 
  callAITriage, 
  applyAITriageToTicket, 
  isSupabaseConnected,
  getCurrentAuthUser,
  signOutSupabase,
  getSupabaseClient,
  fetchServerConfig
} from './lib/supabase';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('submit');
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isSupabaseLive, setIsSupabaseLive] = useState(false);

  // Check initial auth state & listen for Supabase auth events
  useEffect(() => {
    let isMounted = true;

    async function loadAuth() {
      try {
        await fetchServerConfig();
        setIsSupabaseLive(isSupabaseConnected());
        const user = await getCurrentAuthUser();
        if (isMounted) {
          setAuthUser(user);
        }
      } catch (err) {
        console.error('Failed to restore auth session', err);
      } finally {
        if (isMounted) {
          setIsAuthLoading(false);
        }
      }
    }

    loadAuth();

    const client = getSupabaseClient();
    let authListener: { subscription?: { unsubscribe: () => void } } | null = null;
    if (client) {
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setAuthUser({
            id: session.user.id,
            email: session.user.email,
            user_metadata: session.user.user_metadata,
          });
        } else {
          setAuthUser(null);
        }
      });
      authListener = data;
    }

    return () => {
      isMounted = false;
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, [isConfigModalOpen]);

  const handleLogout = async () => {
    try {
      await signOutSupabase();
      setAuthUser(null);
    } catch (err) {
      console.error('Logout error:', err);
      setAuthUser(null);
    }
  };

  const fetchAllTickets = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await getTickets();
      setTickets(res.data || []);
      setIsSupabaseLive(isSupabaseConnected());
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllTickets();
  }, [fetchAllTickets]);

  /**
   * Complete AI Triage Ticket Submission Flow:
   * 1. Save ticket with status = 'pending_review'
   * 2. Call Gemini AI Triage once (returns corrected_priority, ai_category, ai_reply)
   * 3. Overwrite priority with corrected_priority and store ai_category
   * 4. Branch on ai_category:
   *    - feedback: auto-reply saved with author = 'ai', status = resolved
   *    - comment: auto-reply saved with author = 'ai', status = resolved
   *    - other: no reply, status = open
   */
  const handleTriageAndSubmitTicket = async (
    subject: string,
    description: string,
    initialPriority: TicketPriority,
    options?: {
      category?: string;
      subcategory?: string;
      impact?: string;
      urgency?: string;
      assignment_group?: string;
      affected_service?: string;
    },
    onProgressUpdate?: (step: 'saving' | 'triaging' | 'applying') => void
  ): Promise<{ 
    ticket: Ticket; 
    triageResult: AITriageResult; 
    aiReply: Reply | null;
    isStoredInSupabase?: boolean;
    supabaseError?: string | null;
  } | null> => {
    try {
      // Step 1: Save ticket with status = pending_review & ServiceNow ITSM metadata
      onProgressUpdate?.('saving');
      const createRes = await createTicket(subject, description, initialPriority, options);
      if (!createRes.ticket) {
        throw new Error(createRes.error || 'Failed to initialize ticket record');
      }

      const pendingTicket = createRes.ticket;
      setTickets((prev) => [pendingTicket, ...prev]);

      // Step 2: Call Gemini API triage with ServiceNow context
      onProgressUpdate?.('triaging');
      const triageResult = await callAITriage(subject, description, {
        category: options?.category,
        subcategory: options?.subcategory,
        impact: options?.impact,
        urgency: options?.urgency,
      });

      // Step 3 & 4: Overwrite priority, store ai_category, branch reply & status
      onProgressUpdate?.('applying');
      const applyRes = await applyAITriageToTicket(pendingTicket.id, triageResult);
      const finalTicket = applyRes.ticket || {
        ...pendingTicket,
        priority: triageResult.corrected_priority,
        ai_category: triageResult.ai_category,
        status: triageResult.ai_category === 'other' ? 'open' : 'resolved',
      };

      // Update state with triaged ticket
      setTickets((prev) =>
        prev.map((t) => (t.id === finalTicket.id ? finalTicket : t))
      );

      return {
        ticket: finalTicket,
        triageResult,
        aiReply: applyRes.aiReply,
        isStoredInSupabase: createRes.isStoredInSupabase ?? applyRes.isStoredInSupabase,
        supabaseError: createRes.supabaseError,
      };
    } catch (err) {
      console.error('Error during ticket triage submission:', err);
      throw err;
    }
  };

  const handleTicketUpdated = (updatedTicket: Ticket) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === updatedTicket.id ? updatedTicket : t))
    );
    setSelectedTicket(updatedTicket);
  };

  // Actionable Open Tickets in Queue: ai_category = 'other' AND status = 'open' (or 'Open')
  const openActionableQueueCount = tickets.filter(
    (t) => t.ai_category === 'other' && (t.status === 'open' || t.status === 'Open')
  ).length;

  return (
    <div className="min-h-screen bg-surface-container-lowest text-on-surface flex flex-col font-sans selection:bg-secondary-container selection:text-on-secondary-container">
      {/* Main Top Navigation */}
      <Header
        activeScreen={activeScreen}
        setActiveScreen={setActiveScreen}
        openTicketsCount={openActionableQueueCount}
        totalTicketsCount={tickets.length}
        isSupabaseLive={isSupabaseLive}
        onOpenConfigModal={() => setIsConfigModalOpen(true)}
        onRefreshData={fetchAllTickets}
        isRefreshing={isRefreshing}
        user={authUser}
        onLogout={handleLogout}
      />

      {/* Main Screen Views */}
      <main className="flex-1">
        {activeScreen === 'submit' ? (
          <SubmitTicketScreen
            onSubmitTicketWithTriage={handleTriageAndSubmitTicket}
            onViewAllTickets={() => setActiveScreen('resolve')}
            onOpenConfigModal={() => setIsConfigModalOpen(true)}
          />
        ) : !authUser ? (
          <LoginForm
            onLoginSuccess={(user) => {
              setAuthUser(user);
            }}
            onNavigateToSubmit={() => setActiveScreen('submit')}
            onOpenConfigModal={() => setIsConfigModalOpen(true)}
          />
        ) : (
          <ResolveTicketsScreen
            tickets={tickets}
            onSelectTicket={(ticket) => setSelectedTicket(ticket)}
            onNavigateToSubmit={() => setActiveScreen('submit')}
            isLoading={isLoading}
            user={authUser}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Ticket Detail Modal View */}
      <TicketDetailModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
        onTicketUpdated={handleTicketUpdated}
      />

      {/* Supabase Configuration & SQL Schema Modal */}
      <SupabaseConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        onConfigSaved={fetchAllTickets}
      />

      {/* Subtle Footer */}
      <footer className="border-t border-outline-variant py-4 px-4 text-center text-xs text-on-surface-variant">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 justify-center">
            <span>Customer Support Desk with Gemini AI Triage</span>
          </span>
          <span className="flex items-center space-x-1">
            <span>Powered by</span>
            <button
              onClick={() => setIsConfigModalOpen(true)}
              className="text-primary hover:underline font-medium cursor-pointer"
            >
              Supabase (Postgres) &amp; Google Gemini
            </button>
          </span>
        </div>
      </footer>
    </div>
  );
}
