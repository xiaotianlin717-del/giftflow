import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { isCardData } from "@/lib/card";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

async function fetchStorageDeleteWithRetry(url: string, init: RequestInit) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(10_000) });
      if (response.ok || response.status < 500 || attempt === 1) return response;
      await response.body?.cancel();
    } catch (error) {
      if (attempt === 1) throw error;
    }
  }
  throw new Error("Storage cleanup failed after retry");
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: "分享链接无效。" }, { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return NextResponse.json({ error: "云端分享服务尚未配置。" }, { status: 503 });
  }

  try {
    const projectUrl = new URL(url);
    if ((projectUrl.protocol !== "https:" && !(process.env.NODE_ENV === "development" && projectUrl.hostname === "localhost")) || projectUrl.username || projectUrl.password) {
      return NextResponse.json({ error: "云端存储地址配置无效。" }, { status: 500 });
    }
    const endpoint = new URL("/rest/v1/cards", projectUrl.origin);
    endpoint.searchParams.set("share_id", `eq.${id}`);
    endpoint.searchParams.set("select", "payload");
    endpoint.searchParams.set("limit", "1");
    const response = await fetch(endpoint, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      return NextResponse.json({ error: "读取分享内容失败。" }, { status: 502 });
    }
    const rows = await response.json();
    const card = Array.isArray(rows) ? rows[0]?.payload : null;
    if (!isCardData(card)) {
      return NextResponse.json({ error: "这份贺卡暂时无法打开。" }, { status: 404 });
    }
    return NextResponse.json({ card }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "读取分享内容超时，请稍后重试。" }, { status: 504 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const ownerToken = request.headers.get("x-share-owner-token") || "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(ownerToken)) {
    return NextResponse.json({ error: "分享凭证无效。" }, { status: 400 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return NextResponse.json({ error: "云端分享服务尚未配置。" }, { status: 503 });
  }

  try {
    const projectUrl = new URL(url);
    if ((projectUrl.protocol !== "https:" && !(process.env.NODE_ENV === "development" && projectUrl.hostname === "localhost")) || projectUrl.username || projectUrl.password) {
      return NextResponse.json({ error: "云端存储地址配置无效。" }, { status: 500 });
    }
    const tokenHash = createHash("sha256").update(ownerToken).digest("hex");
    const endpoint = new URL("/rest/v1/cards", projectUrl.origin);
    endpoint.searchParams.set("share_id", `eq.${id}`);
    endpoint.searchParams.set("owner_token_hash", `eq.${tokenHash}`);
    endpoint.searchParams.set("select", "share_id");
    const response = await fetch(endpoint, {
      method: "DELETE",
      headers: { apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=representation" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return NextResponse.json({ error: "撤销分享失败，请稍后重试。" }, { status: 502 });
    const deleted = await response.json();
    if (!Array.isArray(deleted) || deleted.length === 0) {
      return NextResponse.json({ error: "分享记录不存在，或当前浏览器没有管理权限。" }, { status: 404 });
    }
    await fetchStorageDeleteWithRetry(`${projectUrl.origin}/storage/v1/object/giftflow-cards`, {
      method: "DELETE",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: [`${id}`] }),
      signal: AbortSignal.timeout(10_000),
    }).then((cleanup) => {
      if (!cleanup.ok) {
        console.error(JSON.stringify({
          event: "supabase_storage_cleanup_failed",
          share_id: id,
          status: cleanup.status,
        }));
      }
    }).catch(() => {
      console.error(JSON.stringify({
        event: "supabase_storage_cleanup_failed",
        share_id: id,
        reason: "network_error",
      }));
    });
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "撤销分享请求超时，请稍后重试。" }, { status: 504 });
  }
}
