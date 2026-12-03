import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/server/authGuard";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const auth = await getServerAuthContext();
  if (!auth.supabaseConfigured) {
    return NextResponse.json(
      { error: "Corporate actuals require configured Supabase authentication and storage.", code: "SUPABASE_NOT_CONFIGURED" },
      { status: 503 }
    );
  }
  if (!auth.authenticated || !auth.userId) {
    return NextResponse.json(
      { error: "Sign in to view saved corporate actuals.", code: "AUTHENTICATION_REQUIRED" },
      { status: 401 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured.", code: "SUPABASE_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from("corporate_actuals")
    .select(
      "id, import_batch_id, file_id, statement_type, period_label, line_item, source_amount, scale_multiplier, amount, currency, source_row_number, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(10000);

  if (error) {
    return NextResponse.json(
      { error: `Could not load saved corporate actuals: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    actuals: data ?? [],
    dataOrigin: "UPLOADED_FILE",
  }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
