/// <reference types="vite/client" />
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Ticket, Reply, TicketPriority, TicketStatus, AICategory, ReplyAuthor, AITriageResult, AuthUser } from '../types';

export function generateUUID(): string {
  if (typeof crypto !== 'undefined') {
    if (typeof crypto.randomUUID === 'function') {
      try {
        return crypto.randomUUID();
      } catch {}
    }
    if (typeof crypto.getRandomValues === 'function') {
      try {
        const buf = new Uint8Array(16);
        crypto.getRandomValues(buf);
        buf[6] = (buf[6] & 0x0f) | 0x40; // Version 4
        buf[8] = (buf[8] & 0x3f) | 0x80; // Variant 10
        const hex = Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      } catch {}
    }
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const INITIAL_TICKETS: Ticket[] = [
  {
    id: 'f81d4fae-7dec-11d0-a765-00a0c91e6bf6',
    subject: 'Cannot access billing invoice for last month',
    description: 'When I navigate to Account Settings > Invoices, the PDF link throws a 404 error. Please assist with generating the receipt for July 2026.',
    priority: 'Medium',
    status: 'open',
    ai_category: 'other',
    category: 'Billing & Invoicing',
    subcategory: 'Monthly Tax Invoice / Receipt Request',
    impact: '3 - Low (Individual User)',
    urgency: '2 - Moderate (Standard)',
    assignment_group: 'Finance & Billing Operations',
    affected_service: 'Payment Processing & Billing API',
    created_at: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
  },
  {
    id: 'a2b3c4d5-e6f7-8901-2345-6789abcdef01',
    subject: 'SSO Login loop error on Chrome browser',
    description: 'Our team members using Google Workspace SSO are getting redirected back to the login screen after entering 2FA code.',
    priority: 'Urgent',
    status: 'in_progress',
    ai_category: 'other',
    category: 'Software & Applications',
    subcategory: 'Desktop Application Install / Upgrade',
    assignment_group: 'IT Applications Support',
    affected_service: 'Corporate Desktop Suite',
    created_at: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
  },
  {
    id: 'e5f6a7b8-9012-3456-789a-bcdef0123456',
    subject: 'Production API returning 504 Gateway Timeout during peak hours',
    description: 'The checkout endpoint /api/v1/checkout is timing out intermittently. Customers are experiencing dropped baskets and retry loops.',
    priority: 'Urgent',
    status: 'open',
    ai_category: 'other',
    category: 'Technical Issues',
    subcategory: 'Performance Degradation & High Latency',
    impact: '1 - High (Organization-wide)',
    urgency: '1 - Critical (Immediate)',
    assignment_group: 'Software Engineering / Bug Squad',
    affected_service: 'Production Web Application',
    created_at: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
  },
  {
    id: 'd4e5f6a7-b890-1234-5678-9abcdef01234',
    subject: 'Office VPN tunnel disconnects every 15 minutes',
    description: 'Remote engineers on Wireguard/OpenVPN subnet 10.240.0.0/16 report frequent session terminations when uploading large assets.',
    priority: 'High',
    status: 'open',
    ai_category: 'other',
    category: 'Network & Connectivity',
    subcategory: 'Corporate VPN Access Failure',
    impact: '2 - Medium (Department / Team)',
    urgency: '1 - Critical (Immediate)',
    assignment_group: 'Network Operations Center (NOC)',
    affected_service: 'Corporate VPN & Remote Network',
    created_at: new Date(Date.now() - 3600 * 1000 * 30).toISOString(),
  },
  {
    id: 'b3c4d5e6-f7a8-9012-3456-789abcdef012',
    subject: 'How do I invite external guests to our shared workspace?',
    description: 'We want to collaborate with our external contractor. Can we send an invite with read-only permissions without purchasing an extra full seat?',
    priority: 'Low',
    status: 'resolved',
    ai_category: 'comment',
    category: 'General Inquiry & Feedback',
    subcategory: 'How-to & Documentation Inquiry',
    impact: '3 - Low (Individual User)',
    urgency: '3 - Low (Workaround Available)',
    assignment_group: 'Customer Experience & Success',
    affected_service: 'Workstation & Office Hardware',
    created_at: new Date(Date.now() - 3600 * 1000 * 72).toISOString(),
  },
  {
    id: 'c4d5e6f7-a8b9-0123-4567-89abcdef0123',
    subject: 'Really loving the new pastel blue theme update!',
    description: 'Just wanted to say the new dashboard design and faster response times are fantastic. Kudos to the whole engineering team!',
    priority: 'Low',
    status: 'resolved',
    ai_category: 'feedback',
    category: 'General Inquiry & Feedback',
    subcategory: 'Customer Feedback & Praise',
    impact: '3 - Low (Individual User)',
    urgency: '3 - Low (Workaround Available)',
    assignment_group: 'Customer Experience & Success',
    affected_service: 'Customer Portal & Authentication',
    created_at: new Date(Date.now() - 3600 * 1000 * 96).toISOString(),
  }
];

const INITIAL_REPLIES: Reply[] = [
  {
    id: 'r1-a2b3c4d5-e6f7-8901-2345-6789abcdef01',
    ticket_id: 'a2b3c4d5-e6f7-8901-2345-6789abcdef01',
    body: 'Hi there, our engineering team is investigating this issue with the latest Chrome cookie policy update. We are testing a patch right now.',
    author: 'agent',
    created_at: new Date(Date.now() - 3600 * 1000 * 18).toISOString(),
  },
  {
    id: 'r2-b3c4d5e6-f7a8-9012-3456-789abcdef012',
    ticket_id: 'b3c4d5e6-f7a8-9012-3456-789abcdef012',
    body: 'Yes, you can invite external guest collaborators with read-only permissions directly via Workspace Settings > Collaborators at no extra cost.',
    author: 'ai',
    created_at: new Date(Date.now() - 3600 * 1000 * 71).toISOString(),
  },
  {
    id: 'r3-c4d5e6f7-a8b9-0123-4567-89abcdef0123',
    ticket_id: 'c4d5e6f7-a8b9-0123-4567-89abcdef0123',
    body: 'Thank you so much for your kind words! We are thrilled to hear you enjoy the new design.',
    author: 'ai',
    created_at: new Date(Date.now() - 3600 * 1000 * 95).toISOString(),
  }
];

const STORAGE_KEYS = {
  TICKETS: 'support_desk_tickets_v2',
  REPLIES: 'support_desk_replies_v2',
  SUPABASE_CONFIG: 'support_desk_supabase_config_v1',
  AUTH_SESSION: 'support_desk_auth_session_v1',
};

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

let serverConfigCache: SupabaseConfig = {
  url: '',
  anonKey: '',
};

let serverConfigPromise: Promise<SupabaseConfig> | null = null;

export async function fetchServerConfig(): Promise<SupabaseConfig> {
  if (serverConfigPromise) {
    return serverConfigPromise;
  }

  serverConfigPromise = (async () => {
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        if (data.supabaseUrl && data.supabaseAnonKey) {
          serverConfigCache = {
            url: data.supabaseUrl.trim(),
            anonKey: data.supabaseAnonKey.trim(),
          };
          // Re-init with server credentials
          initSupabase();
        }
      }
    } catch (err) {
      console.warn('Could not fetch server config from /api/config:', err);
    }
    return serverConfigCache;
  })();

  return serverConfigPromise;
}

