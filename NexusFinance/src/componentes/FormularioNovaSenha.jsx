import { AreaTeclado, RolagemFormulario, CampoFormulario } from "./LayoutFormulario";
import { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Redirect, router } from 'expo-router';
import { CartaoAnimado, TelaAnimada } from "./TelaAnimada";
import { requisicaoApi } from "../servicos/api";
import { limparRecuperacaoPendente, obterRecuperacaoPendente } from "../servicos/fluxoAutenticacao";
import { erroSenha } from "../servicos/validacoes";
import { useEstilosApp } from "../style/style";
import { useSessao } from "../contextos/ContextoSessao";
// Formulário reutilizado para criação ou alteração de senha.
// Mantém visibilidade dos campos, valida correspondência e requisitos e informa erros da API.
export default function FormularioNovaSenha({ alteracao = false }) {
  const { iniciarSessao } = useSessao();
  const recuperacao = obterRecuperacaoPendente();
  const {
    cores,
    estilosTeclado,
    estilosNovaSenha: estilos
  } = useEstilosApp();
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const alterarSenha = async () => {
    if (carregando) return;
    if (!recuperacao) return setErro('Valide o código de recuperação novamente.');
    const mensagemSenha = erroSenha(senha);
    if (mensagemSenha) return setErro(mensagemSenha);
    if (senha !== confirmarSenha) return setErro('As senhas não coincidem.');
    setCarregando(true);
    setErro('');
    try {
      const resposta = await requisicaoApi('/auth/nova-senha', {
        method: 'POST',
        body: JSON.stringify({
          ...recuperacao,
          senha,
          confirmarSenha
        })
      });
      if (!resposta?.token || !resposta?.usuario) throw new Error('Senha alterada, mas não foi possível iniciar sua sessão.');
      await iniciarSessao(resposta.token, resposta.usuario);
      limparRecuperacaoPendente();
      router.replace('/inicial');
    } catch (falha) {
      setErro(falha.message || 'Não foi possível alterar a senha.');
    } finally {
      setCarregando(false);
    }
  };
  if (!recuperacao) return <Redirect href="/auth/recuperarSenha" />;

  return <>
    <TelaAnimada larguraMaxima={560} style={estilos.recipiente} atraso={60}>
      <AreaTeclado style={estilosTeclado.desvioArea}>
        <RolagemFormulario contentContainerStyle={estilosTeclado.centralizadoRolagemConteudo} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <CartaoAnimado style={estilos.conteudo} atraso={80}>
            <Text style={estilos.descricao}>{alteracao ? 'Altere sua senha para proteger sua conta.' : 'Crie uma nova senha para acessar sua conta.'}</Text>

            <Text style={estilos.rotulo}>Nova senha</Text>

            <CampoFormulario style={estilos.campo} placeholder="Digite sua nova senha" placeholderTextColor={cores.textoIndicativo} secureTextEntry value={senha} onChangeText={setSenha} editable={!carregando} />

            <Text style={estilos.rotulo}>Confirmar senha</Text>

            <CampoFormulario style={estilos.campo} placeholder="Confirme sua nova senha" placeholderTextColor={cores.textoIndicativo} secureTextEntry value={confirmarSenha} onChangeText={setConfirmarSenha} editable={!carregando} />

            {erro ? <Text style={estilos.erro} accessibilityLiveRegion="polite">{erro}</Text> : null}

            <TouchableOpacity style={estilos.botao} onPress={alterarSenha} disabled={carregando} accessibilityRole="button">
              <Text style={estilos.botaoTexto}>{carregando ? 'Salvando...' : alteracao ? 'Alterar senha' : 'Salvar senha'}</Text>
            </TouchableOpacity>
          </CartaoAnimado>
        </RolagemFormulario>
      </AreaTeclado>
    </TelaAnimada>

    </>;
}

// senha: campo atual; confirmarSenha: confirmação digitada.
// erro: mensagem exibida ao usuário; carregando: evita submissões simultâneas.
// Após a API responder, atualizar a sessão e abrir a área autenticada sem passar pelo login.
// alterarSenha valida recuperação, força senha segura e confirma igualdade antes da API.
