import { supabaseConfig } from "../config";
import { memoryStore } from "./memory";
import { createSupabaseStore } from "./supabase";
import type { Store } from "./types";

export type { Store } from "./types";

let cached: Store | undefined;

/** Supabase si está configurado; si no, la agenda de demostración en memoria. */
export function getStore(): Store {
  if (cached) return cached;
  const config = supabaseConfig();
  if (!config && process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") {
    console.warn("[agenda] Sin Supabase: las reservas se guardan en memoria y se pierden al reiniciar.");
  }
  cached = config ? createSupabaseStore(config.url, config.serviceRoleKey) : memoryStore;
  return cached;
}