// Auto-trigger config fetch on module load
if (typeof window !== 'undefined') {
  fetchServerConfig().catch(() => {});
}

export async function ensureSupabaseInitialized(): Promise<SupabaseClient | null> {
  if (serverConfigPromise) {
    await serverConfigPromise;
  } else {
    await fetchServerConfig();
  }
  return initSupabase();
}

export function getStoredSupabaseConfig(): SupabaseConfig {
  let envUrl = (import.meta.env.VITE_SUPABASE_URL as string) || '';
  let envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || '';
  if (envUrl.includes('your-project') || envUrl === 'https://your-project.supabase.co') {
    envUrl = '';
  }
  if (envKey === 'your-anon-key-here') {
    envKey = '';
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEYS.SUPABASE_CONFIG);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) {
        return {
          url: parsed.url.trim(),
          anonKey: parsed.anonKey.trim(),
        };
      }
    }
  } catch (e) {
    console.error('Failed to parse stored Supabase config', e);
  }

  // Priority 2: Server-side environment variables via /api/config
  if (serverConfigCache.url && serverConfigCache.anonKey) {
    return {
      url: serverConfigCache.url.trim(),
      anonKey: serverConfigCache.anonKey.trim(),
    };
  }

  // Priority 3: Client build-time VITE_ environment variables
  return {
    url: envUrl.trim(),
    anonKey: envKey.trim(),
  };
}

