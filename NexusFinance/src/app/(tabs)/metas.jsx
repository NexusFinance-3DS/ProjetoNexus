import { AreaTeclado, RolagemFormulario, CampoFormulario } from "../../componentes/LayoutFormulario";
import AbasLista from '../../componentes/AbasLista';
import Paginacao from '../../componentes/Paginacao';
import React, { useCallback, useRef, useState } from 'react';
import { FlatList, Modal, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Icon from '@expo/vector-icons/MaterialIcons';
import BarraNavegacao from "../../componentes/BarraNavegacao";
import { CartaoAnimado, TelaAnimada } from "../../componentes/TelaAnimada";
import { useEstilosApp } from "../../style/style";
import { apiAutenticada, formatarReais } from "../../servicos/financeiro";
function valorParaInput(valor) {
  return Number(valor || 0).toFixed(2).replace('.', ',');
}
function moedaParaNumero(valor) {
  const texto = String(valor ?? '').trim().replace(/\s/g, '').replace(/^R\$/i, '');
  if (!texto) return Number.NaN;
  if (texto.includes(',')) {
    return Number(texto.replace(/\./g, '').replace(',', '.'));
  }

  // A máscara brasileira produz valores inteiros como "R$ 1.000".
  // Nesse caso o ponto é separador de milhar, não casa decimal.
  if (/^\d{1,3}(?:\.\d{3})+$/.test(texto)) {
    return Number(texto.replace(/\./g, ''));
  }
  return Number(texto);
}
const ABAS = ['Em andamento', 'Concluídas', 'Reta final'];
const LIMITE = 5;

function progresso(meta) {
  return meta.objetivo > 0 ? Math.min(meta.atual / meta.objetivo * 100, 100) : 0;
}

function concluida(meta) {
  return meta.status !== 'cancelada' && (meta.status === 'concluida' || progresso(meta) >= 100);
}

export default function Metas() {
  const {
    cores,
    estilosTeclado,
    estilosMetas: estilos,
    estilosCompartilhados
  } = useEstilosApp();
  const travaEnvio = useRef(false);
  const [modalVisivel, setModalVisivel] = useState(false);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [metaSelecionada, setMetaSelecionada] = useState(null);
  const [metaParaExcluir, setMetaParaExcluir] = useState(null);
  const [nomeMeta, setNomeMeta] = useState('');
  const [valorMeta, setValorMeta] = useState('');
  const [valorAtual, setValorAtual] = useState('');
  const lista = useRef(null);
  const [aba, setAba] = useState(ABAS[0]);
  const [pagina, setPagina] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [metas, setMetas] = useState([]);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const carregarMetas = useCallback(async () => {
    try {
      const resposta = await apiAutenticada('/metas');
      setMetas(resposta.metas);
      setErro('');
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setCarregando(false);
    }
  }, []);
  useFocusEffect(useCallback(() => {
    carregarMetas();
  }, [carregarMetas]));
  function limparFormulario() {
    setNomeMeta('');
    setValorMeta('');
    setValorAtual('');
    setMetaSelecionada(null);
    setModoEdicao(false);
  }
  function fecharModal() {
    setModalVisivel(false);
    setErro('');
    limparFormulario();
  }
  function abrirNovaMeta() {
    limparFormulario();
    setErro('');
    setModalVisivel(true);
  }
  function abrirEdicao(item) {
    setMetaSelecionada(item);
    setModoEdicao(true);
    setNomeMeta(item.nome);
    setValorMeta(valorParaInput(item.objetivo));
    setValorAtual(valorParaInput(item.atual));
    setErro('');
    setModalVisivel(true);
  }
  async function salvarMeta() {
    if (travaEnvio.current) return;
    const objetivoNumerico = moedaParaNumero(valorMeta);
    const atualNumerico = valorAtual ? moedaParaNumero(valorAtual) : 0;
    if (!Number.isFinite(objetivoNumerico) || objetivoNumerico <= 0) {
      setErro('Informe um valor válido para a meta.');
      return;
    }
    if (!Number.isFinite(atualNumerico) || atualNumerico < 0) {
      setErro('Informe um valor atual válido.');
      return;
    }
    travaEnvio.current = true;
    setSalvando(true);
    setErro('');
    try {
      const caminho = modoEdicao ? `/metas/${metaSelecionada.id}` : '/metas';
      await apiAutenticada(caminho, {
        method: modoEdicao ? 'PUT' : 'POST',
        body: JSON.stringify({
          nome: nomeMeta,
          objetivo: objetivoNumerico,
          atual: atualNumerico
        })
      });
      fecharModal();
      await carregarMetas();
    } catch (falha) {
      setErro(falha.message);
    } finally {
      travaEnvio.current = false;
      setSalvando(false);
    }
  }
  async function excluirMeta() {
    if (!metaParaExcluir || travaEnvio.current) return;
    travaEnvio.current = true;
    setExcluindo(true);
    setErro('');
    try {
      await apiAutenticada(`/metas/${metaParaExcluir.id}`, {
        method: 'DELETE'
      });
      setMetaParaExcluir(null);
      await carregarMetas();
    } catch (falha) {
      setMetaParaExcluir(null);
      setErro(falha.message);
    } finally {
      travaEnvio.current = false;
      setExcluindo(false);
    }
  }
  const filtradas = metas.filter(meta => {
    if (aba === ABAS[1]) return concluida(meta);
    const emAndamento = meta.status !== 'cancelada' && !concluida(meta);
    if (!emAndamento || aba !== ABAS[2]) return emAndamento;
    const atualEmCentavos = Math.round(meta.atual * 100);
    const objetivoEmCentavos = Math.round(meta.objetivo * 100);
    return atualEmCentavos * 4 > objetivoEmCentavos * 3;
  });
  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / LIMITE));
  const paginaAtual = Math.min(pagina, totalPaginas);

  function mudarPagina(destino) {
    setPagina(destino);
    lista.current?.scrollToOffset({ offset: 0, animated: false });
  }

  function renderizarItem({
    item,
    index
  }) {
    const porcentagem = progresso(item);
    const metaConcluida = concluida(item);
    return <CartaoAnimado style={[estilos.cartao, metaConcluida && estilos.cartaoConcluida]} atraso={80 + index * 60}>
        <View style={estilos.cartaoCabecalho}>
          <Icon name={metaConcluida ? 'check-circle' : 'track-changes'} size={32} color={metaConcluida ? cores.sucesso : cores.primaria} />
          <Text style={estilos.nomeMeta}>{item.nome}</Text>
          <View style={estilos.acoesCartao}>
            <TouchableOpacity style={estilos.botaoAcao} onPress={() => abrirEdicao(item)} accessibilityLabel={`Editar meta ${item.nome}`}>
              <Icon name="edit" size={21} color={cores.primaria} />
            </TouchableOpacity>
            <TouchableOpacity style={estilos.botaoAcao} onPress={() => setMetaParaExcluir(item)} accessibilityLabel={`Excluir meta ${item.nome}`}>
              <Icon name="delete-outline" size={22} color={cores.perigo} />
            </TouchableOpacity>
          </View>
        </View>

        {metaConcluida ? <View style={estilos.concluidaSelo}>
            <Icon name="check" size={17} color={cores.sucesso} />
            <Text style={estilos.concluidaTexto}>Meta concluída</Text>
          </View> : null}

        <View style={estilos.progressoFundo}>
          <View style={[estilos.progressoFill, metaConcluida && estilos.progressoFillConcluida, {
          width: `${porcentagem}%`
        }]} />
        </View>
        <View style={estilos.informacoesLinha}>
          <Text style={estilos.valor}>{formatarReais(item.atual)}</Text>
          <Text style={estilos.valor}>{formatarReais(item.objetivo)}</Text>
        </View>
        <Text style={[estilos.statusMeta, metaConcluida && estilos.statusConcluida]}>
          {metaConcluida ? 'Concluída' : item.status === 'cancelada' ? 'Cancelada' : 'Em andamento'}
        </Text>
        <Text style={[estilos.porcentagem, metaConcluida && estilos.porcentagemConcluida]}>
          {porcentagem.toFixed(0)}%
        </Text>
      </CartaoAnimado>;
  }
  return <TelaAnimada style={estilos.recipiente} atraso={60}>
      {erro && !modalVisivel ? <Text style={estilosCompartilhados.erroTexto}>{erro}</Text> : null}
      <AbasLista style={{ marginBottom: 20 }} opcoes={ABAS} selecionada={aba} aoSelecionar={opcao => {
        setAba(opcao);
        mudarPagina(1);
      }} />
      <FlatList
        ref={lista}
        data={filtradas.slice((paginaAtual - 1) * LIMITE, paginaAtual * LIMITE)}
        contentContainerStyle={estilosCompartilhados.espacamentoInferior150}
        renderItem={renderizarItem}
        keyExtractor={item => String(item.id)}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={<Paginacao pagina={paginaAtual} total={totalPaginas} aoMudar={mudarPagina} />}
        ListEmptyComponent={!carregando && !erro ? <Text style={{ color: cores.textoSecundario, textAlign: 'center', paddingVertical: 18 }}>Nenhuma meta nesta aba.</Text> : null}
      />
      <TouchableOpacity style={estilos.botaoAdicionar} onPress={abrirNovaMeta}>
        <Icon name="add" size={25} color={cores.sobrePrimaria} />
        <Text style={estilos.botaoTexto}>Adicionar Meta</Text>
      </TouchableOpacity>

      <Modal visible={modalVisivel} transparent animationType="fade" onRequestClose={fecharModal}>
        <AreaTeclado modal style={estilosTeclado.desvioArea}>
          <RolagemFormulario contentContainerStyle={[estilos.modalFundo, estilosTeclado.modalRolagemConteudo]} keyboardShouldPersistTaps="handled">
            <CartaoAnimado style={estilos.modal} atraso={30}>
              <Text accessibilityRole="header" style={estilos.modalTitulo}>{modoEdicao ? 'Editar meta' : 'Nova meta'}</Text>
              <Text style={{ color: cores.textoSecundario, fontSize: 14, fontWeight: '600', marginHorizontal: 4, marginBottom: 6 }}>Qual é o nome da meta?</Text>
              <CampoFormulario accessibilityLabel="Nome da meta" style={estilos.campo} maxLength={150} value={nomeMeta} onChangeText={setNomeMeta} />
              <Text style={{ color: cores.textoSecundario, fontSize: 14, fontWeight: '600', marginHorizontal: 4, marginBottom: 6 }}>Qual é o valor da meta?</Text>
              <CampoFormulario accessibilityLabel="Valor da meta" style={estilos.campo} keyboardType="decimal-pad" value={valorMeta} onChangeText={setValorMeta} mask="currency" />
              <Text style={{ color: cores.textoSecundario, fontSize: 14, fontWeight: '600', marginHorizontal: 4, marginBottom: 6 }}>Quanto você já guardou?</Text>
              <CampoFormulario accessibilityLabel="Valor já guardado" style={estilos.campo} keyboardType="decimal-pad" value={valorAtual} onChangeText={setValorAtual} mask="currency" />
              {erro ? <Text style={estilosCompartilhados.erroTexto}>{erro}</Text> : null}
              <View style={estilos.modalBotoes}>
                <TouchableOpacity style={estilos.cancelar} onPress={fecharModal} disabled={salvando}>
                  <Text style={estilos.cancelarTexto}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={estilos.salvar} onPress={salvarMeta} disabled={salvando}>
                  <Text style={estilos.salvarTexto}>
                    {salvando ? 'Salvando...' : modoEdicao ? 'Salvar alterações' : 'Criar meta'}
                  </Text>
                </TouchableOpacity>
              </View>
            </CartaoAnimado>
          </RolagemFormulario>
        </AreaTeclado>
      </Modal>

      <Modal visible={Boolean(metaParaExcluir)} transparent animationType="fade" onRequestClose={() => !excluindo && setMetaParaExcluir(null)}>
        <View style={estilos.modalFundoExcluir}>
          <CartaoAnimado style={estilos.modalExcluir} atraso={30}>
            <View style={estilos.iconeExcluir}>
              <Icon name="delete-outline" size={30} color={cores.perigo} />
            </View>
            <Text accessibilityRole="header" style={estilos.modalTitulo}>Excluir esta meta?</Text>
            <Text style={estilos.textoConfirmacao}>
              A meta “{metaParaExcluir?.nome}” e seu histórico serão removidos.
            </Text>
            <View style={estilos.modalBotoes}>
              <TouchableOpacity style={estilos.salvar} onPress={() => setMetaParaExcluir(null)} disabled={excluindo}>
                <Text style={estilos.salvarTexto}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={estilos.cancelar} onPress={excluirMeta} disabled={excluindo}>
                <Text style={[estilos.cancelarTexto, { color: cores.perigo }]}>{excluindo ? 'Excluindo...' : 'Excluir'}</Text>
              </TouchableOpacity>
            </View>
          </CartaoAnimado>
        </View>
      </Modal>

      <BarraNavegacao />
    </TelaAnimada>;
}

// Gerencia metas financeiras do usuário.
// Permite criar, ajustar valor atual e acompanhar progresso até o objetivo.
// valorParaInput transforma número em texto brasileiro com duas casas.
// moedaParaNumero aceita vírgula, ponto decimal ou separador de milhar brasileiro.
// progresso limita o percentual em 100; concluida identifica meta concluída pelo status ou progresso.
// modalVisivel separa criação/edição; metaParaExcluir controla confirmação de exclusão.
