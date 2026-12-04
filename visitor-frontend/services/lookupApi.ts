const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface LookupItem {
  id: number;
  name: string;
  is_active: boolean;
  sort_order: number;
}

export type LookupEndpoint = "industry-types" | "account-sources";

export async function fetchLookupOptions(
  endpoint: LookupEndpoint,
  query?: string
): Promise<LookupItem[]> {
  const qs = query && query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
  const res = await fetch(`${API_BASE_URL}/api/v1/${endpoint}${qs}`, {
    method: "GET",
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${endpoint}`);
  }
  return res.json();
}

export async function createLookupOption(
  endpoint: LookupEndpoint,
  name: string
): Promise<LookupItem> {
  const res = await fetch(`${API_BASE_URL}/api/v1/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: name.trim() }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.detail || `Failed to create item in ${endpoint}`);
  }
  return data;
}