export function saveSupabaseConfig(config: SupabaseConfig) {
  try {
    localStorage.setItem(STORAGE_KEYS.SUPABASE_CONFIG, JSON.stringify(config));
    resetClient();
  } catch (e) {
    console.error('Failed to save Supabase config', e);
  }
}

let supabaseClient: SupabaseClient | null = null;
let isConfigured = false;

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseClient) {
    initSupabase();
  }
  return supabaseClient;
}

export function initSupabase(): SupabaseClient | null {
  const config = getStoredSupabaseConfig();
  if (config.url && config.anonKey && config.url.startsWith('http') && !config.url.includes('your-project')) {
    try {
      supabaseClient = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
      isConfigured = true;
      return supabaseClient;
    } catch (err) {
      console.warn('Could not initialize Supabase client:', err);
    }
  }
  supabaseClient = null;
  isConfigured = false;
  return null;
}

export function isSupabaseConnected(): boolean {
  if (!supabaseClient) {
    initSupabase();
  }
  return isConfigured;
}

export function resetClient() {
  supabaseClient = null;
  initSupabase();
}

// -------------------------------------------------------------
// SUPABASE AUTH HELPERS
// -------------------------------------------------------------

export function getStoredLocalUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to get stored local user', err);
  }
  return null;
}

export function setStoredLocalUser(user: AuthUser | null) {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    }
  } catch (err) {
    console.error('Failed to update local auth session', err);
  }
}

export async function getCurrentAuthUser(): Promise<AuthUser | null> {
  const client = initSupabase();
  if (client) {
    try {
      const { data, error } = await client.auth.getUser();
      if (!error && data?.user) {
        return {
          id: data.user.id,
          email: data.user.email || undefined,
          user_metadata: data.user.user_metadata,
        };
      }
    } catch (err) {
      console.warn('Supabase auth get user failed:', err);
    }
  }

  // Fallback to local session
  return getStoredLocalUser();
}

export async function signInWithSupabase(
  email: string,
  password: string
): Promise<{ user: AuthUser | null; error: string | null }> {
  const client = initSupabase();
  if (client) {
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) {
        return { user: null, error: error.message };
      }

      if (data.user) {
        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || email.trim(),
          user_metadata: data.user.user_metadata,
        };
        setStoredLocalUser(authUser);
        return { user: authUser, error: null };
      }
    } catch (err: any) {
      return { user: null, error: err?.message || 'Login request failed' };
    }
  }

  // Demo fallback
  if (!email || !email.includes('@')) {
    return { user: null, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 4) {
    return { user: null, error: 'Password must be at least 4 characters.' };
  }

  const demoUser: AuthUser = {
    id: 'agent-' + (email.split('@')[0] || 'support'),
    email: email.trim(),
    user_metadata: { role: 'support_agent', name: email.split('@')[0] },
  };

  setStoredLocalUser(demoUser);
  return { user: demoUser, error: null };
}

export async function signUpWithSupabase(
  email: string,
  password: string
): Promise<{ user: AuthUser | null; message?: string; error: string | null }> {
  const client = initSupabase();
  if (client) {
    try {
      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) {
        return { user: null, error: error.message };
      }

      if (data.user) {
        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || email.trim(),
          user_metadata: data.user.user_metadata,
        };
        setStoredLocalUser(authUser);
        return { 
          user: authUser, 
          message: data.session ? undefined : 'Registration successful! Please check your email to confirm if required.', 
          error: null 
        };
      }
    } catch (err: any) {
      return { user: null, error: err?.message || 'Sign up request failed' };
    }
  }

  // Offline / Demo mode signup
  if (!email || !email.includes('@')) {
    return { user: null, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 4) {
    return { user: null, error: 'Password must be at least 4 characters.' };
  }

  const demoUser: AuthUser = {
    id: 'agent-' + (email.split('@')[0] || 'support'),
    email: email.trim(),
    user_metadata: { role: 'support_agent', name: email.split('@')[0] },
  };
  setStoredLocalUser(demoUser);
  return { user: demoUser, error: null };
}

