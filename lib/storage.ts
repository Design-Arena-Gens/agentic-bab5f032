import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import { AuditEntry, DatabaseSnapshot, DocumentRecord, DocumentType, Role, User } from "./types";

const isProd = process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
const dataDir = path.join(process.cwd(), ".data");
const dbPath = path.join(dataDir, "db.json");

let memoryDb: DatabaseSnapshot | null = null;

function defaultSeed(): DatabaseSnapshot {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "admin123!";
  const admin: User = {
    id: uuidv4(),
    username: "admin",
    fullName: "System Administrator",
    role: "Admin",
    passwordHash: bcrypt.hashSync(adminPassword, 10),
  };
  return {
    users: [admin],
    documentTypes: [],
    documents: [],
    audit: [],
  };
}

function loadFromDisk(): DatabaseSnapshot {
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  if (!existsSync(dbPath)) {
    const seed = defaultSeed();
    writeFileSync(dbPath, JSON.stringify(seed, null, 2), "utf-8");
    return seed;
  }
  const raw = readFileSync(dbPath, "utf-8");
  return JSON.parse(raw) as DatabaseSnapshot;
}

function saveToDisk(db: DatabaseSnapshot) {
  if (isProd) return; // do not persist on Vercel
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf-8");
}

function getDb(): DatabaseSnapshot {
  if (memoryDb) return memoryDb;
  memoryDb = isProd ? defaultSeed() : loadFromDisk();
  return memoryDb;
}

export function listUsers(): User[] {
  return getDb().users;
}

export function findUserByUsername(username: string): User | undefined {
  return getDb().users.find((u) => u.username === username);
}

export function addUser(user: Omit<User, "id" | "passwordHash"> & { password: string }): User {
  const db = getDb();
  if (db.users.some((u) => u.username === user.username)) {
    throw new Error("Username already exists");
  }
  const created: User = {
    id: uuidv4(),
    username: user.username,
    fullName: user.fullName,
    role: user.role,
    passwordHash: bcrypt.hashSync(user.password, 10),
  };
  db.users.push(created);
  saveToDisk(db);
  return created;
}

export function listDocumentTypes(): DocumentType[] {
  return getDb().documentTypes;
}

export function addDocumentType(input: Omit<DocumentType, "id">): DocumentType {
  const db = getDb();
  const created: DocumentType = { id: uuidv4(), ...input };
  db.documentTypes.push(created);
  recordAudit({
    userId: "system",
    action: "create",
    entity: "documentType",
    entityId: created.id,
    details: created as unknown as Record<string, unknown>,
  });
  saveToDisk(db);
  return created;
}

export function listDocuments(): DocumentRecord[] {
  return getDb().documents;
}

export function getDocument(id: string): DocumentRecord | undefined {
  return getDb().documents.find((d) => d.id === id);
}

export function addDocument(input: Omit<DocumentRecord, "id" | "status">): DocumentRecord {
  const db = getDb();
  const created: DocumentRecord = { id: uuidv4(), status: "Draft", ...input };
  db.documents.push(created);
  recordAudit({ userId: created.createdByUserId, action: "create", entity: "document", entityId: created.id, details: created as unknown as Record<string, unknown> });
  saveToDisk(db);
  return created;
}

export function updateDocument(id: string, update: Partial<DocumentRecord>, userId: string): DocumentRecord {
  const db = getDb();
  const idx = db.documents.findIndex((d) => d.id === id);
  if (idx === -1) throw new Error("Document not found");
  const updated = { ...db.documents[idx], ...update };
  db.documents[idx] = updated;
  recordAudit({ userId, action: "update", entity: "document", entityId: id, details: update });
  saveToDisk(db);
  return updated;
}

export function transitionDocumentStatus(
  id: string,
  next: DocumentRecord["status"],
  userId: string,
  signature?: { username: string; meaning: string }
): DocumentRecord {
  const current = getDocument(id);
  if (!current) throw new Error("Document not found");
  const allowed: Record<DocumentRecord["status"], DocumentRecord["status"][]> = {
    Draft: ["In Review"],
    "In Review": ["Approved"],
    Approved: ["Effective", "Obsolete"],
    Effective: ["Obsolete"],
    Obsolete: [],
  };
  if (!allowed[current.status].includes(next)) throw new Error("Invalid workflow transition");
  const updated = updateDocument(id, { status: next }, userId);
  recordAudit({
    userId,
    action: `status:${current.status}->${next}`,
    entity: "document",
    entityId: id,
    details: { from: current.status, to: next },
    electronicSignature: signature
      ? { username: signature.username, signedAt: new Date().toISOString(), meaning: signature.meaning }
      : undefined,
  });
  return updated;
}

export function recordAudit(entry: Omit<AuditEntry, "id" | "timestamp">): AuditEntry {
  const db = getDb();
  const created: AuditEntry = { id: uuidv4(), timestamp: new Date().toISOString(), ...entry };
  db.audit.unshift(created);
  saveToDisk(db);
  return created;
}

export function listAudit(limit = 200): AuditEntry[] {
  return getDb().audit.slice(0, limit);
}
