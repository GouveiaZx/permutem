"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl, supabaseAnonKey } from "../lib/supabase";
import type { Types } from "../lib/supabase";
import { toast } from "react-hot-toast";

type SupabaseContextType = {
  supabase: SupabaseClient;
  planos: Types.Plano[];
  imoveis: Types.Imovel[];
  imoveisDestaque: Types.Imovel[];
  propostas: Types.Proposta[];
  usuarios: Types.Usuario[];
  isLoading: boolean;
  recarregarUsuarios: () => Promise<void>;
  recarregarImoveis: () => Promise<void>;
  recarregarPropostas: () => Promise<void>;
  recarregarPlanos: () => Promise<void>;
  recarregarImoveisDestaque: () => Promise<void>;
  alterarDestaqueImovel: (id: string, destaque: boolean) => Promise<boolean>;
  alterarStatusImovel: (
    id: string,
    status: "ativo" | "inativo" | "vendido" | "permutado"
  ) => Promise<boolean>;
  alterarStatusUsuario: (
    id: string,
    status: "ativo" | "inativo" | "pendente" | "bloqueado"
  ) => Promise<boolean>;
  fetchImoveisUsuario: (userId: string) => Promise<Types.Imovel[]>;
  fetchPropostasRecebidas: (userId: string) => Promise<Types.Proposta[]>;
  fetchPropostasEnviadas: (userId: string) => Promise<Types.Proposta[]>;
  fetchFavoritos: (userId: string) => Promise<Types.Favorito[]>;
  fetchHistoricoPagamentos: (userId: string) => Promise<Types.Pagamento[]>;
  fetchUsuario: (userId: string) => Promise<Types.Usuario | null>;
  fetchAssinaturaUsuario: (userId: string) => Promise<Types.Assinatura | null>;
  criarImovel: (dadosImovel: Partial<Types.Imovel>) => Promise<{
    success: boolean;
    imovel?: Types.Imovel;
    message?: string;
    error?: string;
  }>;
  atualizarImovel: (
    id: string,
    dadosImovel: Partial<Types.Imovel>
  ) => Promise<{
    success: boolean;
    imovel?: Types.Imovel;
    message?: string;
    error?: string;
  }>;
  excluirImovel: (id: string) => Promise<{
    success: boolean;
    message?: string;
    error?: string;
  }>;
};

const SupabaseContext = createContext<SupabaseContextType | undefined>(
  undefined
);