export async function signOutSupabase(): Promise<{ error: string | null }> {
  const client = initSupabase();
  if (client) {
    try {
      await client.auth.signOut();
    } catch (err: any) {
      console.warn('Supabase sign out error:', err);
    }
  }

  setStoredLocalUser(null);
  return { error: null };
}

// Local storage fallback helpers
function getLocalTickets(): Ticket[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TICKETS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(INITIAL_TICKETS));
      return INITIAL_TICKETS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load local tickets', err);
    return INITIAL_TICKETS;
  }
}

function saveLocalTickets(tickets: Ticket[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
  } catch (err) {
    console.error('Failed to save local tickets', err);
  }
}

function getLocalReplies(): Reply[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REPLIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.REPLIES, JSON.stringify(INITIAL_REPLIES));
      return INITIAL_REPLIES;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load local replies', err);
    return INITIAL_REPLIES;
  }
}

function saveLocalReplies(replies: Reply[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.REPLIES, JSON.stringify(replies));
  } catch (err) {
    console.error('Failed to save local replies', err);
  }
}

// -------------------------------------------------------------
// CONNECTION DIAGNOSTICS
// -------------------------------------------------------------
export async function testSupabaseConnection(overrideConfig?: SupabaseConfig): Promise<{
  success: boolean;
  message: string;
  details?: {
    canConnect: boolean;
    hasTicketsTable: boolean;
    canInsertTickets: boolean;
    hasRepliesTable: boolean;
  };
  error?: string;
}> {
  await ensureSupabaseInitialized();
  const config = overrideConfig || getStoredSupabaseConfig();
  if (!config.url || !config.anonKey) {
    return {
      success: false,
      message: 'Supabase URL or Anon key is missing.',
      error: 'Please enter your Supabase Project URL and Public Anon key in settings or secrets.',
    };
  }

  try {
    const client = createClient(config.url, config.anonKey);
    
    // 1. Test tickets table query
    const { error: ticketsError } = await client
      .from('tickets')
      .select('id, subject, priority, status')
      .limit(1);

    if (ticketsError) {
      if (ticketsError.message.includes('relation "public.tickets" does not exist') || (ticketsError as any).code === '42P01') {
        return {
          success: false,
          message: 'Connected to Supabase, but "tickets" table is missing.',
          error: 'The "tickets" table does not exist in your Supabase database. Please copy the SQL migration script below and run it in your Supabase Project Dashboard > SQL Editor > New query.',
          details: { canConnect: true, hasTicketsTable: false, canInsertTickets: false, hasRepliesTable: false },
        };
      }
      if (ticketsError.message.toLowerCase().includes('row-level security') || (ticketsError as any).code === '42501') {
        return {
          success: false,
          message: 'Connected to Supabase, but Row Level Security (RLS) is blocking read access.',
          error: 'RLS policies are restricting queries on "tickets". Please run the RLS policies in the SQL script below.',
          details: { canConnect: true, hasTicketsTable: true, canInsertTickets: false, hasRepliesTable: false },
        };
      }
      return {
        success: false,
        message: 'Could not query tickets table: ' + ticketsError.message,
        error: ticketsError.message,
      };
    }

    // 2. Test insert/delete permission on tickets
    const testId = generateUUID();
    const { error: insertError } = await client
      .from('tickets')
      .insert([{
        id: testId,
        subject: '[Test Connection Ping]',
        description: 'Temporary connection verification check.',
        priority: 'Low',
        status: 'open',
      }]);

    if (insertError) {
      if (insertError.message.toLowerCase().includes('row-level security') || (insertError as any).code === '42501') {
        return {
          success: false,
          message: 'Tickets table exists, but RLS policy is blocking ticket creation (INSERT).',
          error: 'Your Supabase RLS is enabled without an INSERT policy for public/anon users. Please run the SQL schema script below to allow ticket creation.',
          details: { canConnect: true, hasTicketsTable: true, canInsertTickets: false, hasRepliesTable: true },
        };
      }
      return {
        success: false,
        message: 'Connected, but ticket insertion failed: ' + insertError.message,
        error: insertError.message,
      };
    }

    // Clean up test ticket
    try {
      await client.from('tickets').delete().eq('id', testId);
    } catch {}

    // 3. Test replies table query
    const { error: repliesError } = await client.from('replies').select('id').limit(1);
    const hasReplies = !repliesError;

    return {
      success: true,
      message: 'Successfully connected to Supabase Postgres! Tickets and replies tables are ready and writable.',
      details: {
        canConnect: true,
        hasTicketsTable: true,
        canInsertTickets: true,
        hasRepliesTable: hasReplies,
      },
    };
  } catch (err: any) {
    return {
      success: false,
      message: 'Connection failed: ' + (err?.message || 'Network error'),
      error: err?.message || 'Failed to connect to Supabase.',
    };
  }
}

