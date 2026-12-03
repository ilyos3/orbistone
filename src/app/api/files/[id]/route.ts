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
  const { files } = getStores();

  const memFile = files.get(id);
  if (memFile) {
    if (memFile.ownerUserId !== actorKey) {
      return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
    }
    return attachGuestSessionCookie(
      NextResponse.json(
        { ok: true, file: memFile },
        { headers: { "Cache-Control": "private, no-store" } }
      ),
      actor
    );
  }

  const supabase = await createSupabaseServerClient();
  if (supabase && auth.authenticated && auth.userId) {
    const { data, error } = await supabase
      .from("uploaded_files")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      return NextResponse.json(
        { error: `Could not load uploaded file: ${error.message}` },
        { status: 500 }
      );
    }
    if (!data) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }
    if (data.owner_user_id !== auth.userId) {
      return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
    }
    return NextResponse.json(
      { ok: true, file: data },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  return NextResponse.json({ error: "File not found." }, { status: 404 });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const auth = await getServerAuthContext();
  const actor = getRequestActor(request, auth);
  const actorKey = actor.actorKey;
  const { files, blobs } = getStores();

  const memFile = files.get(id);
  if (memFile && memFile.ownerUserId !== actorKey) {
    return NextResponse.json({ error: "Access denied: file belongs to another user." }, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (auth.authenticated && auth.userId) {
    if (!supabase) {
      return NextResponse.json(
        { error: "Authenticated file storage is not configured.", code: "SUPABASE_NOT_CONFIGURED" },
        { status: 503 }
      );
    }

    const { data, error } = await supabase
      .from("uploaded_files")
      .select("id, owner_user_id, storage_bucket, storage_path")
      .eq("id", id)
      .eq("owner_user_id", auth.userId)
      .maybeSingle();
    if (error) {
      return NextResponse.json(
        { error: `Could not verify uploaded file ownership: ${error.message}` },
        { status: 500 }
      );
    }
    if (!data) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }

    const { data: importBatch, error: importCheckError } = await supabase
      .from("import_batches")
      .select("id")
      .eq("file_id", id)
      .limit(1)
      .maybeSingle();
    if (importCheckError) {
      return NextResponse.json(
        { error: `Could not verify whether the file backs imported actuals: ${importCheckError.message}` },
        { status: 500 }
      );
    }
    if (importBatch) {
      return NextResponse.json(
        { error: "This file backs saved financial actuals and cannot be deleted yet." },
        { status: 409 }
      );
    }

    const { error: storageError } = await supabase.storage
      .from(data.storage_bucket || "orbistone-private-files")
      .remove([data.storage_path]);
    if (storageError) {
      return NextResponse.json(
        { error: `The original file could not be removed from private storage: ${storageError.message}` },
        { status: 502 }
      );
    }

    const { error: deleteError } = await supabase
      .from("uploaded_files")
      .delete()
      .eq("id", id)
      .eq("owner_user_id", auth.userId);
    if (deleteError) {
      return NextResponse.json(
        { error: `The file was removed from storage, but its database record could not be deleted: ${deleteError.message}` },
        { status: 500 }
      );
    }
  } else if (!memFile) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  files.delete(id);
  blobs.delete(id);

  return attachGuestSessionCookie(
    NextResponse.json({ ok: true, deletedId: id }),
    actor
  );
}
