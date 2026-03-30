import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/constants";
import { apiFetch } from "@/lib/api";
import { getServerToken } from "@/lib/auth";

interface Params {
  params: Promise<{ knowledgeBaseId: string }>;
}

export async function POST(_req: NextRequest, { params }: Params) {
  const token = await getServerToken();

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { knowledgeBaseId } = await params;

  try {
    const raw = await apiFetch<unknown>(
      `${API_URL}/v1/knowledge-bases/${knowledgeBaseId}/sync`,
      { method: "POST", token },
    );
    return NextResponse.json(raw);
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status ?? 500;
    const message = (err as Error)?.message ?? "Failed to sync knowledge base";
    return NextResponse.json({ error: message }, { status });
  }
}
