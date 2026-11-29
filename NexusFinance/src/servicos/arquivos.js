import { Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { URL_API } from './api';
import { obterToken } from './sessao';
// Funções auxiliares para seleção e download de arquivos no aplicativo.
// Encapsula diferenças de plataforma e validações básicas antes de enviar à API.
function baixarNoNavegador(blob, nome) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
export async function exportarCSV(transacoes) {
  const cell = valor => {
    const texto = String(valor ?? '');
    // Evita que programas de planilha interpretem texto do usuário como fórmula.
    return `"${(/^[\s]*[=+@-]/.test(texto) ? "'" + texto : texto).replace(/"/g, '""')}"`;
  };
  const linhas = [['Data', 'Descrição', 'Tipo', 'Categoria', 'Tipo de conta', 'Valor', 'Status', 'Observação'], ...transacoes.map(t => [t.data, t.descricao, t.tipo, t.categoria, t.tipoConta, Number(t.valor).toFixed(2).replace('.', ','), t.status, t.observacao])];
  const csv = '\ufeff' + linhas.map(linha => linha.map(cell).join(';')).join('\r\n');
  const nome = 'nexus-transacoes.csv';
  if (Platform.OS === 'web') {
    baixarNoNavegador(new Blob([csv], {
      type: 'text/csv;charset=utf-8'
    }), nome);
    return;
  }
  if (!(await Sharing.isAvailableAsync())) throw new Error('O compartilhamento não está disponível neste aparelho.');
  const uri = FileSystem.cacheDirectory + nome;
  try {
    await FileSystem.writeAsStringAsync(uri, csv);
    await Sharing.shareAsync(uri, {
      mimeType: 'text/csv',
      UTI: 'public.comma-separated-values-text',
      dialogTitle: 'Exportar transações'
    });
  } finally {
    await FileSystem.deleteAsync(uri, {
      idempotent: true
    });
  }
}
// baixarNoNavegador cria um Blob temporário e dispara download anônimo no navegador.
// cell escapa aspas e prefixa textos que iniciam operador para impedir fórmula em planilhas.
// Nativo usa cache temporário, compartilha o arquivo e o remove no finally.
export async function abrirAnexo(anexo) {
  if (!anexo?.url) throw new Error('Anexo inválido.');
  const token = await obterToken();
  if (!token) throw new Error('Sua sessão expirou. Entre novamente.');
  const resposta = await fetch(`${URL_API}${anexo.url}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!resposta.ok) throw new Error('Não foi possível abrir o anexo.');

  if (Platform.OS === 'web') {
    const blob = await resposta.blob();
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return;
  }

  if (!(await Sharing.isAvailableAsync())) throw new Error('Não há aplicativo disponível para abrir o anexo.');
  const dados = await resposta.arrayBuffer();
  const bytes = new Uint8Array(dados);
  let binario = '';
  for (let indice = 0; indice < bytes.length; indice += 0x8000) {
    binario += String.fromCharCode(...bytes.subarray(indice, indice + 0x8000));
  }
  const base64 = btoa(binario);
  const nomeSeguro = String(anexo.nome || 'anexo').replace(/[\\/:*?"<>|]/g, '_');
  const uri = `${FileSystem.cacheDirectory}${nomeSeguro}`;
  await FileSystem.writeAsStringAsync(uri, base64, { encoding: FileSystem.EncodingType.Base64 });
  const extensao = nomeSeguro.toLowerCase();
  const mimeType = extensao.endsWith('.png') ? 'image/png' : extensao.endsWith('.jpg') || extensao.endsWith('.jpeg') ? 'image/jpeg' : 'application/pdf';
  await Sharing.shareAsync(uri, { mimeType, dialogTitle: nomeSeguro });
}
