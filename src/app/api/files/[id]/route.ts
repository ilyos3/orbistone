import { NextRequest, NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { FileRecord } from "@/app/api/files/route";

function getStores() {
  const g = globalThis as unknown as {
    __orbistoneFiles?: Map<string, FileRecord>;
    __orbistoneFileBlobs?: Map<string, Buffer>;
  };
  if (!g.__orbistoneFiles) g.__orbistoneFiles = new Map();
  if (!g.__orbistoneFileBlobs) g.__orbistoneFileBlobs = new Map();
  return { files: g.__orbistoneFiles, blobs: g.__orbistoneFileBlobs };
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await getServerAuthContext();
  const actorKey = auth.authenticated && auth.userId ? auth.userId : "guest_session";
  const { files } = getStores();

  const memFile = files.get(id);
  if (memFile) {
    if (memFile.ownerUserId !== actorKey) {
      return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
    }
    return NextResponse.json({ ok: true, file: memFile });
  }

  const supabase = await createSupabaseServerClient();
  if (supabase && auth.authenticated && auth.userId) {
    const { data, error } = await supabase
      .from("uploaded_files")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }
    if (data.owner_user_id !== auth.userId) {
      return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
    }
    return NextResponse.json({ ok: true, file: data });
  }

  return NextResponse.json({ error: "File not found." }, { status: 404 });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await getServerAuthContext();
  const actorKey = auth.authenticated && auth.userId ? auth.userId : "guest_session";
  const { files, blobs } = getStores();

  const memFile = files.get(id);
  if (memFile && memFile.ownerUserId !== actorKey) {
    return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (supabase && auth.authenticated && auth.userId) {
    const { data } = await supabase
      .from("uploaded_files")
      .select("id, owner_user_id, storage_bucket, storage_path")
      .eq("id", id)
      .maybeSingle();
    if (data) {
      if (data.owner_user_id !== auth.userId && auth.role !== "admin") {
        return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
      }
      await supabase.storage.from(data.storage_bucket || "orbistone-private-files").remove([data.storage_path]);
      await supabase.from("uploaded_files").delete().eq("id", id);
    }
  }

  files.delete(id);
  blobs.delete(id);

  return NextResponse.json({ ok: true, deletedId: id });
}
