import React, { useState } from 'react';
import { ActivityIndicator, Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { paletas } from '../tema/paletas';
import Icon from '@expo/vector-icons/MaterialIcons';
import { useTema, useEstilosTema } from "../contextos/ContextoTema";
import { CampoFormulario, RolagemFormulario, AreaTeclado } from "./LayoutFormulario";
// SeletorOpcao mostra uma opção atual e abre Modal com lista de rádio.
// SeletoresTransacao agrega conta, categoria e criação de nova categoria.
// AnexoTransacao informa nome/tamanho e permite trocar ou remover o arquivo selecionado.
// Exibe opções de categoria, conta e ações relacionadas a uma transação.
// Pode ser usado em menus ou formulários para padronizar seleção e callbacks.
export function SeletorOpcao({
  rotulo,
  itens,
  valor,
  aoAlterar,
  desabilitado
}) {
  const {
    cores
  } = useTema();
  const estilos = useEstilosTema(estilosPorTema);
  const [aberto, setAberto] = useState(false);
  return <>
      <Pressable disabled={desabilitado} accessibilityRole="button" accessibilityLabel={rotulo} accessibilityState={{
      disabled: desabilitado,
      expanded: aberto
    }} onPress={() => {
      Keyboard.dismiss();
      setAberto(true);
    }} style={[estilos.seletor, desabilitado && estilos.desabilitado]}>
        <View style={estilos.valorLinha}>
          <View style={estilos.iconeCampo}>
            <Icon name={rotulo === 'Tipo de conta' ? 'account-balance-wallet' : rotulo === 'Situação' ? 'check-circle' : 'category'} color={cores.textoPrincipal} size={18} />
          </View>
          <View style={estilos.valorBloco}>
            <Text style={estilos.rotuloInterno}>{rotulo}</Text>
            <Text style={estilos.valor} numberOfLines={1} ellipsizeMode="tail">
              {itens.find(item => item.id === valor)?.nome || 'Selecione uma opção'}
            </Text>
          </View>
          <Icon name="expand-more" color={cores.textoPrincipal} size={24} />
        </View>
      </Pressable>
      <Modal visible={aberto} transparent animationType="fade" onRequestClose={() => setAberto(false)}>
        <View style={estilos.sobreposicao}>
          <View style={estilos.dialogo}>
            <View style={estilos.cabecalho}>
              <Text accessibilityRole="header" style={estilos.titulo}>Selecione {rotulo.toLowerCase()}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Fechar opções" onPress={() => setAberto(false)} style={estilos.iconeBotao}>
                <Icon name="close" color={cores.textoPrincipal} size={24} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator>
              {itens.map(item => <Pressable key={item.id} accessibilityRole="radio" accessibilityState={{
              checked: item.id === valor
            }} onPress={() => {
              aoAlterar(item.id);
              setAberto(false);
            }} style={estilos.option}>
                  <Text style={estilos.valor}>{item.nome}</Text>
                  <Icon name={item.id === valor ? 'radio-button-checked' : 'radio-button-unchecked'} color={item.id === valor ? cores.textoLink : cores.textoSuave} size={23} />
                </Pressable>)}
              {!itens.length && <Text style={estilos.legenda}>Nenhuma opção cadastrada.</Text>}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>;
}
export function SeletoresTransacao({
  opcoes,
  desabilitado,
  mostrarTipoConta = true
}) {
  const {
    cores
  } = useTema();
  const estilos = useEstilosTema(estilosPorTema);
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  async function salvarCategoria() {
    if (salvando) return;
    if (nome.trim().length < 2) {
      setErro('Digite pelo menos 2 caracteres para o nome da categoria.');
      return;
    }
    setSalvando(true);
    setErro('');
    try {
      await opcoes.criarCategoria(nome);
      setAberto(false);
      setNome('');
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setSalvando(false);
    }
  }
  return <View style={estilos.campos}>
      {opcoes.carregando && <ActivityIndicator color={cores.textoLink} accessibilityLabel="Carregando opções" />}
      {opcoes.erroOpcoes ? <View>
          <Text style={estilos.erro}>{opcoes.erroOpcoes}</Text>
          <Pressable accessibilityRole="button" onPress={opcoes.carregar} disabled={opcoes.carregando} style={estilos.tentarNovamente}>
            <Text style={estilos.link}>Tentar novamente</Text>
          </Pressable>
        </View> : null}
      {mostrarTipoConta && <SeletorOpcao rotulo="Tipo de conta" itens={opcoes.tiposConta} valor={opcoes.tipoContaId} aoAlterar={opcoes.setTipoContaId} desabilitado={desabilitado || opcoes.carregando} />}
      <SeletorOpcao rotulo="Categoria" itens={opcoes.categorias} valor={opcoes.categoriaId} aoAlterar={opcoes.setCategoriaId} desabilitado={desabilitado || opcoes.carregando} />
      <Pressable accessibilityRole="button" disabled={desabilitado || opcoes.carregando || !!opcoes.erroOpcoes} onPress={() => {
      Keyboard.dismiss();
      setErro('');
      setNome('');
      setAberto(true);
    }} style={estilos.adicionar}>
        <Icon name="add-circle-outline" color={cores.textoLink} size={21} />
        <Text style={estilos.link}>Adicionar nova categoria</Text>
      </Pressable>
      <Modal visible={aberto} transparent animationType="fade" onRequestClose={() => {
      if (!salvando) setAberto(false);
    }}>
        <AreaTeclado modal style={estilos.modalFundo}>
          <RolagemFormulario contentContainerStyle={estilos.modalConteudo}>
            <View style={estilos.categoriaDialogo}>
              <Text style={estilos.titulo}>Nova categoria</Text>
              <Text style={estilos.rotulo}>Nome da categoria</Text>
              <CampoFormulario accessibilityLabel="Nome da categoria" placeholder="Ex.: Trabalho extra" placeholderTextColor={cores.textoIndicativo} value={nome} onChangeText={setNome} maxLength={100} style={estilos.nomeCampo} editable={!salvando} />
              <Text style={estilos.legenda}>
                Ficará disponível nas suas próximas transações deste tipo.
              </Text>
              {erro ? <Text style={estilos.erro}>{erro}</Text> : null}
              <View style={estilos.acoes}>
                <Pressable disabled={salvando} accessibilityRole="button" onPress={() => setAberto(false)} style={estilos.secundario}>
                  <Text style={estilos.botaoTexto}>Cancelar</Text>
                </Pressable>
                <Pressable disabled={salvando} accessibilityRole="button" onPress={salvarCategoria} style={estilos.primario}>
                  <Text style={[estilos.valor, { color: cores.sobrePrimaria, fontSize: 16, fontWeight: '700' }]}>
                    {salvando ? 'Salvando...' : 'Salvar categoria'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </RolagemFormulario>
        </AreaTeclado>
      </Modal>
    </View>;
}
export function AnexoTransacao({
  opcoes,
  desabilitado
}) {
  const {
    cores
  } = useTema();
  const estilos = useEstilosTema(estilosPorTema);
  return <View style={estilos.campos}>
      <View style={estilos.anexoCaixa}>
        <View style={estilos.anexoLinha}>
          <View style={estilos.iconeCampo}>
            <Icon name="attach-file" size={18} color={cores.textoPrincipal} />
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={opcoes.arquivo ? 'Trocar arquivo' : 'Adicionar arquivo'} disabled={desabilitado} onPress={opcoes.selecionarArquivo} style={estilos.valorBloco}>
            <Text style={estilos.valor} numberOfLines={1} ellipsizeMode="tail">{opcoes.arquivo?.name || 'Adicionar arquivo'}</Text>
            <Text style={estilos.legenda}>
              {opcoes.arquivo ? `${Math.ceil((opcoes.arquivo.size || 0) / 1024)} KB · Toque para trocar` : 'PDF ou imagem · Até 10 MB'}
            </Text>
          </Pressable>
          {opcoes.arquivo && <Pressable accessibilityRole="button" accessibilityLabel="Remover arquivo" disabled={desabilitado} onPress={opcoes.removerArquivo} style={estilos.iconeBotao}>
              <Icon name="close" color={cores.perigo} size={23} />
            </Pressable>}
        </View>
      </View>
      {opcoes.erroArquivo ? <Text style={estilos.erro}>{opcoes.erroArquivo}</Text> : null}
    </View>;
}
const estilosPorTema = {
  escuro: StyleSheet.create({
  campos: {
    paddingHorizontal: 16,
    marginBottom: 12
  },
  rotulo: {
    color: paletas.escuro.textoPrincipal,
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 10,
    marginBottom: 6
  },
  rotuloInterno: {
    color: paletas.escuro.textoPrincipal,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
    textTransform: 'uppercase',
    marginBottom: 2
  },
  seletor: {
    height: 64,
    paddingHorizontal: 14,
    backgroundColor: paletas.escuro.campo,
    borderWidth: 1,
    borderColor: paletas.escuro.borda,
    borderRadius: 14,
    justifyContent: 'center',
    marginBottom: 10
  },
  valorLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  valorBloco: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center'
  },
  iconeCampo: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: paletas.escuro.superficieElevada,
    alignItems: 'center',
    justifyContent: 'center'
  },
  valor: {
    color: paletas.escuro.textoSecundario,
    fontSize: 15,
    flexShrink: 1,
    flex: 1
  },
  desabilitado: {
    opacity: 0.5
  },
  adicionar: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    minHeight: 44
  },
  link: {
    color: paletas.escuro.textoLink,
    fontSize: 15,
    flexShrink: 1
  },
  tentarNovamente: {
    minHeight: 44,
    justifyContent: 'center'
  },
  sobreposicao: {
    flex: 1,
    backgroundColor: paletas.escuro.sobreposicao,
    justifyContent: 'center',
    padding: 24
  },
  dialogo: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '80%',
    alignSelf: 'center',
    borderRadius: 18,
    padding: 20,
    backgroundColor: paletas.escuro.superficie
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8
  },
  titulo: {
    color: paletas.escuro.textoPrincipal,
    fontSize: 21,
    fontWeight: '600',
    flexShrink: 1,
    marginBottom: 14
  },
  iconeBotao: {
    width: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center'
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: paletas.escuro.divisor
  },
  modalFundo: {
    backgroundColor: paletas.escuro.sobreposicao
  },
  modalConteudo: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24
  },
  categoriaDialogo: {
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',
    padding: 20,
    backgroundColor: paletas.escuro.superficie,
    borderRadius: 18
  },
  nomeCampo: {
    color: paletas.escuro.textoPrincipal,
    fontSize: 16,
    backgroundColor: paletas.escuro.campo,
    borderRadius: 10,
    paddingHorizontal: 12
  },
  legenda: {
    color: paletas.escuro.textoSecundario,
    fontSize: 12,
    marginTop: 5,
    marginBottom: 8
  },
  erro: {
    color: paletas.escuro.perigo,
    fontSize: 14,
    marginVertical: 10
  },
  acoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16
  },
  secundario: {
    flexGrow: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: paletas.escuro.borda,
    borderRadius: 14
  },
  primario: {
    flexGrow: 1,
    minHeight: 50,
    backgroundColor: paletas.escuro.primaria,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  botaoTexto: {
    color: paletas.escuro.textoPrincipal,
    fontSize: 16,
    fontWeight: '700'
  },
  anexoCaixa: {
    width: '100%',
    minHeight: 64,
    backgroundColor: paletas.escuro.campo,
    borderWidth: 1,
    borderColor: paletas.escuro.borda,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    justifyContent: 'center'
  },
  anexoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  arquivoBotao: {
    flex: 1,
    minHeight: 22,
    justifyContent: 'center'
  },
  arquivoTexto: {
    flex: 1,
    minWidth: 0
  }
  }),
  claro: StyleSheet.create({
  campos: {
    paddingHorizontal: 16,
    marginBottom: 12
  },
  rotulo: {
    color: paletas.claro.textoPrincipal,
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 10,
    marginBottom: 6
  },
  rotuloInterno: {
    color: paletas.claro.textoPrincipal,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
    textTransform: 'uppercase',
    marginBottom: 2
  },
  seletor: {
    height: 64,
    paddingHorizontal: 14,
    backgroundColor: paletas.claro.campo,
    borderWidth: 1,
    borderColor: paletas.claro.borda,
    borderRadius: 14,
    justifyContent: 'center',
    marginBottom: 10
  },
  valorLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  valorBloco: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center'
  },
  iconeCampo: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: paletas.claro.superficieElevada,
    alignItems: 'center',
    justifyContent: 'center'
  },
  valor: {
    color: paletas.claro.textoSecundario,
    fontSize: 15,
    flexShrink: 1,
    flex: 1
  },
  desabilitado: {
    opacity: 0.5
  },
  adicionar: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    minHeight: 44
  },
  link: {
    color: paletas.claro.textoLink,
    fontSize: 15,
    flexShrink: 1
  },
  tentarNovamente: {
    minHeight: 44,
    justifyContent: 'center'
  },
  sobreposicao: {
    flex: 1,
    backgroundColor: paletas.claro.sobreposicao,
    justifyContent: 'center',
    padding: 24
  },
  dialogo: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '80%',
    alignSelf: 'center',
    borderRadius: 18,
    padding: 20,
    backgroundColor: paletas.claro.superficie
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8
  },
  titulo: {
    color: paletas.claro.textoPrincipal,
    fontSize: 21,
    fontWeight: '600',
    flexShrink: 1,
    marginBottom: 14
  },
  iconeBotao: {
    width: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center'
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: paletas.claro.divisor
  },
  modalFundo: {
    backgroundColor: paletas.claro.sobreposicao
  },
  modalConteudo: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24
  },
  categoriaDialogo: {
    width: '100%',
    maxWidth: 380,
    alignSelf: 'center',
    padding: 20,
    backgroundColor: paletas.claro.superficie,
    borderRadius: 18
  },
  nomeCampo: {
    color: paletas.claro.textoPrincipal,
    fontSize: 16,
    backgroundColor: paletas.claro.campo,
    borderRadius: 10,
    paddingHorizontal: 12
  },
  legenda: {
    color: paletas.claro.textoSecundario,
    fontSize: 12,
    marginTop: 5,
    marginBottom: 8
  },
  erro: {
    color: paletas.claro.perigo,
    fontSize: 14,
    marginVertical: 10
  },
  acoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16
  },
  secundario: {
    flexGrow: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: paletas.claro.borda,
    borderRadius: 14
  },
  primario: {
    flexGrow: 1,
    minHeight: 50,
    backgroundColor: paletas.claro.primaria,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  botaoTexto: {
    color: paletas.claro.textoPrincipal,
    fontSize: 16,
    fontWeight: '700'
  },
  anexoCaixa: {
    width: '100%',
    minHeight: 64,
    backgroundColor: paletas.claro.campo,
    borderWidth: 1,
    borderColor: paletas.claro.borda,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    justifyContent: 'center'
  },
  anexoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  arquivoBotao: {
    flex: 1,
    minHeight: 22,
    justifyContent: 'center'
  },
  arquivoTexto: {
    flex: 1,
    minWidth: 0
  }
  }),
};
