// Validações específicas do formulário frontend.
// Impede que campos incompletos sejam enviados e fornece mensagens consistentes com o backend.

export function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// validarEmail usa expressão simples compatível com os formulários da interface.
// validarDataNascimento aceita brasileira ou ISO e impede datas futuras/impossíveis.
// erroSenha retorna a primeira regra não atendida ou vazio quando válida.

export function validarDataNascimento(valor) {
  if (typeof valor !== 'string') return false;
  const brasileira = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const normalizada = brasileira ? `${brasileira[3]}-${brasileira[2]}-${brasileira[1]}` : valor;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizada)) return false;
  const dados = new Date(`${normalizada}T00:00:00Z`);
  const agora = new Date();
  const hoje = new Date(Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate()));
  return !Number.isNaN(dados.getTime()) && dados.toISOString().slice(0, 10) === normalizada && dados < hoje;
}
export function erroSenha(senha) {
  if (senha.length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
  if (!/[a-z]/.test(senha)) return 'A senha deve ter uma letra minúscula.';
  if (!/[A-Z]/.test(senha)) return 'A senha deve ter uma letra maiúscula.';
  if (!/\d/.test(senha)) return 'A senha deve ter um número.';
  return '';
}