// -------------------------------------------------------------
// SERVICE API METHODS
// -------------------------------------------------------------

export async function getTickets(): Promise<{ data: Ticket[]; error: string | null; isUsingSupabase: boolean }> {
  await ensureSupabaseInitialized();
  const client = initSupabase();
  if (client) {
    try {
      const { data, error } = await client
        .from('tickets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Supabase fetch error, falling back to local store:', error.message);
        return { data: getLocalTickets(), error: error.message, isUsingSupabase: false };
      }
      
      // If table exists but empty in Supabase, return [] from Supabase
      const supabaseTickets = (data as Ticket[]) || [];
      return { data: supabaseTickets, error: null, isUsingSupabase: true };
    } catch (err: any) {
      console.warn('Supabase request failed, falling back to local store:', err);
      return { data: getLocalTickets(), error: err?.message || 'Connection failed', isUsingSupabase: false };
    }
  }

  return { data: getLocalTickets(), error: null, isUsingSupabase: false };
}

/**
 * Step 1: Save ticket into Supabase Postgres with fallback resilience
 */
export async function createTicket(
  subject: string,
  description: string,
  priority: TicketPriority,
  options?: {
    category?: string;
    subcategory?: string;
    impact?: string;
    urgency?: string;
    assignment_group?: string;
    affected_service?: string;
  }
): Promise<{ ticket: Ticket | null; error: string | null; isStoredInSupabase?: boolean; supabaseError?: string | null }> {
  await ensureSupabaseInitialized();
  const newTicketId = generateUUID();
  const newTicket: Ticket = {
    id: newTicketId,
    subject: subject.trim(),
    description: description.trim(),
    priority,
    status: 'pending_review',
    category: options?.category,
    subcategory: options?.subcategory,
    impact: options?.impact,
    urgency: options?.urgency,
    assignment_group: options?.assignment_group,
    affected_service: options?.affected_service,
    created_at: new Date().toISOString(),
  };

  const client = initSupabase();
  let isStoredInSupabase = false;
  let supabaseError: string | null = null;

  if (client) {
    try {
      // 1. Attempt full insert with all ServiceNow/ITSM fields
      const fullPayload: Record<string, any> = {
        id: newTicket.id,
        subject: newTicket.subject,
        description: newTicket.description,
        priority: newTicket.priority,
        status: newTicket.status,
        created_at: newTicket.created_at,
      };
      if (newTicket.category) fullPayload.category = newTicket.category;
      if (newTicket.subcategory) fullPayload.subcategory = newTicket.subcategory;
      if (newTicket.impact) fullPayload.impact = newTicket.impact;
      if (newTicket.urgency) fullPayload.urgency = newTicket.urgency;
      if (newTicket.assignment_group) fullPayload.assignment_group = newTicket.assignment_group;
      if (newTicket.affected_service) fullPayload.affected_service = newTicket.affected_service;

      let { data, error } = await client
        .from('tickets')
        .insert([fullPayload])
        .select()
        .maybeSingle();

      if (error) {
        console.warn('Supabase full insert failed, attempting minimal core columns:', error.message);
        supabaseError = error.message;

        // 2. Retry with minimal standard fields in case custom columns or 'pending_review' constraint failed
        const minimalPayload = {
          id: newTicket.id,
          subject: newTicket.subject,
          description: newTicket.description,
          priority: newTicket.priority,
          status: 'open',
          created_at: newTicket.created_at,
        };

        const retryRes = await client
          .from('tickets')
          .insert([minimalPayload])
          .select()
          .maybeSingle();

        if (!retryRes.error) {
          data = retryRes.data;
          error = null;
          supabaseError = null;
          isStoredInSupabase = true;
        } else {
          console.warn('Supabase minimal insert also failed:', retryRes.error.message);
          supabaseError = retryRes.error.message;
        }
      } else {
        isStoredInSupabase = true;
      }

      if (isStoredInSupabase) {
        // Cache locally as well
        const list = getLocalTickets();
        saveLocalTickets([newTicket, ...list.filter((t) => t.id !== newTicket.id)]);
        return { 
          ticket: (data as Ticket) || newTicket, 
          error: null, 
          isStoredInSupabase: true, 
          supabaseError: null 
        };
      }
    } catch (err: any) {
      console.warn('Supabase exception during ticket insert:', err);
      supabaseError = err?.message || 'Exception connecting to Supabase';
    }
  }

  // Fallback to local storage
  const list = getLocalTickets();
  saveLocalTickets([newTicket, ...list.filter((t) => t.id !== newTicket.id)]);
  return { 
    ticket: newTicket, 
    error: null, 
    isStoredInSupabase: false, 
    supabaseError: supabaseError || (isConfigured ? 'Supabase insert failed' : null) 
  };
}

