import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  let body: { display_name?: unknown; avatar_url?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { cookies: { getAll: () => cookieStore.getAll() } },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const update: Record<string, unknown> = {
    id: user.id,
    updated_at: new Date().toISOString(),
  };

  if ("display_name" in body) {
    if (body.display_name !== null && typeof body.display_name !== "string") {
      return NextResponse.json(
        { error: "Invalid display name" },
        { status: 400 },
      );
    }
    const name = body.display_name?.trim() || null;
    if (name && name.length > 60) {
      return NextResponse.json(
        { error: "Display name is too long" },
        { status: 400 },
      );
    }
    update.display_name = name;
  }

  if ("avatar_url" in body && body.avatar_url !== null) {
    const allowedPrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${user.id}/`;
    if (
      typeof body.avatar_url !== "string" ||
      !body.avatar_url.startsWith(allowedPrefix)
    ) {
      return NextResponse.json(
        { error: "Invalid avatar URL" },
        { status: 400 },
      );
    }
    update.avatar_url = body.avatar_url;
  }

  const { error } = await supabaseAdmin
    .from("users")
    .upsert(update, { onConflict: "id" });

  if (error) {
    console.error("Profile update failed:", error);
    return NextResponse.json(
      { error: "Could not update profile" },
      { status: 500 },
    );
  }

  // Mantiene sincronizado el nombre/avatar que lee la barra de navegación.
  const { error: metaError } = await supabaseAdmin.auth.admin.updateUserById(
    user.id,
    {
      user_metadata: {
        ...(user.user_metadata ?? {}),
        ...("display_name" in update ? { full_name: update.display_name } : {}),
        ...("avatar_url" in update ? { avatar_url: update.avatar_url } : {}),
      },
    },
  );
  if (metaError) console.error("Auth metadata sync failed:", metaError);

  return NextResponse.json({ ok: true });
}
