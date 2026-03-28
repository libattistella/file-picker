import { NextResponse } from "next/server";
import { API_URL } from "@/lib/constants";
import { apiFetch } from "@/lib/api";
import type { PaginatedResponse, Connection } from "@/types";
import { getServerToken } from "@/lib/auth";
import { keysToCamel } from "@/lib/utils";

export async function GET() {
  const token = await getServerToken();

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const raw = await apiFetch<unknown>(
      `${API_URL}/v1/connections?connection_provider=gdrive&limit=10`,
      { token },
    );
    const data = keysToCamel(raw) as PaginatedResponse<Connection>;
    console.log("Fetched connections:", data); // TODO: Remove
    return NextResponse.json(data);
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status ?? 500;
    const message = (err as Error)?.message ?? "Failed to fetch connections";
    console.error("Error fetching connections:", message); // TODO: Remove
    return NextResponse.json({ error: message }, { status });
  }
}
