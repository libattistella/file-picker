import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/lib/constants";
import { apiFetch } from "@/lib/api";
import { getServerToken } from "@/lib/auth";

interface Params {
  params: Promise<{ knowledgeBaseId: string }>;
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const token = await getServerToken();

  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { knowledgeBaseId } = await params;
  const resourcePath = req.nextUrl.searchParams.get("resource_path");

  if (!resourcePath) {
    return NextResponse.json(
      { error: "resource_path query parameter is required" },
      { status: 400 },
    );
  }

  try {
    await apiFetch(
      `${API_URL}/v1/knowledge-bases/${knowledgeBaseId}/resources?resource_path=${encodeURIComponent(resourcePath)}`,
      { token, method: "DELETE" },
    );
    return new NextResponse(null, { status: 204 });
  } catch (err: unknown) {
    const status = (err as { status?: number })?.status ?? 500;
    const message =
      (err as Error)?.message ?? "Failed to remove knowledge base resource";
    return NextResponse.json({ error: message }, { status });
  }
}
