export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type TicketStatus = 
  | 'pending_review' 
  | 'open' 
  | 'in_progress' 
  | 'resolved'
  | 'Open'
  | 'In Progress'
  | 'Resolved'
  | 'Pending Review';

export type AICategory = 'feedback' | 'comment' | 'other';

export type ReplyAuthor = 'ai' | 'agent' | 'customer';

export type ITSMCategory =
  | 'Technical Issues'
  | 'Hardware & Devices'
  | 'Network & Connectivity'
  | 'Software & Applications'
  | 'Billing & Invoicing'
  | 'General Inquiry & Feedback';

export type TicketPriorityOption = {
  value: TicketPriority;
  label: string;
  description: string;
};

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  ai_category?: AICategory;
  category?: ITSMCategory | string;
  subcategory?: string;
  impact?: string;
  urgency?: string;
  assignment_group?: string;
  affected_service?: string;
  created_at: string;
}

export interface Reply {
  id: string;
  ticket_id: string;
  body: string;
  author?: ReplyAuthor | string;
  created_at: string;
}

export type ActiveScreen = 'submit' | 'resolve';

export interface AITriageResult {
  corrected_priority: TicketPriority;
  ai_category: AICategory;
  ai_reply: string;
}

export interface CategoryDefinition {
  id: ITSMCategory;
  label: string;
  iconName: string;
  description: string;
  defaultGroup: string;
}

export interface AuthUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, any>;
}

