import AbasLista from '../../componentes/AbasLista';
import Paginacao from '../../componentes/Paginacao';
import CampoData from '../../componentes/CampoData';
import { dataParaIso, formatarEntradaData } from '../../servicos/entradaData.mjs';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, ScrollView, Switch, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import BarraNavegacao from "../../componentes/BarraNavegacao";
import { CartaoAnimado, TelaAnimada } from "../../componentes/TelaAnimada";
import { useEstilosApp } from "../../style/style";
import { apiAutenticada, formatarReais, formatarData, hoje } from "../../servicos/financeiro";
import { CampoFormulario } from '../../componentes/LayoutFormulario';
import Icon from '@expo/vector-icons/MaterialIcons';
import { AnexoTransacao, SeletorOpcao, SeletoresTransacao } from '../../componentes/OpcoesTransacao';
import * as DocumentPicker from 'expo-document-picker';
import { abrirAnexo } from '../../servicos/arquivos';

const LIMITE = 10;
const ABAS = ['Geral', 'Receitas', 'Despesas'];
const SEM_PERIODO = { inicio: '', fim: '' };
const rascunhoLancamento = item => ({ descricao: item.descricao, valor: Number(item.valor).toFixed(2).replace('.', ','), data: formatarEntradaData(item.data), status: item.status, observacao: item.observacao || '', categoriaId: item.categoriaId, tipoContaId: item.tipoContaId, recorrente: Boolean(item.recorrente) });

function periodoRapido(atual) {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = hoje.getMonth() + (atual ? 1 : 0);
  const formatar = data => [String(data.getDate()).padStart(2, '0'), String(data.getMonth() + 1).padStart(2, '0'), data.getFullYear()].join('/');
  return {
    inicio: formatar(new Date(ano, mes - 1, 1)),
    fim: formatar(new Date(ano, mes, 0)),
  };
}

