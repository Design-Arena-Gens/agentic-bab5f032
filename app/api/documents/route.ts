import { addDocument, listDocuments } from "../../../lib/storage";
import { NextRequest } from "next/server";

export async function GET() {
  return Response.json(listDocuments());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const required = ["title","number","version","dateCreated","createdByUserId","documentTypeId","documentCategory","documentSecurity","kind"];
  for (const r of required) if (!body?.[r]) return new Response(`Missing field: ${r}`, { status: 400 });
  const created = addDocument({
    title: String(body.title),
    number: String(body.number),
    version: String(body.version),
    dateCreated: String(body.dateCreated),
    createdByUserId: String(body.createdByUserId),
    dateOfIssue: body.dateOfIssue || undefined,
    issuedByUserId: body.issuedByUserId || undefined,
    issuerRole: body.issuerRole || undefined,
    effectiveFromDate: body.effectiveFromDate || undefined,
    dateOfNextIssue: body.dateOfNextIssue || undefined,
    documentTypeId: String(body.documentTypeId),
    documentCategory: String(body.documentCategory),
    documentSecurity: String(body.documentSecurity),
    kind: String(body.kind),
  } as any);
  return Response.json(created);
}
