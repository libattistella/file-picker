import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/constants";
import { apiFetch } from "@/lib/api";
import type { PaginatedResponse, Resource } from "@/types";
import { getServerToken } from "@/lib/auth";
import { keysToCamel } from "@/lib/utils";

interface Params {
  params: Promise<{ knowledgeBaseId: string }>;
}

export async function GET(req: NextRequest, { params }: Params) {
  const token = await getServerToken();

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { knowledgeBaseId } = await params;
  const { searchParams } = req.nextUrl;
  const resourcePath = searchParams.get("resource_path");
  const cursor = searchParams.get("cursor");

  const queryParams = new URLSearchParams();
  if (resourcePath) queryParams.set("resource_path", resourcePath);
  if (cursor) queryParams.set("cursor", cursor);

  const qs = queryParams.toString();
  const url = `${API_URL}/v1/knowledge-bases/${knowledgeBaseId}/resources/children${qs ? `?${qs}` : ""}`;

  try {
    const raw = await apiFetch<unknown>(url, { token });
    const data = keysToCamel(raw) as PaginatedResponse<Resource>;
    return NextResponse.json(data);
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status ?? 500;
    // The API returns 400 when the path has no indexed resources.
    if (status === 400 || status === 404) {
      return NextResponse.json({ data: [], nextCursor: null, currentCursor: null });
    }
    const message =
      (err as Error)?.message ?? "Failed to fetch KB resources";
    return NextResponse.json({ error: message }, { status });
  }
}
