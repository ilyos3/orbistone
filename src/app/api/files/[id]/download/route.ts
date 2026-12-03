import { NextRequest, NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { attachGuestSessionCookie, getRequestActor } from "@/lib/server/requestActor";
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
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await getServerAuthContext();
  const actor = getRequestActor(request, auth);
  const actorKey = actor.actorKey;
  const { files, blobs } = getStores();

  const memFile = files.get(id);
  const memBlob = blobs.get(id);

  if (memFile) {
    if (memFile.ownerUserId !== actorKey) {
      return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
    }
    if (memBlob) {
      return attachGuestSessionCookie(
        new NextResponse(new Uint8Array(memBlob), {
          status: 200,
          headers: {
            "Content-Type": "application/octet-stream",
            "Content-Disposition": `attachment; filename="${memFile.originalFilename.replace(/"/g, "")}"`,
            "Cache-Control": "private, no-store",
          },
        }),
        actor
      );
    }
  }

  const supabase = await createSupabaseServerClient();
  if (supabase && auth.authenticated && auth.userId) {
    const { data, error } = await supabase
      .from("uploaded_files")
      .select("id, owner_user_id, original_filename, storage_bucket, storage_path")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }
    if (data.owner_user_id !== auth.userId && auth.role !== "admin") {
      return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
    }

    const bucket = data.storage_bucket || "orbistone-private-files";
    const dl = await supabase.storage.from(bucket).download(data.storage_path);
    if (dl.error || !dl.data) {
      return NextResponse.json({ error: "Failed to retrieve file from private storage." }, { status: 500 });
    }

    const buf = Buffer.from(await dl.data.arrayBuffer());
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${String(data.original_filename).replace(/"/g, "")}"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  return NextResponse.json({ error: "File not found or unavailable." }, { status: 404 });
}
