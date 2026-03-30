import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/constants";
import { apiFetch } from "@/lib/api";
import { getServerToken } from "@/lib/auth";
import { keysToCamel } from "@/lib/utils";
import type { KnowledgeBase } from "@/types";

interface Params {
  params: Promise<{ knowledgeBaseId: string }>;
}

export async function GET(_req: NextRequest, { params }: Params) {
  const token = await getServerToken();

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { knowledgeBaseId } = await params;

  try {
    const raw = await apiFetch<unknown>(
      `${API_URL}/v1/knowledge-bases/${knowledgeBaseId}`,
      { token },
    );
    const kb = keysToCamel(raw) as KnowledgeBase;
    return NextResponse.json(kb);
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status ?? 500;
    const message =
      (err as Error)?.message ?? "Failed to fetch knowledge base";
    return NextResponse.json({ error: message }, { status });
  }
}
