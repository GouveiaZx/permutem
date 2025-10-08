"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabase";
import type { User, Session } from "@supabase/supabase-js";
import type { Usuario } from "@/app/lib/types";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userProfile: Usuario | null;
  loading: boolean;
  isLoading: boolean;
  isPlanoAtivo: boolean;
  signUp: (
    email: string,
    password: string,
    userData: Partial<Usuario>
  ) => Promise<{ error: Error | null; data: any }>;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: Error | null; data: any }>;
  signInWithProvider: (
    provider: "google" | "facebook" | "apple"
  ) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null; data: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlanoAtivo, setIsPlanoAtivo] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        setSession(session);
        setUser(session.user);

        console.log("session ===", session.user);

        if (session.user) {
          const { data, error } = await supabase
            .from("usuarios")
            .select("*")
            .eq("auth_id", session.user.id)
            .single();

          if (data && !error) {
            console.log("profile ===", data);
            setUserProfile(data as Usuario);
          }
        }
      }

      setLoading(false);
    };

    initializeAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_, session) => {
        setSession(session);
        setUser(session?.user || null);

        if (session?.user) {
          const { data } = await supabase
            .from("usuarios")
            .select("*")
            .eq("auth_id", session.user.id)
            .single();

          if (data) {
            console.log("entrou rico");
            setUserProfile(data as Usuario);
          } else {
            const fullName = session.user.user_metadata.full_name || "";
            const [primeiro_nome, ...rest] = fullName.split(" ");
            const ultimo_nome = rest.join(" ");
            const avatar_url = session.user.user_metadata.avatar_url;
           

            // Se não existe, podemos criar o perfil automaticamente com valores padrão
            const { data: newUser } = await supabase
              .from("usuarios")
              .insert({
                auth_id: session.user.id,
                email: session.user.email,
                primeiro_nome,
                ultimo_nome,
                tipo_usuario: "proprietario",
                foto_perfil: avatar_url,
              })
              .select()
              .single();

            setUserProfile(newUser as Usuario);
          }
        } else {
          setUserProfile(null);
        }

        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Cadastro com email/senha
  const signUp = async (
    email: string,
    password: string,
    userData: Partial<Usuario>
  ) => {
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // Usa um redirect válido para confirmar email se precisar
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: {
          primeiro_nome: userData.primeiro_nome || "",
          ultimo_nome: userData.ultimo_nome || "",
          tipo_usuario: userData.tipo_usuario || "proprietario",
        },
      },
    });

    if (!error && data.user) {
      await supabase.from("usuarios").insert({
        auth_id: data.user.id,
        email,
        primeiro_nome: userData.primeiro_nome || "",
        ultimo_nome: userData.ultimo_nome || "",
        tipo_usuario: userData.tipo_usuario || "proprietario",
      });
    }

    console.log("insercao bem sucedida");

    setLoading(false);
    console.log("deu erro no usuarios==", error);

    return { data, error };
  };

  // Login com email/senha
  const signIn = async (email: string, password: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    return { data, error };
  };

  // Login com Google/Facebook/Apple
  const signInWithProvider = async (
    provider: "google" | "facebook" | "apple"
  ) => {
    const redirectUrl = `${window.location.origin}/dashboard`;

    console.log("Redirect URL usada:", redirectUrl);

    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: redirectUrl, // página final
      },
    });
  };

  // Logout
  const signOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("userFvoritos")
    localStorage.removeItem("sb-kuzbcvvteonslmnkvvug-auth-token")
    localStorage.removeItem("localImageCache")
    router.push("/");
  };

  // Resetar senha
  const resetPassword = async (email: string) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
    return { data, error };
  };

  const value = {
    user,
    session,
    userProfile,
    loading,
    isLoading: loading,
    isPlanoAtivo,
    signUp,
    signIn,
    signInWithProvider,
    signOut,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
}
