// Conteúdo +18 (08/12/2026): uma regra só para o site inteiro.
// A pessoa vê obras +18 somente se estiver logada, tiver 18 anos ou mais (pela data de nascimento
// guardada no cadastro) e tiver ligado "Mostrar obras com conteúdo +18" nas Configurações.
// Visitante sem login e menor de idade nunca veem.
import { sessaoAtual } from "./auth";
import { idade } from "./jogador";

export const IDADE_ADULTO = 18;

type UsuarioAdulto = { nascimento?: string | null; mostrarAdulto?: boolean | null } | null | undefined;

/** É maior de idade pela data de nascimento do cadastro? */
export function ehMaiorDeIdade(nascimento: string | null | undefined): boolean {
  return (idade(nascimento) ?? 0) >= IDADE_ADULTO;
}

/** Regra pura: recebe o usuário da sessão (ou nada) e diz se pode ver +18. */
export function podeVerAdulto(user: UsuarioAdulto): boolean {
  if (!user) return false;
  return user.mostrarAdulto === true && ehMaiorDeIdade(user.nascimento);
}

/** Para páginas do servidor: lê a sessão e aplica a regra. Na dúvida (erro, sem banco), esconde. */
export async function verAdultoNaSessao(): Promise<boolean> {
  const sessao = await sessaoAtual();
  return podeVerAdulto(sessao?.user);
}