export const SupabaseProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [supabase] = useState<SupabaseClient>(() =>
    createClient(supabaseUrl, supabaseAnonKey)
  );

  const [planos, setPlanos] = useState<Types.Plano[]>([]);
  const [imoveis, setImoveis] = useState<Types.Imovel[]>([]);
  const [imoveisDestaque, setImoveisDestaque] = useState<Types.Imovel[]>([]);
  const [propostas, setPropostas] = useState<Types.Proposta[]>([]);
  const [usuarios, setUsuarios] = useState<Types.Usuario[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Carregamento inicials
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setIsLoading(true);
        await Promise.all([
          recarregarPlanos(),
          recarregarImoveis(),
          recarregarImoveisDestaque(),
        ]);
      } catch (error) {
        console.error("Erro ao carregar dados iniciais:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // Funções de reload
  const recarregarPlanos = async () => {
    try {
      supabase
        .from("planos")
        .select("*")
        .eq("ativo", true)
        .order("ordem", { ascending: true })
        .then(({ data, error }) => {
          if (error) {
            console.error("Erro de conexão:", error);
            toast.error("Falha na conexão com o banco de dados");
          } else {
            setPlanos(data || []);
            console.log("Conexão plano");
            console.log("Conexão bem-sucedida", data);
          }
        });
    } catch (error) {
      console.error("Erro ao carregar planos:", error);
      toast.error("Não foi possível carregar os planos.");
    }
  };

  const recarregarImoveis = async () => {
    try {
      supabase
        .from("imoveis")
        .select("*")
        .order("criado_em", { ascending: false })
        .then(({ data, error }) => {
          if (error) {
            console.error("Erro de conexão:", error);
            toast.error("Falha na conexão com o banco de dados");
          } else {
            setImoveis(data || []);
          }
        });

      // if (error) throw error;
    } catch (error) {
      console.error("Erro ao carregar imóveis:", error);
      toast.error("Não foi possível carregar os imóveis.");
    }
  };

  const recarregarImoveisDestaque = async () => {
    try {
      supabase
        .from("imoveis")
        .select("*")
        .eq("destaque", true)
        .eq("status", "aprovado")
        .order("criado_em", { ascending: false })
        .then(({ data, error }) => {
          if (error) {
            console.error("Erro de conexão:", error);
            toast.error("Falha na conexão com o banco de dados");
          } else {
            setImoveisDestaque(data || []);
          }
        });
    } catch (error) {
      console.error("Erro ao carregar imóveis em destaque:", error);
      toast.error("Não foi possível carregar imóveis em destaque.");
    }
  };

  const recarregarPropostas = async () => {
    try {
      supabase
        .from("propostas")
        .select("*")
        .order("data_criacao", { ascending: false })
        .then(({ data, error }) => {
          if (error) {
            console.error("Erro de conexão:", error);
            toast.error("Falha na conexão com o banco de dados");
          } else {
            setPropostas(data || []);
            console.log("Conexão bem-sucedida", data);
          }
        });
    } catch (error) {
      console.error("Erro ao carregar propostas:", error);
      toast.error("Não foi possível carregar propostas.");
    }
  };

  const recarregarUsuarios = async () => {
    try {
      supabase
        .from("usuarios")
        .select("*")
        .order("criado_em", { ascending: false })
        .then(({ data, error }) => {
          if (error) {
            console.error("Erro de conexão:", error);
            toast.error("Falha na conexão com o banco de dados");
          } else {
            setUsuarios(data || []);
            console.log("Conexão bem-sucedida", data);
          }
        });
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
      toast.error("Erro ao carregar usuários");
    }
  };

  // Funções de alteração
  const alterarDestaqueImovel = async (id: string, destaque: boolean) => {
    try {
      supabase
        .from("imoveis")
        .update({ destaque })
        .eq("id", id)
        .select()
        .single()
        .then(({ data, error }) => {
          if (error) {
            console.error("Erro de conexão:", error);
            toast.error("Falha na conexão com o banco de dados");
          } else {
            setImoveis((prev) => prev.map((i) => (i.id === id ? data : i)));
            setImoveisDestaque((prev) =>
              destaque ? [...prev, data] : prev.filter((i) => i.id !== id)
            );
            console.log("Conexão bem-sucedida", data);
          }
        });

      return true;
    } catch (error) {
      console.error("Erro ao alterar destaque do imóvel:", error);
      toast.error("Não foi possível alterar o destaque do imóvel.");
      return false;
    }
  };

  const alterarStatusImovel = async (
    id: string,
    status: "ativo" | "inativo" | "vendido" | "permutado"
  ) => {
    try {
      supabase
        .from("imoveis")
        .update({ status })
        .eq("id", id)
        .select()
        .single()
        .then(({ data, error }) => {
          if (error) {
            console.error("Erro de conexão:", error);
            toast.error("Falha na conexão com o banco de dados");
          } else {
            setImoveis((prev) => prev.map((i) => (i.id === id ? data : i)));
            console.log("Conexão bem-sucedida", data);
          }
        });

      return true;
    } catch (error) {
      console.error("Erro ao alterar status do imóvel:", error);
      toast.error("Não foi possível alterar o status do imóvel.");
      return false;
    }
  };

  const alterarStatusUsuario = async (
    id: string,
    status: "ativo" | "inativo" | "pendente" | "bloqueado"
  ) => {
    try {
      supabase
        .from("usuarios")
        .update({ status })
        .eq("id", id)
        .select()
        .single()
        .then(({ data, error }) => {
          if (error) {
            console.error("Erro de conexão:", error);
            toast.error("Falha na conexão com o banco de dados");
          } else {
            setUsuarios((prev) => prev.map((u) => (u.id === id ? data : u)));
            console.log("Conexão bem-sucedida", data);
          }
        });

      return true;
    } catch (error) {
      console.error("Erro ao alterar status do usuário:", error);
      toast.error("Não foi possível alterar o status do usuário.");
      return false;
    }
  };

  // Funções de fetch específicas
  const fetchImoveisUsuario = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("imoveis")
        .select("*")
        .eq("usuario_id", userId)
        .order("criado_em", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar imóveis do usuário:", error);
      return [];
    }
  };

  const fetchPropostasRecebidas = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("propostas")
        .select("*")
        .eq("usuario_destion_id", userId)
        .order("data_criacao", { ascending: false });

      if (error) {
        console.error("Erro do Supabase:", error.message);
        return [];
      }

      return data ?? [];
    } catch (error) {
      console.error("Erro ao buscar propostas recebidas:", error);
      return [];
    }
  };

  const fetchPropostasEnviadas = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("propostas")
        .select("*")
        .eq("usuario_origem_id", userId)
        .order("data_criacao", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar propostas enviadas:", error);
      return [];
    }
  };

  const fetchFavoritos = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("favoritos")
        .select("*")
        .eq("usuario_id", userId);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar favoritos:", error);
      return [];
    }
  };

  const fetchHistoricoPagamentos = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("pagamentos")
        .select("*")
        .eq("usuario_id", userId)
        .order("data", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Erro ao buscar histórico de pagamentos:", error);
      return [];
    }
  };

  const fetchUsuario = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", userId)
        .single();
      if (error) throw error;
      return data || null;
    } catch (error) {
      console.error("Erro ao buscar usuário:", error);
      return null;
    }
  };

  const fetchAssinaturaUsuario = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("assinaturas")
        .select("*")
        .eq("usuario_id", userId)
        .single();
      if (error) throw error;
      return data || null;
    } catch (error) {
      console.error("Erro ao buscar assinatura do usuário:", error);
      return null;
    }
  };

  // Funções CRUD de imóveis
  const criarImovel = async (dadosImovel: Partial<Types.Imovel>) => {
    try {
      const { data, error } = await supabase
        .from("imoveis")
        .insert(dadosImovel)
        .select()
        .single();
      if (error) throw error;

      setImoveis((prev) => [data, ...prev]);
      if (data.destaque) setImoveisDestaque((prev) => [data, ...prev]);
      return { success: true, imovel: data };
    } catch (error: any) {
      console.error("Erro ao criar imóvel:", error);
      return { success: false, error: error.message };
    }
  };

  const atualizarImovel = async (
    id: string,
    dadosImovel: Partial<Types.Imovel>
  ) => {
    try {
      const { data, error } = await supabase
        .from("imoveis")
        .update(dadosImovel)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;

      setImoveis((prev) => prev.map((i) => (i.id === id ? data : i)));
      setImoveisDestaque((prev) => {
        if (data.destaque) return prev.map((i) => (i.id === id ? data : i));
        return prev.filter((i) => i.id !== id);
      });

      return { success: true, imovel: data };
    } catch (error: any) {
      console.error("Erro ao atualizar imóvel:", error);
      return { success: false, error: error.message };
    }
  };

  const excluirImovel = async (id: string) => {
    try {
      const { error } = await supabase.from("imoveis").delete().eq("id", id);
      if (error) throw error;

      setImoveis((prev) => prev.filter((i) => i.id !== id));
      setImoveisDestaque((prev) => prev.filter((i) => i.id !== id));

      return { success: true };
    } catch (error: any) {
      console.error("Erro ao excluir imóvel:", error);
      return { success: false, error: error.message };
    }
  };

  return (
    <SupabaseContext.Provider
      value={{
        supabase,
        planos,
        imoveis,
        imoveisDestaque,
        propostas,
        usuarios,
        isLoading,
        recarregarUsuarios,
        recarregarImoveis,
        recarregarPropostas,
        recarregarPlanos,
        recarregarImoveisDestaque,
        alterarDestaqueImovel,
        alterarStatusImovel,
        alterarStatusUsuario,
        fetchImoveisUsuario,
        fetchPropostasRecebidas,
        fetchPropostasEnviadas,
        fetchFavoritos,
        fetchHistoricoPagamentos,
        fetchUsuario,
        fetchAssinaturaUsuario,
        criarImovel,
        atualizarImovel,
        excluirImovel,
      }}
    >
      {children}
    </SupabaseContext.Provider>
  );
};

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (!context)
    throw new Error("useSupabase deve ser usado dentro do SupabaseProvider");
  return context;
};
