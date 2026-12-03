import { NextRequest, NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { attachGuestSessionCookie, getRequestActor } from "@/lib/server/requestActor";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  computeSha256,
  detectSupportedType,
  MAX_UPLOAD_BYTES,
  processUploadedFileBuffer,
  type FileParseResult,
} from "@/lib/server/fileProcessor";

export interface FileRecord {
  id: string;
  ownerUserId: string;
  organisationId: string | null;
  originalFilename: string;
  storageBucket: string;
  storagePath: string;
  fileType: string;
  fileSizeBytes: number;
  sha256Checksum: string;
  processingStatus: FileParseResult["status"];
  detectedDataType: FileParseResult["detectedDataType"];
  detectedCurrency: string;
  detectedPeriod: string;
  sheets: FileParseResult["sheets"];
  suggestedMapping: Record<string, string>;
  warnings: string[];
  errorMessage: string | null;
  versionNumber: number;
  uploadedAt: string;
  sourceMode: "supabase" | "session_memory";
}

const globalForFiles = globalThis as unknown as { __orbistoneFiles?: Map<string, FileRecord> };
if (!globalForFiles.__orbistoneFiles) {
  globalForFiles.__orbistoneFiles = new Map<string, FileRecord>();
}

function getMemoryStore() {
  return globalForFiles.__orbistoneFiles!;
}

export async function GET(request: NextRequest) {
  const auth = await getServerAuthContext();
  const actor = getRequestActor(request, auth);
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const fileType = (searchParams.get("type") || "all").trim().toLowerCase();

  let files: FileRecord[] = [];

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
      .select("*")
      .eq("owner_user_id", auth.userId)
      .order("uploaded_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: `Could not load uploaded files: ${error.message}` },
        { status: 500 }
      );
    }
    if (Array.isArray(data)) {
      files = data.map((row) => ({
        id: String(row.id),
        ownerUserId: String(row.owner_user_id),
        organisationId: row.organisation_id ? String(row.organisation_id) : null,
        originalFilename: String(row.original_filename),
        storageBucket: String(row.storage_bucket || "orbistone-private-files"),
        storagePath: String(row.storage_path),
        fileType: String(row.file_type),
        fileSizeBytes: Number(row.file_size_bytes || 0),
        sha256Checksum: String(row.sha256_checksum || ""),
        processingStatus: (row.processing_status as FileParseResult["status"]) || "Uploaded",
        detectedDataType: (row.detected_data_type as FileParseResult["detectedDataType"]) || "unknown",
        detectedCurrency: String(row.detected_currency || "USD"),
        detectedPeriod: String(row.detected_period || "FY2026"),
        sheets: Array.isArray(row.preview_json?.sheets) ? row.preview_json.sheets : [],
        suggestedMapping: row.preview_json?.suggestedMapping || {},
        warnings: Array.isArray(row.validation_warnings_json) ? row.validation_warnings_json : [],
        errorMessage: row.error_message ? String(row.error_message) : null,
        versionNumber: Number(row.version_number || 1),
        uploadedAt: String(row.uploaded_at),
        sourceMode: "supabase",
      }));
    }
  } else {
    files = Array.from(getMemoryStore().values()).filter((file) => file.ownerUserId === actor.actorKey);
  }

  if (fileType && fileType !== "all") {
    files = files.filter((f) => f.fileType.toLowerCase() === fileType);
  }
  if (q) {
    files = files.filter(
      (f) =>
        f.originalFilename.toLowerCase().includes(q) ||
        f.detectedDataType.toLowerCase().includes(q) ||
        f.detectedPeriod.toLowerCase().includes(q)
    );
  }

  return attachGuestSessionCookie(
    NextResponse.json(
      {
        ok: true,
        authenticated: auth.authenticated,
        supabaseConfigured: auth.supabaseConfigured,
        files,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    ),
    actor
  );
}

