import { createClient } from "@supabase/supabase-js";
import type * as Types from "./types";

// Configuração fallback para desenvolvimento
const devConfig = {
  supabaseUrl: "https://kuzbcvvteonslmnkvvug.supabase.co",
  supabaseKey:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt1emJjdnZ0ZW9uc2xtbmt2dnVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1MDUyODMsImV4cCI6MjA3NTA4MTI4M30.h1lXVEQME34VD1YsLFiQuvFuEvtWEt9HWgN9pzlDo68",
};

// Variáveis globais
export const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || devConfig.supabaseUrl;
export const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || devConfig.supabaseKey;

// Tipagem do banco
export type Database = {
  public: {
    Tables: {
      usuarios: { Row: { id: string; email: string } };
      assinaturas: {
        Row: { id: string; usuario_id: string; plano_id: string };
      };
      planos: { Row: { id: string; nome: string; valor: number } };
    };
  };
};

// Clientes
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
export const createSupabaseClient = () =>
  createClient<Database>(supabaseUrl, supabaseAnonKey);
export const createSupabaseAdminClient = () =>
  createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL! || devConfig.supabaseUrl,
    process.env.SUPABASE_SERVICE_ROLE_KEY! || devConfig.supabaseKey
  );

// Aviso em dev
if (
  process.env.NODE_ENV === "development" &&
  (!process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
) {
  console.warn(
    "⚠️ Usando configs de desenvolvimento. Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env para produção."
  );
}

// Reexportar tipos
export type { Types };

/**
 * Verifica/cria bucket chamando a rota API
 */
export const ensureBucketExists = async (
  bucketName: string = "imoveis"
): Promise<boolean> => {
  try {
    const res = await fetch("/api/supabase/create-bucket", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bucketName }),
    });

    if (!res.ok) {
      const err = await res.json();
      console.error("Erro ensureBucketExists:", err.error);
      return false;
    }

    const data = await res.json();
    console.log(data.message);
    return true;
  } catch (error) {
    console.error("Erro ao chamar /api/screatebucket:", error);
    return false;
  }
};

/**
 * Upload de uma imagem
 */
export const uploadImage = async (
  file: File,
  bucket: string = "imoveis",
  path: string = ""
): Promise<{ url: string | null; error: Error | null }> => {
  try {
    const ready = await ensureBucketExists(bucket);
    if (!ready) throw new Error("Bucket não disponível");

    const fileExt = file.name.split(".").pop();
    const fileName = `${path ? path + "/" : ""}${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 15)}.${fileExt}`;

    console.log("Upload iniciando para", fileName);

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, { cacheControl: "3600", upsert: false });

    if (error) throw error;

    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(data.path);

    return { url: publicUrl, error: null };
  } catch (error) {
    console.error("Erro uploadImage:", error);
    return {
      url: null,
      error: error instanceof Error ? error : new Error("Erro desconhecido"),
    };
  }
};

/**
 * Upload de múltiplas imagens
 */
export const uploadMultipleImages = async (
  files: File[],
  bucket: string = "imoveis",
  path: string = ""
): Promise<{ urls: string[]; errors: Error[] }> => {
  const results = await Promise.all(
    files.map((f) => uploadImage(f, bucket, path))
  );
  return {
    urls: results.filter((r) => r.url).map((r) => r.url!) as string[],
    errors: results.filter((r) => r.error).map((r) => r.error!) as Error[],
  };
};