function OpcoesFiltro({ opcoes, selecionado, aoSelecionar, cores }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
      {opcoes.map(({ valor, rotulo }) => {
        const ativo = selecionado === valor;
        return (
          <TouchableOpacity
            key={valor}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
            onPress={() => aoSelecionar(valor)}
            style={{
              minHeight: 44,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1.5,
              borderColor: ativo ? cores.primaria : cores.borda,
              borderRadius: 999,
              paddingHorizontal: 16,
              paddingVertical: 9,
              backgroundColor: ativo ? cores.primaria : 'transparent',
            }}
          >
            <Text style={{ color: ativo ? cores.sobrePrimaria : cores.textoPrincipal, fontSize: 14, fontWeight: '600' }}>
              {rotulo}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function FluxoFinanceiro() {
  const { width: larguraTela } = useWindowDimensions();
  const margens = useSafeAreaInsets();
  const rolagemDetalhe = useRef(null);
  const travaEdicao = useRef(false);
  const pedidoDetalhe = useRef(0);
  const {
    cores,
    estilosFluxoFinanceiro: estilos,
    estilosNovaReceita: estilosReceita,
    estilosCompartilhados
  } = useEstilosApp();
  const [filtroAberto, setFiltroAberto] = useState(false);
  const [statusFiltro, setStatusFiltro] = useState('Todos');
  const [statusRascunho, setStatusRascunho] = useState('Todos');
  const {
    aba
  } = useLocalSearchParams();
  const estaEmFoco = useIsFocused();
  const [abaSelecionada, setAbaSelecionada] = useState(aba || 'Geral');
  const [transacoes, setTransacoes] = useState([]);
  const [contaFiltro, setContaFiltro] = useState('Todos');
  const [contaRascunho, setContaRascunho] = useState('Todos');
  const [periodo, setPeriodo] = useState(SEM_PERIODO);
  const [erroPeriodo, setErroPeriodo] = useState('');
  const [pagina, setPagina] = useState(1);
  const rolagem = useRef(null);
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todos');
  const [categoriaRascunho, setCategoriaRascunho] = useState('Todos');
  const [categoriasCatalogo, setCategoriasCatalogo] = useState([]);
  const [carregandoCategorias, setCarregandoCategorias] = useState(false);
  const [erroCategorias, setErroCategorias] = useState('');
  const [tipoOutrosAberto, setTipoOutrosAberto] = useState(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [confirmando, setConfirmando] = useState(null);
  const [revisao, setRevisao] = useState(0);
  const travaConfirmacao = useRef(false);
  const recarregar = useCallback(() => setRevisao(valor => valor + 1), []);
  const [detalhe, setDetalhe] = useState(null);
  const [editando, setEditando] = useState(false);
  const [confirmacaoExclusao, setConfirmacaoExclusao] = useState(false);
  const [excluindoLancamento, setExcluindoLancamento] = useState(false);
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);
  const [erroEdicao, setErroEdicao] = useState('');
  const [erroOpcoesEdicao, setErroOpcoesEdicao] = useState('');
  const [destinoDescarte, setDestinoDescarte] = useState(null);
  const [mensagemEdicao, setMensagemEdicao] = useState('');
  const [opcoesEdicao, setOpcoesEdicao] = useState({ categorias: [], tiposConta: [] });
  const [carregandoOpcoesEdicao, setCarregandoOpcoesEdicao] = useState(false);
  const [metasEdicao, setMetasEdicao] = useState([]);
  const [carregandoMetasEdicao, setCarregandoMetasEdicao] = useState(false);
  const [erroMetasEdicao, setErroMetasEdicao] = useState('');
  const [enviarParaMetaEdicao, setEnviarParaMetaEdicao] = useState(false);
  const [metaIdEdicao, setMetaIdEdicao] = useState('');
  const [arquivoEdicao, setArquivoEdicao] = useState(null);
  const [erroArquivoEdicao, setErroArquivoEdicao] = useState('');
  const [edicao, setEdicao] = useState(null);
  const [periodoRascunho, setPeriodoRascunho] = useState(SEM_PERIODO);
  const [erroAnexo, setErroAnexo] = useState('');
  const [abrindoAnexo, setAbrindoAnexo] = useState(null);
  useEffect(() => {
    if (ABAS.includes(aba)) {
      setAbaSelecionada(aba);
      setPagina(1);
    }
  }, [aba]);
  useEffect(() => {
    if (!estaEmFoco) return undefined;
    let ativo = true;
    setCarregando(true);
    apiAutenticada('/financeiro/transacoes').then(resposta => {
      if (ativo) {
        setTransacoes(resposta.transacoes);
        setErro('');
      }
    }).catch(falha => ativo && setErro(falha.message)).finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, [estaEmFoco, revisao]);
  async function visualizarAnexo(anexo) {
    if (!anexo || abrindoAnexo) return;
    setAbrindoAnexo(anexo.id);
    setErroAnexo('');
    try {
      await abrirAnexo(anexo);
    } catch (falha) {
      setErroAnexo(falha.message || 'Não foi possível abrir o anexo.');
    } finally {
      setAbrindoAnexo(null);
    }
  }
  async function confirmar(item) {
    if (travaConfirmacao.current) return;
    travaConfirmacao.current = true;
    setConfirmando(item.id);
    setErro('');
    try {
      const resposta = await apiAutenticada('/financeiro/transacoes/' + item.id + '/confirmar', {
        method: 'PATCH'
      });
      const novoStatus = resposta.status;
      setTransacoes(itens => itens.map(t => t.id === item.id ? {
        ...t,
        status: novoStatus,
        podeConfirmar: novoStatus === 'Pendente'
      } : t));
    } catch (falha) {
      setErro(falha.message);
    } finally {
      travaConfirmacao.current = false;
      setConfirmando(null);
    }
  }
  async function carregarOpcoesEdicaoPara(tipoLancamento) {
    const pedido = pedidoDetalhe.current;
    setCarregandoOpcoesEdicao(true);
    setErroOpcoesEdicao('');
    try {
      const tipoApi = tipoLancamento === 'Receitas' ? 'Receita' : 'Despesa';
      const resposta = await apiAutenticada(`/financeiro/opcoes?tipo=${encodeURIComponent(tipoApi)}`);
      if (pedido === pedidoDetalhe.current) setOpcoesEdicao(resposta);
    } catch (falha) {
      if (pedido === pedidoDetalhe.current) setErroOpcoesEdicao(falha.message || 'Não foi possível carregar opções de edição.');
    } finally {
      if (pedido === pedidoDetalhe.current) setCarregandoOpcoesEdicao(false);
    }
  }
  async function abrirDetalhes(item) {
    pedidoDetalhe.current += 1;
    setDestinoDescarte(null); setMensagemEdicao(''); setOpcoesEdicao({ categorias: [], tiposConta: [] }); setMetasEdicao([]);
    setErroAnexo(''); setDetalhe(item); setEditando(false); setErroEdicao(''); setConfirmacaoExclusao(false);
    setEdicao(rascunhoLancamento(item));
    setEnviarParaMetaEdicao(Boolean(item.metaId));
    setMetaIdEdicao(item.metaId || '');
    setArquivoEdicao(null);
    setErroArquivoEdicao('');
    setErroMetasEdicao('');
    await Promise.all([
      carregarOpcoesEdicaoPara(item.tipo),
      item.metaId ? carregarMetasEdicao(item.metaId) : Promise.resolve(),
    ]);
  }
  const temAlteracoes = Boolean(detalhe && edicao && (
    JSON.stringify(edicao) !== JSON.stringify(rascunhoLancamento(detalhe)) || arquivoEdicao ||
    enviarParaMetaEdicao !== Boolean(detalhe.metaId) || String(metaIdEdicao) !== String(detalhe.metaId || '')
  ));
  function sairDaEdicao(destino) {
    setDestinoDescarte(null); setEditando(false); setErroEdicao(''); setErroArquivoEdicao(''); setArquivoEdicao(null);
    setConfirmacaoExclusao(false);
    if (destino === 'fechar') { pedidoDetalhe.current += 1; setDetalhe(null); }
    else if (detalhe) { setEdicao(rascunhoLancamento(detalhe)); setEnviarParaMetaEdicao(Boolean(detalhe.metaId)); setMetaIdEdicao(detalhe.metaId || ''); }
  }
  function solicitarSaida(destino) {
    if (travaEdicao.current || salvandoEdicao || excluindoLancamento) return;
    if (editando && temAlteracoes) { setDestinoDescarte(destino); return; }
    sairDaEdicao(destino);
  }
  function fecharDetalhes() { solicitarSaida('fechar'); }
  function iniciarEdicao() { setMensagemEdicao(''); setEditando(true); setConfirmacaoExclusao(false); rolagemDetalhe.current?.scrollTo({ y: 0, animated: false }); }
  async function carregarMetasEdicao(metaAtual = metaIdEdicao) {
    const pedido = pedidoDetalhe.current;
    setCarregandoMetasEdicao(true);
    setErroMetasEdicao('');
    try {
      const resposta = await apiAutenticada('/metas');
      if (pedido === pedidoDetalhe.current) setMetasEdicao((resposta.metas || []).filter(meta => meta.status === 'em_andamento' || String(meta.id) === String(metaAtual)));
    } catch (falha) {
      if (pedido === pedidoDetalhe.current) setErroMetasEdicao(falha.message || 'Não foi possível carregar as metas.');
    } finally {
      if (pedido === pedidoDetalhe.current) setCarregandoMetasEdicao(false);
    }
  }
  async function alterarEnvioParaMetaEdicao(ativo) {
    setEnviarParaMetaEdicao(ativo);
    setErroMetasEdicao('');
    if (!ativo) {
      setMetaIdEdicao('');
      return;
    }
    if (!metasEdicao.length) await carregarMetasEdicao();
  }
  async function selecionarArquivoEdicao() {
    setErroArquivoEdicao('');
    try {
      const resultado = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/png', 'image/jpeg'], multiple: false, copyToCacheDirectory: true });
      if (resultado.canceled) return;
      const selecionado = resultado.assets[0];
      if (selecionado.size === 0) throw new Error('O arquivo está vazio.');
      if (selecionado.size > 10 * 1024 * 1024) throw new Error('Escolha um arquivo de até 10 MB.');
      setArquivoEdicao(selecionado);
    } catch (falha) {
      setErroArquivoEdicao(falha.message || 'Não foi possível selecionar o arquivo.');
    }
  }
  function prepararAtualizacaoEdicao(dados) {
    if (!arquivoEdicao) return JSON.stringify(dados);
    const formulario = new FormData();
    Object.entries(dados).forEach(([chave, valor]) => formulario.append(chave, String(valor ?? '')));
    if (Platform.OS === 'web') {
      formulario.append('arquivo', arquivoEdicao.file, arquivoEdicao.name);
    } else {
      formulario.append('arquivo', { uri: arquivoEdicao.uri, name: arquivoEdicao.name, type: arquivoEdicao.mimeType || 'application/octet-stream' });
    }
    return formulario;
  }
  async function salvarEdicao() {
    if (!detalhe || !edicao || salvandoEdicao || travaEdicao.current || !temAlteracoes) return;
    if (carregandoOpcoesEdicao || erroOpcoesEdicao || !edicao.categoriaId || !edicao.tipoContaId) return setErroEdicao('Carregue e selecione a categoria e o tipo de conta antes de salvar.');
    const dataIso = dataParaIso(edicao.data); const valor = moedaParaNumero(edicao.valor);
    if (edicao.descricao.trim().length < 2 || edicao.descricao.trim().length > 255) return setErroEdicao('A descrição deve ter entre 2 e 255 caracteres.');
    if (!Number.isFinite(valor) || valor <= 0 || valor > 9999999999.99) return setErroEdicao('Informe um valor válido de até R$ 9.999.999.999,99.');
    if (!dataIso) return setErroEdicao('Informe uma data válida no formato DD/MM/AAAA.');
    if (enviarParaMetaEdicao && detalhe.tipo !== 'Receitas') return setErroEdicao('Somente receitas podem ser enviadas para uma meta.');
    if (enviarParaMetaEdicao && !metaIdEdicao) return setErroEdicao('Selecione uma meta para receber esta receita.');
    if (enviarParaMetaEdicao && edicao.status !== 'Confirmada') return setErroEdicao('A receita precisa estar confirmada para ser enviada para uma meta.');
    if (enviarParaMetaEdicao && dataIso > hoje()) return setErroEdicao('Receitas futuras não podem ser enviadas para uma meta.');
    travaEdicao.current = true;
    setSalvandoEdicao(true); setErroEdicao('');
    try {
      const resposta = await apiAutenticada(`/financeiro/transacoes/${detalhe.id}`, { method: 'PUT', body: prepararAtualizacaoEdicao({ ...edicao, valor, data: dataIso, recorrente: Boolean(edicao.recorrente), metaId: enviarParaMetaEdicao ? metaIdEdicao : '' }) });
      const tipoConta = opcoesEdicao.tiposConta.find(opcao => String(opcao.id) === String(edicao.tipoContaId))?.nome || detalhe.tipoConta;
      const atualizado = { ...detalhe, ...edicao, descricao: edicao.descricao.trim(), valor, data: dataIso, futura: dataIso > hoje(), observacao: edicao.observacao.trim(), categoria: opcoesEdicao.categorias.find(opcao => String(opcao.id) === String(edicao.categoriaId))?.nome || detalhe.categoria, tipoConta, conta: String(edicao.tipoContaId) === String(detalhe.tipoContaId) ? detalhe.conta : tipoConta, metaId: enviarParaMetaEdicao ? metaIdEdicao : '', podeConfirmar: edicao.status === 'Pendente', anexos: [...(detalhe.anexos || []), ...(resposta.anexo ? [{ ...resposta.anexo, id: String(resposta.anexo.id), url: `/financeiro/anexos/${resposta.anexo.id}` }] : [])] };
      setTransacoes(itens => itens.map(item => item.id === detalhe.id ? atualizado : item));
      setRevisao(valorAnterior => valorAnterior + 1);
      setDetalhe(atualizado); setEdicao(rascunhoLancamento(atualizado)); setArquivoEdicao(null); setEditando(false); setMensagemEdicao('Alterações salvas com sucesso.');
      rolagemDetalhe.current?.scrollTo({ y: 0, animated: false });
    } catch (falha) { setErroEdicao(falha.message || 'Não foi possível atualizar o lançamento.'); } finally { travaEdicao.current = false; setSalvandoEdicao(false); }
  }
  async function excluirLancamento() {
    if (!detalhe || excluindoLancamento) return;
    setExcluindoLancamento(true);
    setErroEdicao('');
    try {
      await apiAutenticada(`/financeiro/transacoes/${detalhe.id}`, { method: 'DELETE' });
      setTransacoes(itens => itens.filter(item => item.id !== detalhe.id));
      setRevisao(valor => valor + 1);
      setDetalhe(null);
      setEditando(false);
      setConfirmacaoExclusao(false);
    } catch (falha) {
      setErroEdicao(falha.message || 'Não foi possível excluir o lançamento.');
    } finally {
      setExcluindoLancamento(false);
    }
  }
  async function criarCategoriaEdicao(nome) {
    const tipo = detalhe?.tipo === 'Receitas' ? 'Receita' : 'Despesa';
    const resposta = await apiAutenticada('/financeiro/categorias', {
      method: 'POST',
      body: JSON.stringify({ tipo, nome })
    });
    setOpcoesEdicao(atual => ({
      ...atual,
      categorias: [...atual.categorias.filter(categoria => categoria.id !== resposta.categoria.id), resposta.categoria]
    }));
    setEdicao(atual => atual ? ({ ...atual, categoriaId: resposta.categoria.id }) : atual);
  }
  const opcoesFormularioEdicao = {
    categorias: opcoesEdicao.categorias,
    tiposConta: opcoesEdicao.tiposConta,
    categoriaId: edicao?.categoriaId || '',
    tipoContaId: edicao?.tipoContaId || '',
    setCategoriaId: categoriaId => setEdicao(atual => ({ ...atual, categoriaId })),
    setTipoContaId: tipoContaId => setEdicao(atual => ({ ...atual, tipoContaId })),
    carregando: carregandoOpcoesEdicao,
    erroOpcoes: erroOpcoesEdicao,
    carregar: () => carregarOpcoesEdicaoPara(detalhe?.tipo),
    criarCategoria: criarCategoriaEdicao,
  };
  const categoriasPorTipo = useMemo(() => {
    const tipos = ['Receitas', 'Despesas'];
    return Object.fromEntries(tipos.map(tipo => {
      const nomes = [
        ...categoriasCatalogo.filter(item => item.tipo === tipo).map(item => item.nome),
        ...transacoes.filter(item => item.tipo === tipo).map(item => item.categoria),
      ];
      return [tipo, [...new Set(nomes.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'))];
    }));
  }, [categoriasCatalogo, transacoes]);
  const categoriasPrincipaisPorTipo = useMemo(() => {
    const preferidas = {
      Receitas: ['Salário', 'Freelance', 'Investimentos', 'Presentes'],
      Despesas: ['Alimentação', 'Moradia', 'Transporte', 'Saúde'],
    };
    return Object.fromEntries(['Receitas', 'Despesas'].map(tipo => {
      const contagem = transacoes.filter(item => item.tipo === tipo && item.categoria)
        .reduce((mapa, item) => mapa.set(item.categoria, (mapa.get(item.categoria) || 0) + 1), new Map());
      const frequentes = [...contagem].sort((a, b) => b[1] - a[1]).map(([nome]) => nome);
      return [tipo, [...new Set([...preferidas[tipo], ...frequentes])]
        .filter(nome => categoriasPorTipo[tipo].includes(nome)).slice(0, 4)];
    }));
  }, [categoriasPorTipo, transacoes]);
  const tiposCategoriaExibidos = abaSelecionada === 'Geral' ? ['Receitas', 'Despesas'] : [abaSelecionada];
  const contasDisponiveis = useMemo(() => [...new Set(
    transacoes.map(item => item.tipoConta).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b, 'pt-BR')), [transacoes]);
  const filtrosAtivos = [statusFiltro !== 'Todos', contaFiltro !== 'Todos', Boolean(periodo.inicio || periodo.fim), categoriaFiltro !== 'Todos'].filter(Boolean).length;

  function abrirFiltros() {
    setStatusRascunho(statusFiltro);
    setContaRascunho(contaFiltro);
    setPeriodoRascunho({ inicio: formatarEntradaData(periodo.inicio), fim: formatarEntradaData(periodo.fim) });
    setErroPeriodo('');
    setCategoriaRascunho(categoriaFiltro);
    const [tipoSelecionado, nomeSelecionado] = categoriaFiltro.split('::');
    setTipoOutrosAberto(categoriaFiltro !== 'Todos' && !categoriasPrincipaisPorTipo[tipoSelecionado]?.includes(nomeSelecionado) ? tipoSelecionado : null);
    setErroCategorias('');
    setFiltroAberto(true);
    const tipos = abaSelecionada === 'Geral'
      ? ['Receita', 'Despesa']
      : [abaSelecionada === 'Receitas' ? 'Receita' : 'Despesa'];
    setCarregandoCategorias(true);
    Promise.all(tipos.map(tipo => apiAutenticada(`/financeiro/opcoes?tipo=${encodeURIComponent(tipo)}`)))
      .then(respostas => {
        const categorias = respostas.flatMap((resposta, indice) =>
          resposta.categorias.map(categoria => ({
            nome: categoria.nome,
            tipo: tipos[indice] === 'Receita' ? 'Receitas' : 'Despesas',
          }))
        );
        setCategoriasCatalogo(categorias);
      })
      .catch(falha => setErroCategorias(falha.message || 'Não foi possível carregar as categorias.'))
      .finally(() => setCarregandoCategorias(false));
  }

  function mudarPagina(destino) {
    setPagina(destino);
    rolagem.current?.scrollTo({ y: 0, animated: false });
  }

  function aplicarFiltros() {
    const inicio = dataParaIso(periodoRascunho.inicio);
    const fim = dataParaIso(periodoRascunho.fim);
    if ((periodoRascunho.inicio && !inicio) || (periodoRascunho.fim && !fim)) {
      setErroPeriodo('Informe uma data válida no formato DD/MM/AAAA.');
      return;
    }
    if (inicio && fim && inicio > fim) {
      setErroPeriodo('A data inicial deve ser anterior ou igual à data final.');
      return;
    }
    mudarPagina(1);
    setStatusFiltro(statusRascunho);
    setContaFiltro(contaRascunho);
    setPeriodo({ inicio, fim });
    setCategoriaFiltro(categoriaRascunho);
    setFiltroAberto(false);
  }

  function selecionarCategoria(tipo, nome) {
    setCategoriaRascunho(`${tipo}::${nome}`);
  }

  function selecionarTodasCategorias() {
    setCategoriaRascunho('Todos');
    setTipoOutrosAberto(null);
  }

  function limparFiltros() {
    setStatusFiltro('Todos');
    setStatusRascunho('Todos');
    setContaFiltro('Todos');
    setContaRascunho('Todos');
    setPeriodo(SEM_PERIODO);
    setPeriodoRascunho(SEM_PERIODO);
    setCategoriaRascunho('Todos');
    setTipoOutrosAberto(null);
    setFiltroAberto(false);
  }

  const transacoesFiltradas = useMemo(() => {
    return transacoes.filter(item => {
      const tipoCorresponde =
        abaSelecionada === 'Geral' || item.tipo === abaSelecionada;

      const statusCorresponde =
        statusFiltro === 'Todos' ||
        (statusFiltro === 'Confirmada' && item.status === 'Confirmada') ||
        (statusFiltro === 'Pendente' && situacaoExibida(item, hoje()) === 'Pendente') ||
        (statusFiltro === 'Agendada' && situacaoExibida(item, hoje()) === 'Agendada') ||
        (statusFiltro === 'Atrasada' && situacaoExibida(item, hoje()) === 'Atrasada');

      const contaCorresponde =
        contaFiltro === 'Todos' || item.tipoConta === contaFiltro;

      const data = String(item.data).slice(0, 10);
      const periodoCorresponde = (!periodo.inicio || data >= periodo.inicio) &&
        (!periodo.fim || data <= periodo.fim);

      const categoriaCorresponde = categoriaFiltro === 'Todos' ||
        `${item.tipo}::${item.categoria}` === categoriaFiltro;

      return tipoCorresponde && statusCorresponde && contaCorresponde && periodoCorresponde && categoriaCorresponde;
    });
  }, [abaSelecionada, statusFiltro, contaFiltro, periodo, categoriaFiltro, transacoes]);

  const totalPaginas = Math.max(1, Math.ceil(transacoesFiltradas.length / LIMITE));
  const paginaAtual = Math.min(pagina, totalPaginas);

  const gruposMes = useMemo(() => {
    const grupos = new Map();
    for (const item of transacoesFiltradas.slice((paginaAtual - 1) * LIMITE, paginaAtual * LIMITE)) {
      const chave = String(item.data).slice(0, 7);
      if (!grupos.has(chave)) grupos.set(chave, []);
      grupos.get(chave).push(item);
    }
    return [...grupos.entries()];
  }, [transacoesFiltradas, paginaAtual]);
  function nomeMes(chave) {
    const [ano, mes] = chave.split('-').map(Number);
    const nome = new Date(ano, mes - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return capitalizarPrimeiraLetra(nome);
  }
  return <TelaAnimada style={estilos.recipiente} atraso={60}>
    <ScrollView ref={rolagem} showsVerticalScrollIndicator={false} contentContainerStyle={estilosCompartilhados.espacamentoInferior120}>
      <AbasLista opcoes={ABAS} selecionada={abaSelecionada} aoSelecionar={opcao => {
        setAbaSelecionada(opcao);
        mudarPagina(1);
      }} />


      <CartaoAnimado style={estilos.dados} atraso={220}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={estilos.dadosTitulo}>
            {abaSelecionada === 'Geral' ? 'Movimentações' : abaSelecionada}
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Abrir filtros de movimentações"
            onPress={abrirFiltros}
            style={estilos.botaoFiltro}
          >
            <Text style={estilos.textoFiltro}>{filtrosAtivos ? `Filtrar · ${filtrosAtivos}` : 'Filtrar'}</Text>
          </TouchableOpacity>
        </View>
        {erro ? <View><Text accessibilityRole="alert" style={estilos.dadosTexto}>{erro}</Text><TouchableOpacity accessibilityRole="button" onPress={recarregar} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: cores.textoLink }}>Tentar novamente</Text></TouchableOpacity></View> : null}
        {carregando ? <ActivityIndicator accessibilityLabel="Carregando transações" color={cores.primaria} /> : null}
        {gruposMes.map(([mes, itens]) => <View key={mes}>
          <Text accessibilityRole="header" style={{ alignSelf: 'flex-start', color: cores.textoPrincipal, fontSize: 14, fontWeight: '800', marginTop: 12, marginBottom: 8, backgroundColor: cores.superficieElevada, borderWidth: 1, borderColor: cores.borda, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 }}> {nomeMes(mes)}</Text>
          {itens.map((item, index) => <CartaoAnimado key={item.id} style={estilos.transacaoItem} atraso={260 + index * 30}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', width: '100%' }}>
              <View style={{ flex: 1, minWidth: 0, paddingRight: 10 }}>
                <Text style={[estilos.transacaoDescricao, { fontSize: 16, marginBottom: 5 }]} numberOfLines={2}>{capitalizarPrimeiraLetra(item.descricao)}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                  <View style={{
                    backgroundColor: cores.superficieElevada,
                    borderRadius: 999,
                    paddingHorizontal: 9,
                    paddingVertical: 5,
                  }}>
                    <Text style={{
                      color: cores.textoPrincipal,
                      fontSize: 12,
                      fontWeight: '700',
                    }}>
                      {item.categoria}
                    </Text>
                  </View>
                  <View style={{ backgroundColor: coresSituacao(situacaoExibida(item, hoje()), cores).fundo, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 }}>
                    <Text style={{ color: coresSituacao(situacaoExibida(item, hoje()), cores).texto, fontSize: 12, fontWeight: '700' }}>{situacaoExibida(item, hoje())}</Text>
                  </View>
                </View>
                <Text style={[estilos.transacaoConta, { marginTop: 4 }]}>{item.conta || item.tipoConta}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', minWidth: 118 }}>
                <Text style={[estilos.transacaoValor, item.tipo === 'Receitas' ? estilos.receita : estilos.despesa, { fontSize: 17 }]}>{item.tipo === 'Receitas' ? '+' : '-'} {formatarReais(item.valor)}</Text>
                <Text style={[estilos.transacaoData, { marginTop: 5 }]}>{item.status === 'Confirmada' ? (item.tipo === 'Receitas' ? 'Recebido em ' : 'Pago em ') : item.status === 'Pendente' ? 'Previsto: ' : ''}{formatarData(item.data)}</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
              {(item.status === 'Pendente' || item.status === 'Confirmada') ? <View style={{ width: 170, alignItems: 'center' }}>
                <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${item.status === 'Confirmada' ? 'Desmarcar' : 'Confirmar'} ${item.descricao}`} disabled={!!confirmando} onPress={() => confirmar(item)} style={{ width: '100%', minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, borderRadius: 12, borderWidth: item.status === 'Confirmada' ? 1 : 0, borderColor: cores.primaria, backgroundColor: item.status === 'Confirmada' ? 'transparent' : cores.primaria, opacity: 1 }}>
                  <Text style={{ color: item.status === 'Confirmada' ? cores.primaria : cores.sobrePrimaria, fontSize: 13, fontWeight: '700' }}>{confirmando === item.id ? 'Alterando...' : item.status === 'Confirmada' ? (item.tipo === 'Receitas' ? 'Desmarcar recebida' : 'Desmarcar paga') : (item.tipo === 'Receitas' ? 'Marcar recebida' : 'Marcar paga')}</Text>
                </TouchableOpacity>
              </View> : null}
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Ver detalhes de ${item.descricao}`} onPress={() => abrirDetalhes(item)} style={{ minHeight: 44, minWidth: 110, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: cores.borda, alignItems: 'center' }}>
                <Text style={{ color: cores.textoPrincipal, fontSize: 13, fontWeight: '700' }}>Ver detalhes</Text>
              </TouchableOpacity>
            </View>
          </CartaoAnimado>)}
        </View>)}
        <Paginacao pagina={paginaAtual} total={totalPaginas} aoMudar={mudarPagina} />
        {!carregando && !erro && transacoesFiltradas.length === 0 ? <Text style={estilos.dadosTexto}>{transacoes.length ? 'Nenhuma movimentação corresponde aos filtros. Ajuste ou limpe os filtros.' : 'Nenhuma movimentação cadastrada.'}</Text> : null}
      </CartaoAnimado>
    </ScrollView>
    <Modal
      visible={filtroAberto}
      transparent
      animationType="fade"
      onRequestClose={() => setFiltroAberto(false)}
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: 24,
          backgroundColor: 'rgba(0, 0, 0, 0.45)',
        }}
      >
        <View
          style={{
            padding: 20,
            borderRadius: 16,
            backgroundColor: cores.superficie,
            width: '100%',
            maxWidth: 600,
            maxHeight: '90%',
            alignSelf: 'center',
          }}
        >
          <Text accessibilityRole="header" style={estilos.dadosTitulo}>Filtros</Text>
          <ScrollView
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ paddingBottom: 14 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >

            <Text style={{ color: cores.textoPrincipal, fontSize: 16, fontWeight: '700', }}>
              Situação
            </Text>
            <OpcoesFiltro
              opcoes={[
                { valor: 'Todos', rotulo: 'Todas' },
                { valor: 'Confirmada', rotulo: 'Recebidas/Pagas' },
                { valor: 'Pendente', rotulo: 'Pendentes' },
                { valor: 'Agendada', rotulo: 'Agendadas' },
                { valor: 'Atrasada', rotulo: 'Atrasadas' },
              ]}
              selecionado={statusRascunho}
              aoSelecionar={setStatusRascunho}
              cores={cores}
            />

            <Text style={{ color: cores.textoPrincipal, fontSize: 16, fontWeight: '700', marginTop: 18 }}>
              Período
            </Text>
            <OpcoesFiltro
              opcoes={[
                { valor: 'todos', rotulo: 'Todo o período' },
                { valor: 'atual', rotulo: 'Este mês' },
                { valor: 'anterior', rotulo: 'Mês passado' },
              ]}
              selecionado={!periodoRascunho.inicio && !periodoRascunho.fim ? 'todos' :
                ['atual', 'anterior'].find(opcao => {
                  const datas = periodoRapido(opcao === 'atual');
                  return datas.inicio === periodoRascunho.inicio && datas.fim === periodoRascunho.fim;
                })}
              aoSelecionar={opcao => {
                setPeriodoRascunho(opcao === 'todos' ? SEM_PERIODO : periodoRapido(opcao === 'atual'));
                setErroPeriodo('');
              }}
              cores={cores}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
              {[['inicio', 'Data inicial'], ['fim', 'Data final']].map(([chave, rotulo]) => (
                <View key={chave} style={{ flexGrow: 1, flexBasis: 145, padding: 8, borderWidth: 1, borderColor: cores.borda, borderRadius: 12 }}>
                  <CampoData placeholder={rotulo} placeholderTextColor={cores.textoIndicativo} value={periodoRascunho[chave]} onChangeText={valor => {
                    setPeriodoRascunho(atual => ({ ...atual, [chave]: valor }));
                    setErroPeriodo('');
                  }} />
                </View>
              ))}
            </View>

            {erroPeriodo ? <Text accessibilityRole="alert" style={estilosCompartilhados.erroTexto}>{erroPeriodo}</Text> : null}

            <Text style={{ color: cores.textoPrincipal, fontSize: 16, fontWeight: '700', marginTop: 18 }}>
              Conta
            </Text>
            <OpcoesFiltro
              opcoes={[
                { valor: 'Todos', rotulo: 'Todas' },
                ...contasDisponiveis.map(conta => ({
                  valor: conta,
                  rotulo: conta === 'Conta Corrente' ? 'Corrente' : conta === 'Investimento' ? 'Investimentos' : conta,
                })),
              ]}
              selecionado={contaRascunho}
              aoSelecionar={setContaRascunho}
              cores={cores}
            />

            <Text style={{ color: cores.textoPrincipal, fontSize: 16, fontWeight: '700', marginTop: 18 }}>
              Categoria
            </Text>
            <OpcoesFiltro
              opcoes={[{ valor: 'Todos', rotulo: 'Todas as categorias' }]}
              selecionado={categoriaRascunho}
              aoSelecionar={selecionarTodasCategorias}
              cores={cores}
            />
            {tiposCategoriaExibidos.map(tipo => {
              const estaAberto = tipoOutrosAberto === tipo;
              const selecionadoForaDosPrincipais = categoriaRascunho.startsWith(`${tipo}::`) &&
                !categoriasPrincipaisPorTipo[tipo].some(nome => `${tipo}::${nome}` === categoriaRascunho);
              return (
                <View key={tipo} style={{ marginTop: 14 }}>
                  <Text style={{ color: cores.textoPrincipal, fontSize: 14, fontWeight: '700' }}>{tipo}</Text>
                  <OpcoesFiltro
                    opcoes={categoriasPrincipaisPorTipo[tipo].map(nome => ({ valor: `${tipo}::${nome}`, rotulo: nome }))}
                    selecionado={categoriaRascunho}
                    aoSelecionar={valor => selecionarCategoria(tipo, valor.slice(tipo.length + 2))}
                    cores={cores}
                  />
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityState={{ expanded: estaAberto, selected: estaAberto || selecionadoForaDosPrincipais }}
                    onPress={() => setTipoOutrosAberto(estaAberto ? null : tipo)}
                    style={{
                      minHeight: 40,
                      alignSelf: 'flex-start',
                      justifyContent: 'center',
                      borderWidth: .5,
                      borderColor: estaAberto || selecionadoForaDosPrincipais ? cores.primaria : cores.borda,
                      borderRadius: 999,
                      paddingHorizontal: 15,
                      marginTop: 10,
                      backgroundColor: estaAberto || selecionadoForaDosPrincipais ? cores.primaria : 'transparent',
                    }}
                  >
                    <Text style={{ color: estaAberto || selecionadoForaDosPrincipais ? cores.sobrePrimaria : cores.textoPrincipal, fontSize: 13, fontWeight: '600' }}>
                      {estaAberto ? 'Ocultar outras' : 'Outros'}
                    </Text>
                  </TouchableOpacity>
                  {estaAberto ? (
                    <View style={{ marginTop: 10, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.superficieSecundaria }}>
                      {carregandoCategorias ? <ActivityIndicator accessibilityLabel="Carregando categorias" color={cores.primaria} style={{ marginVertical: 12 }} /> : null}
                      {erroCategorias ? <Text accessibilityRole="alert" style={{ color: cores.perigo, fontSize: 13, marginTop: 8 }}>{erroCategorias}</Text> : null}
                      {categoriasPorTipo[tipo].length ? (
                        <OpcoesFiltro
                          opcoes={categoriasPorTipo[tipo].map(nome => ({ valor: `${tipo}::${nome}`, rotulo: nome }))}
                          selecionado={categoriaRascunho}
                          aoSelecionar={valor => selecionarCategoria(tipo, valor.slice(tipo.length + 2))}
                          cores={cores}
                        />
                      ) : !carregandoCategorias ? (
                        <Text style={{ color: cores.textoSecundario, fontSize: 13, marginTop: 8 }}>Nenhuma categoria disponível.</Text>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </ScrollView>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: cores.borda }}>
            <TouchableOpacity accessibilityRole="button" onPress={limparFiltros} style={{ minHeight: 50, justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: cores.borda }}>
              <Text style={{ color: cores.textoPrincipal, fontWeight: '700', fontSize: 16 }}>Limpar</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={aplicarFiltros} style={{ minHeight: 50, justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, backgroundColor: cores.primaria }}>
              <Text style={{ color: cores.sobrePrimaria, fontWeight: '700', fontSize: 16 }}>Aplicar filtros</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
    <Modal
      visible={Boolean(detalhe)}
      transparent
      animationType="fade"
      onRequestClose={fecharDetalhes}
    >
      <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0,0,0,0.45)' }}>
        <View style={{ width: '100%', maxWidth: 600, maxHeight: '90%', alignSelf: 'center', borderRadius: 16, backgroundColor: cores.fundo, padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
            <View>
              <Text accessibilityRole="header" style={[estilos.dadosTitulo, { marginBottom: 2 }]}>Detalhes do lançamento</Text>
              <Text style={{ color: cores.textoSecundario, fontSize: 13 }}>{editando ? 'Edite os dados abaixo' : 'Confira as informações completas'}</Text>
            </View>
            {!editando && !confirmacaoExclusao ? <TouchableOpacity accessibilityRole="button" onPress={() => setEditando(true)} disabled={salvandoEdicao || excluindoLancamento} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: cores.primaria }}>
              <Text style={{ color: cores.primaria, fontWeight: '700', fontSize: 14 }}>Editar</Text>
            </TouchableOpacity> : null}
          </View>

          {detalhe && edicao ? <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: editando ? '68%' : '82%' }} contentContainerStyle={{ paddingBottom: 12 }}>
            {editando ? <>
              <View style={[estilosReceita.adicionarValor, { marginHorizontal: 0, marginTop: 4 }]}>
                <Text style={estilosReceita.titulo}>Adicione o valor:</Text>
                <CampoFormulario
                  accessibilityLabel="Valor do lançamento"
                  value={edicao.valor}
                  onChangeText={valor => setEdicao(atual => ({ ...atual, valor }))}
                  mask="currency"
                  keyboardType="decimal-pad"
                  placeholder="R$ 0,00"
                  placeholderTextColor={cores.textoIndicativo}
                  style={[estilosReceita.campoValor, estilosCompartilhados.textoAlinhamentoDireita, { color: detalhe.tipo === 'Receitas' ? cores.sucesso : cores.perigo }]}
                />
              </View>
              <View style={estilosReceita.campoCompleto}>
                <View style={estilosReceita.campoCaixa}>
                  <View style={estilosReceita.campoLinha}>
                    <View style={estilosReceita.campoIcone}><Icon name="title" size={18} color={cores.textoPrincipal} /></View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={estilosReceita.campoRotulo}>Título</Text>
                      <CampoFormulario
                        accessibilityLabel="Descrição do lançamento"
                        value={edicao.descricao}
                        onChangeText={descricao => setEdicao(atual => ({ ...atual, descricao }))}
                        maxLength={255}
                        placeholder="Ex.: Salário"
                        placeholderTextColor={cores.textoIndicativo}
                        style={estilosReceita.campoInterno}
                      />
                    </View>
                  </View>
                </View>
              </View>
              <View style={estilosReceita.campoCompleto}>
                <View style={estilosReceita.campoCaixa}>
                  <View style={estilosReceita.campoLinha}>
                    <CampoData
                      accessibilityLabel="Data do lançamento"
                      value={edicao.data}
                      onChangeText={data => setEdicao(atual => ({ ...atual, data }))}
                      placeholder="Data"
                      placeholderTextColor={cores.textoIndicativo}
                      style={estilosReceita.campoInterno}
                    />
                  </View>
                </View>
              </View>

              <SeletoresTransacao opcoes={opcoesFormularioEdicao} desabilitado={salvandoEdicao} />

              <View style={estilosReceita.campoCompleto}>
                <SeletorOpcao
                  rotulo="Situação"
                  itens={[{ id: 'Confirmada', nome: detalhe.tipo === 'Receitas' ? 'Recebida' : 'Paga' }, { id: 'Pendente', nome: 'Pendente' }]}
                  valor={edicao.status}
                  aoAlterar={status => {
                    setEdicao(atual => ({ ...atual, status }));
                    if (status !== 'Confirmada' && enviarParaMetaEdicao) {
                      setEnviarParaMetaEdicao(false);
                      setMetaIdEdicao('');
                    }
                  }}
                  desabilitado={salvandoEdicao}
                />
              </View>
              <View style={estilosReceita.listaItem}>
                <View style={estilosReceita.iconeCaixa}><Icon name="repeat" size={20} color={cores.textoPrincipal} /></View>
                <View style={estilosCompartilhados.flexivel}>
                  <Text style={estilosReceita.listaItemTexto}>{detalhe.tipo === 'Receitas' ? 'Receita fixa' : 'Despesa fixa'}</Text>
                  <Text style={estilosReceita.listaItemSecundario}>Próximos meses serão lançados como pendentes</Text>
                </View>
                <Switch
                  accessibilityLabel={detalhe.tipo === 'Receitas' ? 'Receita fixa' : 'Despesa fixa'}
                  value={Boolean(edicao.recorrente)}
                  onValueChange={recorrente => setEdicao(atual => ({ ...atual, recorrente }))}
                  disabled={salvandoEdicao || Number(detalhe.totalParcelas || 0) > 1}
                />
              </View>
              {detalhe.tipo === 'Receitas' ? <>
                <View style={estilosReceita.listaItem}>
                  <View style={estilosReceita.iconeCaixa}><Icon name="flag" size={20} color={cores.textoPrincipal} /></View>
                  <View style={estilosCompartilhados.flexivel}>
                    <Text style={estilosReceita.listaItemTexto}>Vincular a um objetivo</Text>
                    <Text style={estilosReceita.listaItemSecundario}>Vínculo de histórico. Todas as metas acompanham o saldo total.</Text>
                  </View>
                  <Switch
                    accessibilityLabel="Vincular a um objetivo"
                    value={enviarParaMetaEdicao}
                    onValueChange={alterarEnvioParaMetaEdicao}
                    disabled={salvandoEdicao || edicao.status !== 'Confirmada' || Boolean(dataParaIso(edicao.data) && dataParaIso(edicao.data) > hoje())}
                  />
                </View>
                {enviarParaMetaEdicao ? <View style={estilosReceita.campoCompleto}>
                  <Text style={estilosReceita.campoRotulo}>Escolha a meta</Text>
                  {carregandoMetasEdicao ? <ActivityIndicator accessibilityLabel="Carregando metas" color={cores.primaria} /> : null}
                  {erroMetasEdicao ? <TouchableOpacity accessibilityRole="button" style={estilosReceita.listaItem} onPress={() => carregarMetasEdicao()} disabled={carregandoMetasEdicao || salvandoEdicao}>
                    <View style={estilosReceita.iconeCaixa}><Icon name="refresh" size={20} color={cores.textoPrincipal} /></View>
                    <View style={estilosCompartilhados.flexivel}>
                      <Text style={estilosReceita.listaItemTexto}>Tentar novamente</Text>
                      <Text style={estilosCompartilhados.erroTexto}>{erroMetasEdicao}</Text>
                    </View>
                  </TouchableOpacity> : null}
                  {!carregandoMetasEdicao && !erroMetasEdicao && !metasEdicao.length ? <Text style={estilosReceita.listaItemSecundario}>Nenhuma meta em andamento.</Text> : null}
                  {!carregandoMetasEdicao && !erroMetasEdicao ? metasEdicao.map(meta => {
                    const selecionada = String(meta.id) === String(metaIdEdicao);
                    return <TouchableOpacity key={meta.id} accessibilityRole="radio" accessibilityState={{ checked: selecionada }} style={estilosReceita.listaItem} onPress={() => setMetaIdEdicao(String(meta.id))} disabled={salvandoEdicao}>
                      <View style={estilosReceita.iconeCaixa}><Icon name={selecionada ? 'radio-button-checked' : 'radio-button-unchecked'} size={20} color={selecionada ? cores.primaria : cores.textoPrincipal} /></View>
                      <View style={estilosCompartilhados.flexivel}>
                        <Text style={estilosReceita.listaItemTexto}>{meta.nome}</Text>
                        <Text style={estilosReceita.listaItemSecundario}>{formatarReais(meta.atual)} de {formatarReais(meta.objetivo)}</Text>
                      </View>
                      {selecionada ? <Icon name="check" size={20} color={cores.primaria} /> : null}
                    </TouchableOpacity>;
                  }) : null}
                </View> : null}
              </> : null}
              <View style={estilosReceita.campoCompleto}>
                <View style={estilosReceita.campoCaixa}>
                  <View style={estilosReceita.campoLinha}>
                    <View style={estilosReceita.campoIcone}><Icon name="notes" size={18} color={cores.textoPrincipal} /></View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={estilosReceita.campoRotulo}>Observação (opcional)</Text>
                      <CampoFormulario
                        accessibilityLabel="Observação do lançamento"
                        value={edicao.observacao}
                        onChangeText={observacao => setEdicao(atual => ({ ...atual, observacao }))}
                        multiline
                        maxLength={5000}
                        placeholder="Observação"
                        placeholderTextColor={cores.textoIndicativo}
                        style={[estilosReceita.campoInterno, { minHeight: 76, textAlignVertical: 'top' }]}
                      />
                    </View>
                  </View>
                </View>
              </View>
            </> : <>
              <View style={{ marginTop: 14, gap: 8 }}>
                <Text style={{ color: cores.textoPrincipal, fontSize: 22, fontWeight: '800' }}>{detalhe.descricao}</Text>
                <Text style={{ color: detalhe.tipo === 'Receitas' ? cores.sucesso : cores.perigo, fontSize: 24, fontWeight: '800' }}>{detalhe.tipo === 'Receitas' ? '+' : '-'} {formatarReais(detalhe.valor)}</Text>
                <Text style={{ color: cores.textoSecundario }}>Data: {formatarData(detalhe.data)}</Text>
                <Text style={{ color: cores.textoSecundario }}>Situação: {situacaoExibida(detalhe, hoje())}</Text>
                <Text style={{ color: cores.textoSecundario }}>Categoria: {detalhe.categoria}</Text>
                <Text style={{ color: cores.textoSecundario }}>Conta: {detalhe.conta || detalhe.tipoConta}</Text>
                {!!detalhe.observacao && <Text style={{ color: cores.textoSecundario, marginTop: 4 }}>Observação: {detalhe.observacao}</Text>}
                {!!detalhe.anexos?.length && <Text style={{ color: cores.textoSecundario, marginTop: 4 }}>Anexos: {detalhe.anexos.map(anexo => anexo.nome).join(', ')}</Text>}
              </View>
            </>}
            {erroAnexo ? <Text accessibilityRole="alert" style={estilosCompartilhados.erroTexto}>{erroAnexo}</Text> : null}
            {erroEdicao ? <Text accessibilityRole="alert" style={estilosCompartilhados.erroTexto}>{erroEdicao}</Text> : null}
          </ScrollView> : null}

          {confirmacaoExclusao && detalhe && !editando ? <View style={{ marginTop: 4, marginBottom: 12, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.superficieElevada }}>
            <Text style={{ color: cores.textoPrincipal, fontSize: 14, fontWeight: '600' }}>Excluir lançamento?</Text>
            <Text style={{ color: cores.textoSecundario, fontSize: 13, lineHeight: 19, marginTop: 4 }}>Ele será removido permanentemente. O saldo e o progresso das metas serão recalculados.</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
              <TouchableOpacity accessibilityRole="button" onPress={() => setConfirmacaoExclusao(false)} disabled={excluindoLancamento} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 10, backgroundColor: cores.primaria }}>
                <Text style={{ color: cores.sobrePrimaria, fontWeight: '700' }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Confirmar exclusão de ${detalhe.descricao}`} onPress={excluirLancamento} disabled={excluindoLancamento} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: cores.perigo, opacity: excluindoLancamento ? 0.7 : 1 }}>
                <Text style={{ color: cores.perigo, fontWeight: '600' }}>{excluindoLancamento ? 'Excluindo…' : 'Excluir'}</Text>
              </TouchableOpacity>
            </View>
          </View> : null}

          {editando && detalhe ? <View style={{ marginTop: 4, paddingBottom: 4 }}>
            {!!detalhe.anexos?.length && <View style={{ marginHorizontal: 16, marginBottom: 6 }}>
              <Text style={{ color: cores.textoSecundario, fontSize: 12, fontWeight: '700', marginBottom: 6 }}>Arquivo atual</Text>
              {detalhe.anexos.map(anexo => <TouchableOpacity key={anexo.id} accessibilityRole="button" onPress={() => visualizarAnexo(anexo)} disabled={abrindoAnexo === anexo.id} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Icon name="attach-file" size={18} color={cores.primaria} />
                <Text numberOfLines={1} style={{ flex: 1, color: cores.textoLink, fontSize: 13, fontWeight: '700' }}>{abrindoAnexo === anexo.id ? 'Abrindo...' : anexo.nome}</Text>
                <Icon name="open-in-new" size={18} color={cores.primaria} />
              </TouchableOpacity>)}
            </View>}
            <AnexoTransacao
              opcoes={{ arquivo: arquivoEdicao, selecionarArquivo: selecionarArquivoEdicao, removerArquivo: () => setArquivoEdicao(null), erroArquivo: erroArquivoEdicao }}
              desabilitado={salvandoEdicao}
            />
          </View> : null}

          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: cores.borda }}>
            <TouchableOpacity accessibilityRole="button" onPress={fecharDetalhes} disabled={salvandoEdicao || excluindoLancamento} style={{ minHeight: 50, justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: cores.borda }}>
              <Text style={{ color: cores.textoPrincipal, fontWeight: '700', fontSize: 16 }}>Fechar</Text>
            </TouchableOpacity>
            {editando ? <TouchableOpacity accessibilityRole="button" onPress={salvarEdicao} disabled={salvandoEdicao} style={{ minHeight: 50, justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, backgroundColor: cores.primaria }}>
              <Text style={{ color: cores.sobrePrimaria, fontWeight: '700', fontSize: 16 }}>{salvandoEdicao ? 'Salvando...' : 'Salvar'}</Text>
            </TouchableOpacity> : null}
            {!editando && detalhe && !confirmacaoExclusao ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Excluir lançamento ${detalhe.descricao}`} onPress={() => setConfirmacaoExclusao(true)} disabled={excluindoLancamento} style={{ minHeight: 50, justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: cores.perigo }}>
              <Text style={{ color: cores.perigo, fontWeight: '700', fontSize: 16 }}>Excluir</Text>
            </TouchableOpacity> : null}
          </View>
        </View>
      </View>
    </Modal>
    <BarraNavegacao />
  </TelaAnimada>;

  // LIMITE define dez transações por página; SEM_PERIODO representa ausência de datas.
  // Estados de filtro guardam valores aplicados; estados Rascunho guardam alterações antes de aplicar.
  // estaEmFoco impede carregamento da lista quando a tela não está visível.
  // travaConfirmacao impede confirmar duas vezes enquanto a primeira chamada ainda aguarda.
}

function moedaParaNumero(valor) {
  const texto = String(valor ?? '').trim().replace(/\s/g, '').replace(/^R\$/i, '');
  if (!texto) return Number.NaN;
  if (texto.includes(',')) return Number(texto.replace(/\./g, '').replace(',', '.'));
  if (/^\d{1,3}(?:\.\d{3})+$/.test(texto)) return Number(texto.replace(/\./g, ''));
  return Number(texto);
}

function capitalizarPrimeiraLetra(texto) {
  const valor = String(texto || '').trim();
  if (!valor) return '';
  return valor.charAt(0).toLocaleUpperCase('pt-BR') + valor.slice(1);
}


function situacaoExibida(item, dataHoje) {
  if (item.status === 'Confirmada') return item.tipo === 'Receitas' ? 'Recebida' : 'Paga';
  if (item.status === 'Pendente' && item.futura) return 'Agendada';
  if (item.status === 'Pendente' && String(item.data).slice(0, 10) < dataHoje) return 'Atrasada';
  return 'Pendente';
}

function coresSituacao(situacao, cores) {
  if (situacao === 'Atrasada') return { fundo: cores.perigoSuave, texto: cores.perigo };
  if (situacao === 'Agendada') return { fundo: cores.primariaSuave, texto: cores.textoLink };
  if (situacao === 'Pendente') return { fundo: cores.primariaSuave, texto: cores.graficoLaranja };
  if (situacao === 'Recebida' || situacao === 'Paga') return { fundo: cores.sucessoSuave, texto: cores.sucesso };
  return { fundo: cores.superficieElevada, texto: cores.textoSecundario };
}