/**
 * Step 2: Call Gemini API triage endpoint
 */
export async function callAITriage(
  subject: string,
  description: string,
  extra?: {
    category?: string;
    subcategory?: string;
    impact?: string;
    urgency?: string;
  }
): Promise<AITriageResult> {
  try {
    const res = await fetch('/api/triage-ticket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject,
        description,
        category: extra?.category,
        subcategory: extra?.subcategory,
        impact: extra?.impact,
        urgency: extra?.urgency,
      }),
    });

    if (!res.ok) {
      throw new Error(`Triage API responded with status ${res.status}`);
    }

    const data = await res.json();
    return {
      corrected_priority: data.corrected_priority || 'Medium',
      ai_category: data.ai_category || 'other',
      ai_reply: data.ai_reply || '',
    };
  } catch (err) {
    console.error('Failed to call AI triage endpoint:', err);
    // Safe heuristic fallback
    const text = `${subject} ${description} ${extra?.category || ''}`.toLowerCase();
    let category: AICategory = 'other';
    let priority: TicketPriority = 'Medium';
    let reply = '';

    if (text.includes('feedback') || text.includes('suggestion') || text.includes('love') || text.includes('kudos')) {
      category = 'feedback';
      priority = 'Low';
      reply = 'Thank you for your feedback! We appreciate your input.';
    } else if (text.includes('how to') || text.includes('how do i') || text.includes('question')) {
      category = 'comment';
      priority = 'Low';
      reply = 'Thank you for your question! Please consult our knowledge base or let us know if you need additional assistance.';
    } else {
      category = 'other';
      priority = text.includes('urgent') || text.includes('down') ? 'Urgent' : 'Medium';
    }

    return {
      corrected_priority: priority,
      ai_category: category,
      ai_reply: reply,
    };
  }
}

/**
 * Step 3: Complete AI triage updates:
 * - Overwrite tickets.priority with corrected_priority
 * - Store ai_category on the ticket
 * - If feedback/comment: save reply with author = 'ai' and status = 'resolved'
 * - If other: set status = 'open' (no reply)
 */