export async function POST(request: NextRequest) {
  const auth = await getServerAuthContext();
  const actor = getRequestActor(request, auth);
  const actorKey = actor.actorKey;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data upload payload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file provided in upload request." }, { status: 400 });
  }

  const filename = file.name || "uploaded_file";
  const mimeType = file.type || "application/octet-stream";

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: `File size must be between 1 byte and ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB.` },
      { status: 400 }
    );
  }

  const supportedType = detectSupportedType(filename, mimeType);
  if (!supportedType) {
    return NextResponse.json(
      { error: "Unsupported file format. Only CSV, XLSX, XLS, and PDF files are supported." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const sha256Checksum = computeSha256(buffer);
  const parsed = await processUploadedFileBuffer({ buffer, filename, mimeType });

  const fileId = crypto.randomUUID();
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageBucket = "orbistone-private-files";
  const storagePath = `${actorKey}/${fileId}/${safeName}`;

  const record: FileRecord = {
    id: fileId,
    ownerUserId: actorKey,
    organisationId: auth.organisationId,
    originalFilename: filename,
    storageBucket,
    storagePath,
    fileType: parsed.fileType,
    fileSizeBytes: buffer.byteLength,
    sha256Checksum,
    processingStatus: parsed.status,
    detectedDataType: parsed.detectedDataType,
    detectedCurrency: parsed.detectedCurrency,
    detectedPeriod: parsed.detectedPeriod,
    sheets: parsed.sheets,
    suggestedMapping: parsed.suggestedMapping,
    warnings: parsed.warnings,
    errorMessage: parsed.errorMessage,
    versionNumber: 1,
    uploadedAt: new Date().toISOString(),
    sourceMode: "session_memory",
  };

  const supabase = await createSupabaseServerClient();
  if (auth.authenticated && auth.userId) {
    if (!supabase) {
      return NextResponse.json(
        { error: "Authenticated file storage is not configured.", code: "SUPABASE_NOT_CONFIGURED" },
        { status: 503 }
      );
    }

    const uploadRes = await supabase.storage.from(storageBucket).upload(storagePath, buffer, {
      contentType: mimeType,
      upsert: false,
    });
    if (uploadRes.error) {
      return NextResponse.json(
        { error: `Private file storage failed: ${uploadRes.error.message}` },
        { status: 502 }
      );
    }

    const insertRes = await supabase.from("uploaded_files").insert({
      id: fileId,
      owner_user_id: auth.userId,
      organisation_id: auth.organisationId,
      original_filename: filename,
      storage_bucket: storageBucket,
      storage_path: storagePath,
      file_type: parsed.fileType,
      mime_type: mimeType,
      file_size_bytes: buffer.byteLength,
      sha256_checksum: sha256Checksum,
      processing_status: parsed.status,
      detected_data_type: parsed.detectedDataType,
      detected_currency: parsed.detectedCurrency,
      detected_period: parsed.detectedPeriod,
      sheet_names_json: parsed.sheets.map((s) => s.name),
      preview_json: {
        sheets: parsed.sheets,
        suggestedMapping: parsed.suggestedMapping,
      },
      validation_warnings_json: parsed.warnings,
      error_message: parsed.errorMessage,
    });

    if (insertRes.error) {
      const cleanup = await supabase.storage.from(storageBucket).remove([storagePath]);
      return NextResponse.json(
        {
          error: cleanup.error
            ? `File metadata could not be saved (${insertRes.error.message}); uploaded storage cleanup also failed (${cleanup.error.message}).`
            : `File metadata could not be saved: ${insertRes.error.message}`,
        },
        { status: 502 }
      );
    }

    record.sourceMode = "supabase";
  } else {
    const globalForBlobs = globalThis as unknown as { __orbistoneFileBlobs?: Map<string, Buffer> };
    if (!globalForBlobs.__orbistoneFileBlobs) {
      globalForBlobs.__orbistoneFileBlobs = new Map<string, Buffer>();
    }
    globalForBlobs.__orbistoneFileBlobs.set(fileId, buffer);
    getMemoryStore().set(fileId, record);
  }

  return attachGuestSessionCookie(
    NextResponse.json({
      ok: true,
      file: record,
    }),
    actor
  );
}
