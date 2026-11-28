import { createClient } from "@supabase/supabase-js";
import {
  NewBountyForm,
  type WorkspaceOption,
} from "@/components/new-bounty-form";

export const dynamic = "force-dynamic";

async function getWorkspaces(): Promise<WorkspaceOption[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) return [];

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data } = await supabase
    .from("workspaces")
    .select("workspace_pda, name, fee_bps")
    .order("updated_at", { ascending: false });

  return (data ?? []) as WorkspaceOption[];
}

export default async function NewBountyPage() {
  const workspaces = await getWorkspaces();
  return <NewBountyForm workspaces={workspaces} />;
}
