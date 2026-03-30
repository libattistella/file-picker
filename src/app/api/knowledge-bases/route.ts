import { NextRequest, NextResponse } from "next/server";
import { API_URL, DEFAULT_INDEXING_PARAMS } from "@/lib/constants";
import { apiFetch } from "@/lib/api";
import type { KnowledgeBase, PaginatedResponse } from "@/types";
import { getServerToken } from "@/lib/auth";
import { keysToCamel } from "@/lib/utils";

export async function GET() {
  const token = await getServerToken();

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const raw = await apiFetch<unknown>(
      `${API_URL}/v1/knowledge-bases?limit=10`,
      { token },
    );
    const data = keysToCamel(raw) as PaginatedResponse<KnowledgeBase>;
    console.log("Fetched knowledge bases:", data); // TODO: Remove
    return NextResponse.json(data);
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status ?? 500;
    const message =
      (err as Error)?.message ?? "Failed to fetch knowledge bases";
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(req: NextRequest) {
  const token = await getServerToken();

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const { connectionId, connectionSourceIds, name } = body;

  console.log("Received POST body:", body); // TODO: Remove

  if (!connectionId || !connectionSourceIds?.length) {
    return NextResponse.json(
      { error: "connection_id and connection_source_ids are required" },
      { status: 400 },
    );
  }

  try {
    const raw = await apiFetch<unknown>(`${API_URL}/v1/knowledge-bases`, {
      method: "POST",
      token,
      body: JSON.stringify({
        connection_id: connectionId,
        connection_source_ids: connectionSourceIds,
        indexing_params: DEFAULT_INDEXING_PARAMS,
        org_level_role: null,
        ...(name ? { name } : {}),
      }),
    });
    const kb = keysToCamel(raw) as KnowledgeBase;
    console.log("Created knowledge base:", kb); // TODO: Remove
    return NextResponse.json(kb, { status: 201 });
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status ?? 500;
    const message =
      (err as Error)?.message ?? "Failed to create knowledge base";
    console.error("Error creating knowledge base:", err); // TODO: Remove
    return NextResponse.json({ error: message }, { status });
  }
}
