import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/constants";
import { apiFetch } from "@/lib/api";
import type { PaginatedResponse, Resource } from "@/types";
import { getServerToken } from "@/lib/auth";
import { keysToCamel } from "@/lib/utils";

interface Params {
  params: Promise<{ connectionId: string }>;
}

export async function GET(req: NextRequest, { params }: Params) {
  const token = await getServerToken();

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { connectionId } = await params;
  const { searchParams } = req.nextUrl;
  const resourceId = searchParams.get("resource_id");
  const cursor = searchParams.get("cursor");

  const queryParams = new URLSearchParams();
  if (resourceId) queryParams.set("resource_id", resourceId);
  if (cursor) queryParams.set("cursor", cursor);

  const qs = queryParams.toString();
  const url = `${API_URL}/v1/connections/${connectionId}/resources/children${qs ? `?${qs}` : ""}`;

  try {
    const raw = await apiFetch<unknown>(url, { token });
    const data = keysToCamel(raw) as PaginatedResponse<Resource>;
    console.log("Fetched resources:", data); // TODO: Remove
    return NextResponse.json(data);
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status ?? 500;
    const message = (err as Error)?.message ?? "Failed to fetch resources";
    return NextResponse.json({ error: message }, { status });
  }
}