export async function applyAITriageToTicket(
  ticketId: string,
  triageResult: AITriageResult
): Promise<{ ticket: Ticket | null; aiReply: Reply | null; isStoredInSupabase?: boolean }> {
  await ensureSupabaseInitialized();
  const { corrected_priority, ai_category, ai_reply } = triageResult;
  const newStatus: TicketStatus = ai_category === 'other' ? 'open' : 'resolved';

  let generatedReply: Reply | null = null;
  let isStoredInSupabase = false;

  // 1. If feedback or comment, create automated AI reply
  if ((ai_category === 'feedback' || ai_category === 'comment') && ai_reply.trim()) {
    const replyRes = await createReply(ticketId, ai_reply.trim(), 'ai');
    generatedReply = replyRes.reply;
  }

  // 2. Update the ticket in Supabase or local storage
  const client = initSupabase();
  if (client) {
    try {
      let { data, error } = await client
        .from('tickets')
        .update({
          priority: corrected_priority,
          ai_category,
          status: newStatus,
        })
        .eq('id', ticketId)
        .select()
        .maybeSingle();

      if (error) {
        console.warn('Supabase triage update failed with ai_category, retrying core fields:', error.message);
        const retry = await client
          .from('tickets')
          .update({
            priority: corrected_priority,
            status: newStatus,
          })
          .eq('id', ticketId)
          .select()
          .maybeSingle();

        if (!retry.error) {
          data = retry.data;
          isStoredInSupabase = true;
        }
      } else {
        isStoredInSupabase = true;
      }

      if (isStoredInSupabase && data) {
        const list = getLocalTickets();
        const updatedList = list.map((t) => (t.id === ticketId ? { ...(data as Ticket), ai_category } : t));
        saveLocalTickets(updatedList);
        return { ticket: data as Ticket, aiReply: generatedReply, isStoredInSupabase: true };
      }
    } catch (err) {
      console.warn('Supabase triage update exception, updating local store:', err);
    }
  }

  // Local fallback
  const list = getLocalTickets();
  let updatedTicket: Ticket | null = null;
  const updatedList = list.map((t) => {
    if (t.id === ticketId) {
      updatedTicket = {
        ...t,
        priority: corrected_priority,
        ai_category,
        status: newStatus,
      };
      return updatedTicket;
    }
    return t;
  });

  saveLocalTickets(updatedList);
  return { ticket: updatedTicket, aiReply: generatedReply, isStoredInSupabase: false };
}

export async function updateTicketStatus(
  ticketId: string,
  status: TicketStatus
): Promise<{ success: boolean; error: string | null; isStoredInSupabase?: boolean }> {
  await ensureSupabaseInitialized();
  const client = initSupabase();
  if (client) {
    try {
      const { error } = await client
        .from('tickets')
        .update({ status })
        .eq('id', ticketId);

      if (error) {
        console.warn('Supabase status update failed, applying locally:', error.message);
        const list = getLocalTickets();
        const updated = list.map((t) => (t.id === ticketId ? { ...t, status } : t));
        saveLocalTickets(updated);
        return { success: true, error: error.message, isStoredInSupabase: false };
      }

      const list = getLocalTickets();
      const updated = list.map((t) => (t.id === ticketId ? { ...t, status } : t));
      saveLocalTickets(updated);
      return { success: true, error: null, isStoredInSupabase: true };
    } catch (err: any) {
      console.warn('Supabase exception, applying locally:', err);
      const list = getLocalTickets();
      const updated = list.map((t) => (t.id === ticketId ? { ...t, status } : t));
      saveLocalTickets(updated);
      return { success: true, error: null, isStoredInSupabase: false };
    }
  }

  const list = getLocalTickets();
  const updated = list.map((t) => (t.id === ticketId ? { ...t, status } : t));
  saveLocalTickets(updated);
  return { success: true, error: null, isStoredInSupabase: false };
}

export async function getRepliesForTicket(
  ticketId: string
): Promise<{ data: Reply[]; error: string | null }> {
  await ensureSupabaseInitialized();
  const client = initSupabase();
  if (client) {
    try {
      const { data, error } = await client
        .from('replies')
        .select('*')
        .eq('ticket_id', ticketId)
        .order('created_at', { ascending: true });

      if (error) {
        console.warn('Supabase fetch replies error, falling back locally:', error.message);
        const local = getLocalReplies().filter((r) => r.ticket_id === ticketId);
        return { data: local, error: error.message };
      }

      return { data: (data as Reply[]) || [], error: null };
    } catch (err: any) {
      console.warn('Supabase exception, fallback locally:', err);
      const local = getLocalReplies().filter((r) => r.ticket_id === ticketId);
      return { data: local, error: err?.message || 'Error' };
    }
  }

  const local = getLocalReplies().filter((r) => r.ticket_id === ticketId);
  return { data: local, error: null };
}

