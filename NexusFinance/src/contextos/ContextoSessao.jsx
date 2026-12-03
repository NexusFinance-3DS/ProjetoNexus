import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { requisicaoApi } from "../servicos/api";
import { obterToken, removerToken, salvarToken } from "../servicos/sessao";
// Contexto global de sessão do aplicativo.
// Restaura o token ao iniciar, consulta o usuário atual e fornece login/logout para todas as telas.
// useSessao lança erro se for usado fora deste provedor, evitando estados de autenticação inválidos.
const ContextoSessao = createContext(null);
export function ProvedorSessao({
  children: filhos
}) {
  const [token, setToken] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  useEffect(() => {
    async function restaurarSessao() {
      try {
        const tokenSalvo = await obterToken();
        if (!tokenSalvo) return;
        const resposta = await requisicaoApi('/auth/sessao', {
          headers: {
            Authorization: `Bearer ${tokenSalvo}`
          }
        });
        setToken(tokenSalvo);
        setUsuario(resposta.usuario);
      } catch (falha) {
        if ([401, 403, 404].includes(falha.status)) await removerToken().catch(() => undefined);
      } finally {
        setCarregando(false);
      }
    }
    restaurarSessao();
  }, []);
  async function iniciarSessao(novoToken, usuarioAuxiliar) {
    await salvarToken(novoToken);
    setToken(novoToken);
    setUsuario(usuarioAuxiliar);
  }
  async function encerrarSessao() {
    await removerToken();
    setToken(null);
    setUsuario(null);
  }
  const valor = useMemo(() => ({
    token,
    usuario,
    carregando,
    autenticado: Boolean(token),
    iniciarSessao,
    encerrarSessao,
    setUsuario
  }), [token, usuario, carregando]);
  return <ContextoSessao.Provider value={valor}>{filhos}</ContextoSessao.Provider>;
}
export function useSessao() {
  const contexto = useContext(ContextoSessao);
  if (!contexto) throw new Error("useSessao deve ser usado dentro de ProvedorSessao.");
  return contexto;
}
