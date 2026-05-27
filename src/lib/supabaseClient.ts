import { createClient } from "@supabase/supabase-js";

// Fetch from available environment variables (both client-side VITE_ prefixes and backend service variables)
const supabaseUrl = 
  typeof process !== "undefined" && process?.env?.SUPABASE_URL 
    ? process.env.SUPABASE_URL 
    : (import.meta as any).env?.VITE_SUPABASE_URL || "";

const supabaseKey = 
  typeof process !== "undefined" && process?.env?.SUPABASE_SERVICE_ROLE_KEY 
    ? process.env.SUPABASE_SERVICE_ROLE_KEY 
    : typeof process !== "undefined" && process?.env?.SUPABASE_ANON_KEY 
    ? process.env.SUPABASE_ANON_KEY
    : (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = !!(supabaseUrl && supabaseKey);

// Log status gracefully
if (isSupabaseConfigured) {
  console.log("[Supabase Sync] Credentials detected. Database is configured to interact with Supabase!");
} else {
  console.log("[Supabase Sync] Credentials missing. Running in-memory database mode for development.");
}

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Helper to upload images/screenshots to Supabase storage.
 * Easily connects storage with automatic public URL generation!
 */
export async function uploadImageToSupabase(
  bucketName: "listings" | "receipts",
  fileName: string,
  fileBody: any
): Promise<string | null> {
  if (!isSupabaseConfigured) {
    console.warn("[Supabase Storage] Cannot upload: Supabase is not configured.");
    return null;
  }

  try {
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, fileBody, {
        cacheControl: "3600",
        upsert: true,
      });

    if (error) {
      console.error("[Supabase Storage] Upload error details:", error);
      return null;
    }

    // Retrieve public URL
    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(data.path);

    return publicUrlData?.publicUrl || null;
  } catch (err) {
    console.error("[Supabase Storage] Unexpected upload failure:", err);
    return null;
  }
}
