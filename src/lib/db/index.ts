import Dexie, { type Table } from 'dexie';
import type {
  Organization,
  Contract,
  ContractParty,
  Document,
  DocumentVersion,
  DocumentTemplate,
  DocumentVariable,
  Clause,
  ReviewRequest,
  ApprovalStep,
  ApprovalRecord,
  SignatureRecord,
  Counterparty,
  ContractDeadline,
  RenewalRecord,
  ActivityLog,
  RepositoryFile,
} from '@/types';

export class ContractFlowDB extends Dexie {
  organizations!: Table<Organization, string>;
  contracts!: Table<Contract, string>;
  contractParties!: Table<ContractParty, string>;
  documents!: Table<Document, string>;
  documentVersions!: Table<DocumentVersion, string>;
  documentTemplates!: Table<DocumentTemplate, string>;
  documentVariables!: Table<DocumentVariable, string>;
  clauses!: Table<Clause, string>;
  reviewRequests!: Table<ReviewRequest, string>;
  approvalSteps!: Table<ApprovalStep, string>;
  approvalRecords!: Table<ApprovalRecord, string>;
  signatureRecords!: Table<SignatureRecord, string>;
  counterparties!: Table<Counterparty, string>;
  contractDeadlines!: Table<ContractDeadline, string>;
  renewalRecords!: Table<RenewalRecord, string>;
  activityLogs!: Table<ActivityLog, string>;
  repositoryFiles!: Table<RepositoryFile, string>;

  constructor() {
    super('ContractFlowDB');

    // Version 1 — initial schema
    this.version(1).stores({
      organizations: 'id, name',
      contracts: 'id, contractId, title, contractNumber, contractType, counterpartyId, status, priority, expirationDate, renewalDate, createdAt, updatedAt',
      contractParties: 'id, contractId, role',
      documents: 'id, contractId, title, updatedAt',
      documentVersions: 'id, documentId, versionNumber, timestamp',
      documentTemplates: 'id, name, category, isCustom, isArchived',
      documentVariables: 'id, key, isCustom',
      clauses: 'id, name, category, status, tags',
      reviewRequests: 'id, contractId, documentId, stage, submittedAt',
      approvalSteps: 'id, contractId, reviewRequestId, order, status',
      approvalRecords: 'id, approvalStepId, contractId, timestamp',
      signatureRecords: 'id, contractId, status',
      counterparties: 'id, name, entityType, isArchived',
      contractDeadlines: 'id, contractId, type, date',
      renewalRecords: 'id, contractId, predecessorContractId, decision',
      activityLogs: 'id, entityType, entityId, timestamp',
      repositoryFiles: 'id, contractId, category, fileName, uploadedAt',
    });
  }
}

export const db = new ContractFlowDB();

// Helper: generate stable ID
export function generateId(prefix = 'cf'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

// Helper: now ISO
export function nowISO(): string {
  return new Date().toISOString();
}
