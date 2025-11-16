import { addDocumentType, listDocumentTypes } from "../../../lib/storage";
import { NextRequest } from "next/server";

export async function GET() {
  return Response.json(listDocumentTypes());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body?.type) return new Response("Type is required", { status: 400 });
  const created = addDocumentType({ type: String(body.type), description: String(body.description || "") });
  return Response.json(created);
}
