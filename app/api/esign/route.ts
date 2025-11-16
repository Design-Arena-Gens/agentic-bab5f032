import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { findUserByUsername, recordAudit } from "../../../lib/storage";

export async function POST(req: NextRequest) {
  const { username, password, meaning, userId } = await req.json();
  if (!username || !password || !meaning || !userId) return new Response("Missing fields", { status: 400 });
  const user = findUserByUsername(username);
  if (!user) return new Response("Invalid signature", { status: 401 });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return new Response("Invalid signature", { status: 401 });
  recordAudit({ userId, action: "esign", entity: "auth", details: { meaning }, electronicSignature: { username, signedAt: new Date().toISOString(), meaning } });
  return Response.json({ ok: true, username });
}
