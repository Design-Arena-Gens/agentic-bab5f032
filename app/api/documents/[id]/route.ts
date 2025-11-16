import { getDocument, transitionDocumentStatus, updateDocument } from "../../../../lib/storage";
import { NextRequest } from "next/server";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const doc = getDocument(params.id);
  if (!doc) return new Response("Not found", { status: 404 });
  return Response.json(doc);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  if (body?.statusTransition) {
    const { next, userId, signature } = body.statusTransition;
    try {
      const updated = transitionDocumentStatus(params.id, next, userId, signature);
      return Response.json(updated);
    } catch (e: any) {
      return new Response(e.message, { status: 400 });
    }
  }
  const { update, userId } = body;
  if (!update || !userId) return new Response("Missing update or userId", { status: 400 });
  try {
    const updated = updateDocument(params.id, update, userId);
    return Response.json(updated);
  } catch (e: any) {
    return new Response(e.message, { status: 400 });
  }
}
