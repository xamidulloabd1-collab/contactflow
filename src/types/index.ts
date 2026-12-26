// ============================================================
// CONTRACTFLOW — DOMAIN TYPES
// ============================================================

export type ContractStatus =
  | 'draft'
  | 'in_review'
  | 'pending_approval'
  | 'approved'
  | 'awaiting_signature'
  | 'active'
  | 'expiring'
  | 'expired'
  | 'terminated'
  | 'archived';

export type ContractType =
  | 'service_agreement'
  | 'employment_agreement'
  | 'partnership_agreement'
  | 'sales_agreement'
  | 'purchase_agreement'
  | 'rental_agreement'
  | 'nda'
  | 'consulting_agreement'
  | 'other';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface Organization {
  id: string;
  name: string;
  logo?: string;
  address?: string;
  contactEmail?: string;
  defaultCurrency: string;
  createdAt: string;
  updatedAt: string;
}

export interface Contract {
  id: string;
  contractId: string;          // Human-readable ID e.g. "CF-2024-001"
  title: string;
  contractNumber: string;
  contractType: ContractType;
  counterpartyId: string;
  counterpartyName: string;    // denormalized for display
  owner: string;
  department: string;
  creationDate: string;
  effectiveDate: string;
  expirationDate: string;
  renewalDate?: string;
  contractValueLabel: string;
  currency: string;
  status: ContractStatus;
  priority: Priority;
  tags: string[];
  description: string;
  predecessorId?: string;      // renewal predecessor
  currentDocumentId?: string;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface ContractParty {
  id: string;
  contractId: string;
  name: string;
  role: 'party_a' | 'party_b' | 'witness' | 'other';
  entityType: 'organization' | 'individual';
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface Document {
  id: string;
  contractId: string;
  title: string;
  content: string;             // TipTap JSON or HTML
  contentHtml: string;         // Resolved HTML for preview/export
  author: string;
  lastModifiedBy: string;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  content: string;
  contentHtml: string;
  authorLabel: string;
  timestamp: string;
  changeSummary: string;
  isDemo: boolean;
}

export interface DocumentTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  content: string;
  contentHtml: string;
  variables: string[];
  isCustom: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface DocumentVariable {
  id: string;
  key: string;                 // e.g. "company_name"
  label: string;
  defaultValue: string;
  isCustom: boolean;
}

export interface Clause {
  id: string;
  name: string;
  category: string;
  content: string;
  description: string;
  tags: string[];
  version: number;
  status: 'active' | 'archived';
  lastUpdated: string;
  createdAt: string;
  isDemo: boolean;
}

export interface ReviewRequest {
  id: string;
  contractId: string;
  documentId: string;
  stage: 'draft' | 'internal_review' | 'revision_requested' | 'approved' | 'rejected' | 'awaiting_external_signature' | 'completed';
  assignedReviewer: string;
  reviewerRole: string;
  submittedBy: string;
  submittedAt: string;
  completedAt?: string;
  comments: ReviewComment[];
  isDemo: boolean;
}

export interface ReviewComment {
  id: string;
  author: string;
  role: string;
  content: string;
  timestamp: string;
  decision?: 'approved' | 'rejected' | 'revision_requested';
}

export interface ApprovalStep {
  id: string;
  contractId: string;
  reviewRequestId: string;
  order: number;
  mode: 'sequential' | 'parallel';
  reviewerLabel: string;
  reviewerRole: string;
  status: 'pending' | 'approved' | 'rejected' | 'skipped';
  decision?: 'approved' | 'rejected';
  comment?: string;
  timestamp?: string;
  isDemo: boolean;
}

export interface ApprovalRecord {
  id: string;
  approvalStepId: string;
  contractId: string;
  reviewerLabel: string;
  reviewerRole: string;
  decision: 'approved' | 'rejected';
  timestamp: string;
  comment: string;
  stage: string;
}

export interface SignatureRecord {
  id: string;
  contractId: string;
  signatoryName: string;
  signatoryRole: string;
  status: 'not_requested' | 'prepared' | 'sent' | 'partially_signed' | 'completed' | 'declined' | 'cancelled';
  dateRecorded?: string;
  notes: string;
  isDemo: boolean;
}

export interface Counterparty {
  id: string;
  name: string;
  entityType: 'organization' | 'individual';
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  notes: string;
  tags: string[];
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface ContractDeadline {
  id: string;
  contractId: string;
  contractTitle: string;
  type: 'effective' | 'expiration' | 'renewal' | 'review' | 'approval_due';
  date: string;
  label: string;
  reminderOffsets: number[];   // days before
  isDemo: boolean;
}

export interface RenewalRecord {
  id: string;
  contractId: string;
  predecessorContractId?: string;
  decision: 'pending' | 'renew' | 'not_renew' | 'terminate';
  revisedExpirationDate?: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
}

export interface ActivityLog {
  id: string;
  entityType: 'contract' | 'document' | 'approval' | 'counterparty' | 'renewal' | 'clause' | 'template';
  entityId: string;
  action: string;
  description: string;
  actor: string;
  timestamp: string;
  isDemo: boolean;
}

export interface RepositoryFile {
  id: string;
  contractId?: string;
  category: 'contracts' | 'attachments' | 'supporting' | 'invoices' | 'certificates' | 'internal_notes' | 'other';
  fileName: string;
  fileType: string;
  fileSize: number;
  blob?: Blob;                 // stored in IndexedDB
  uploadedBy: string;
  uploadedAt: string;
  isArchived: boolean;
  isDemo: boolean;
}

// ============================================================
// UI STATE TYPES
// ============================================================

export type Locale = 'uz' | 'ru' | 'en';
export type Theme = 'light' | 'dark';

export interface AppState {
  locale: Locale;
  theme: Theme;
  sidebarCollapsed: boolean;
  currentWorkspaceId: string;
  initialized: boolean;
}
