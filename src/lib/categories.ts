import { ITSMCategory, CategoryDefinition, TicketPriority, TicketPriorityOption } from '../types';

export const SERVICENOW_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'Technical Issues',
    label: 'Technical Issues',
    iconName: 'Wrench',
    description: 'System bugs, crash reports, latency/slowdowns, API failures, or frontend UI glitches.',
    defaultGroup: 'Software Engineering / Bug Squad',
  },
  {
    id: 'Hardware & Devices',
    label: 'Hardware & Devices',
    iconName: 'Laptop',
    description: 'Physical employee laptops, external monitors, docking stations, printers, or peripherals.',
    defaultGroup: 'IT Field Services & Hardware',
  },
  {
    id: 'Network & Connectivity',
    label: 'Network & Connectivity',
    iconName: 'Wifi',
    description: 'Corporate VPN tunnels, office Wi-Fi, firewall blocklists, and DNS routing.',
    defaultGroup: 'Network Operations Center (NOC)',
  },
  {
    id: 'Software & Applications',
    label: 'Software & Applications',
    iconName: 'AppWindow',
    description: 'Software license provisioning, desktop software installs, updates, and SaaS apps.',
    defaultGroup: 'IT Applications Support',
  },
  {
    id: 'Billing & Invoicing',
    label: 'Billing & Invoicing',
    iconName: 'Receipt',
    description: 'Customer invoices, payment gateway retries, subscription tiers, and expense receipts.',
    defaultGroup: 'Finance & Billing Operations',
  },
  {
    id: 'General Inquiry & Feedback',
    label: 'General Inquiry & Feedback',
    iconName: 'HelpCircle',
    description: 'Product suggestions, general questions, documentation how-tos, and compliments.',
    defaultGroup: 'Customer Experience & Success',
  },
];

export const PRIORITY_OPTIONS: TicketPriorityOption[] = [
  {
    value: 'Low',
    label: 'Low',
    description: '',
  },
  {
    value: 'Medium',
    label: 'Medium',
    description: '',
  },
  {
    value: 'High',
    label: 'High',
    description: '',
  },
  {
    value: 'Urgent',
    label: 'Urgent',
    description: '',
  },
];
