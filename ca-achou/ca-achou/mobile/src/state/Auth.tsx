/**
 * LOGIN (sessão) — guarda quem está logado e sabe entrar/sair.
 *
 * Uso em qualquer tela:
 *   const { usuario, entrar, sair, setUsuario } = useAuth();
 *
 *  - `usuario`    → os dados da pessoa logada (ou null se ninguém está logado)
 *  - `entrar(r)`  → guarda o token que o servidor devolveu no login/cadastro
 *  - `sair()`     → apaga o token e volta para a tela de login
 *  - `setUsuario` → atualiza os dados depois de editar o perfil/foto
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setAoExpirar, setToken } from '@/lib/api';
import { carregarApiBase } from '@/lib/config';
import { segredo } from '@/lib/storage';
import type { AuthResponse, Usuario } from '@/lib/types';
import { useToast } from './Toast';

interface ValorDoAuth {
  usuario: Usuario | null;
  carregando: boolean; // true enquanto o app confere se já existe um login salvo
  entrar: (resposta: AuthResponse) => Promise<void>;
  sair: () => Promise<void>;
  setUsuario: (u: Usuario) => void;
}

const AuthContext = createContext<ValorDoAuth>({
  usuario: null, carregando: true, entrar: async () => {}, sair: async () => {}, setUsuario: () => {},
});

const CHAVE_TOKEN = 'token';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  const sair = useCallback(async () => {
    setToken(null);
    await segredo.remove(CHAVE_TOKEN);
    setUsuario(null);
  }, []);

  const entrar = useCallback(async (resposta: AuthResponse) => {
    setToken(resposta.token);
    await segredo.set(CHAVE_TOKEN, resposta.token); // "manter conectado"
    setUsuario(resposta.usuario);
  }, []);

  // Ao abrir o app: se existe um token salvo e ele ainda vale, entra direto. Senão, vai ao login.
  useEffect(() => {
    async function retomarSessao() {
      await carregarApiBase();
      const salvo = await segredo.get(CHAVE_TOKEN);
      if (salvo) {
        setToken(salvo);
        try {
          setUsuario(await api.me());
        } catch {
          setToken(null);
          await segredo.remove(CHAVE_TOKEN);
        }
      }
      setCarregando(false);
    }
    retomarSessao();
  }, []);

  // Se o token expirar no meio do uso (o login dura 12 h), volta ao login com um aviso.
  useEffect(() => {
    setAoExpirar(() => {
      sair();
      toast('Sua sessão expirou. Entre novamente.');
    });
    return () => setAoExpirar(null);
  }, [sair, toast]);

  const valor = useMemo(() => ({ usuario, carregando, entrar, sair, setUsuario }), [usuario, carregando, entrar, sair]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