export async function createReply(
  ticketId: string,
  body: string,
  author: ReplyAuthor | string = 'agent'
): Promise<{ reply: Reply | null; error: string | null; isStoredInSupabase?: boolean }> {
  await ensureSupabaseInitialized();
  const newReplyId = generateUUID();
  const newReply: Reply = {
    id: newReplyId,
    ticket_id: ticketId,
    body: body.trim(),
    author,
    created_at: new Date().toISOString(),
  };

  const client = initSupabase();
  if (client) {
    try {
      let { data, error } = await client
        .from('replies')
        .insert([
          {
            id: newReply.id,
            ticket_id: newReply.ticket_id,
            body: newReply.body,
            author: newReply.author,
            created_at: newReply.created_at,
          },
        ])
        .select()
        .maybeSingle();

      if (error) {
        console.warn('Supabase insert reply error, trying without author field:', error.message);
        const retry = await client
          .from('replies')
          .insert([
            {
              id: newReply.id,
              ticket_id: newReply.ticket_id,
              body: newReply.body,
              created_at: newReply.created_at,
            },
          ])
          .select()
          .maybeSingle();

        if (!retry.error) {
          data = retry.data;
          error = null;
        }
      }

      if (!error) {
        const all = getLocalReplies();
        saveLocalReplies([...all.filter((r) => r.id !== newReply.id), newReply]);
        return { reply: (data as Reply) || newReply, error: null, isStoredInSupabase: true };
      }
    } catch (err: any) {
      console.warn('Supabase exception, saving locally:', err);
    }
  }

  const all = getLocalReplies();
  saveLocalReplies([...all.filter((r) => r.id !== newReply.id), newReply]);
  return { reply: newReply, error: null, isStoredInSupabase: false };
}

export const SUPABASE_SQL_SCHEMA = `-- =========================================================
-- COMPLETE SUPABASE POSTGRES SCHEMA FOR AI SUPPORT DESK
-- Run this script in your Supabase Project -> SQL Editor
-- =========================================================

-- 1. Create tickets table with UUID primary key
CREATE TABLE IF NOT EXISTS public.tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Medium',
  status TEXT NOT NULL DEFAULT 'open',
  ai_category TEXT,
  category TEXT,
  subcategory TEXT,
  impact TEXT,
  urgency TEXT,
  assignment_group TEXT,
  affected_service TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create replies table
CREATE TABLE IF NOT EXISTS public.replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT 'agent',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Add any missing columns if upgrading an existing table
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS category TEXT;
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS subcategory TEXT;
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS impact TEXT;
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS urgency TEXT;
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS assignment_group TEXT;
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS affected_service TEXT;
ALTER TABLE public.tickets ADD COLUMN IF NOT EXISTS ai_category TEXT;
ALTER TABLE public.replies ADD COLUMN IF NOT EXISTS author TEXT DEFAULT 'agent';

-- 3.5 Drop any overly restrictive check constraints that conflict with the app
ALTER TABLE public.tickets DROP CONSTRAINT IF EXISTS tickets_status_check;
ALTER TABLE public.tickets DROP CONSTRAINT IF EXISTS tickets_priority_check;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.replies ENABLE ROW LEVEL SECURITY;

-- 5. Drop existing conflicting policies if any
DROP POLICY IF EXISTS "Public full access to tickets" ON public.tickets;
DROP POLICY IF EXISTS "Allow anon and auth read/write tickets" ON public.tickets;
DROP POLICY IF EXISTS "Allow anon and auth select tickets" ON public.tickets;
DROP POLICY IF EXISTS "Allow anon and auth insert tickets" ON public.tickets;
DROP POLICY IF EXISTS "Allow anon and auth update tickets" ON public.tickets;
DROP POLICY IF EXISTS "Public full access to replies" ON public.replies;
DROP POLICY IF EXISTS "Allow anon and auth read/write replies" ON public.replies;

-- 6. Create permissive RLS policies for Customer Ticket Submissions (anon) & Support Agents (authenticated)
CREATE POLICY "Allow anon and auth read/write tickets" 
  ON public.tickets 
  FOR ALL 
  TO anon, authenticated 
  USING (true) 
  WITH CHECK (true);

CREATE POLICY "Allow anon and auth read/write replies" 
  ON public.replies 
  FOR ALL 
  TO anon, authenticated 
  USING (true) 
  WITH CHECK (true);

-- 7. Grant schema and table permissions to anon and authenticated roles
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE public.tickets TO anon, authenticated;
GRANT ALL ON TABLE public.replies TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
`;

