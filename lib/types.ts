export type DocumentSecurity = "confidential" | "internal" | "restricted" | "public";
export type DocumentKind =
  | "manual"
  | "procedure"
  | "process"
  | "work instruction"
  | "policy"
  | "checklist"
  | "format"
  | "template"
  | "masters";

export type Role = "Admin" | "QA" | "Author" | "Approver" | "Viewer";

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: Role;
  passwordHash: string;
}

export interface DocumentType {
  id: string;
  type: string;
  description: string;
}

export type DocumentStatus =
  | "Draft"
  | "In Review"
  | "Approved"
  | "Effective"
  | "Obsolete";

export interface DocumentRecord {
  id: string;
  title: string;
  number: string;
  version: string;
  dateCreated: string;
  createdByUserId: string;
  dateOfIssue?: string;
  issuedByUserId?: string;
  issuerRole?: Role;
  effectiveFromDate?: string;
  dateOfNextIssue?: string;
  documentTypeId: string;
  documentCategory: string;
  documentSecurity: DocumentSecurity;
  kind: DocumentKind;
  status: DocumentStatus;
}

export interface AuditEntry {
  id: string;
  timestamp: string; // ISO
  userId: string;
  action: string;
  entity: "document" | "documentType" | "user" | "workflow" | "auth";
  entityId?: string;
  details?: Record<string, unknown>;
  electronicSignature?: {
    username: string;
    signedAt: string; // ISO
    meaning: string; // e.g., "Approval"
  };
}

export interface DatabaseSnapshot {
  users: User[];
  documentTypes: DocumentType[];
  documents: DocumentRecord[];
  audit: AuditEntry[];
}
