"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { conferirConquistas } from "@/lib/janelas";
import { authClient, mensagemDeErro } from "@/lib/auth-client";
import { CLASSES, GENEROS_JOGADOR, idade, IDIOMAS_TITULO, RACAS, UNIVERSOS, validarNick } from "@/lib/jogador";
import { Campo, EscolhaComOutro, estiloBotao, estiloBotaoSecundario, Mensagem, Selecao } from "./ui";
import { CarregandoTela } from "@/components/ui/CarregandoPlaneta";
import ModalAviso, { type Aviso } from "@/components/ui/ModalAviso";
import type { AbaConfig } from "@/lib/abas-configuracoes";

// Configurações da conta. Mesmas seções do projeto antigo (src/components/settings):
// Conta, Jogador (novo), Preferências, Senha e Zona de perigo. Foto de perfil fica para depois.
// 08/12/2026: a tela virou abas (src/lib/abas-configuracoes.ts). Este formulário mostra só as
// seções da aba aberta: perfil (nick), jogador, conteudo (+18 e idioma) e seguranca (e-mail,
// senha e zona de perigo). A aba Notificações tem o próprio formulário (SecaoNotificacoes).

export type DadosConfig = {
  nick: string;
  email: string;
  universo: string;
  raca: string;
  classe: string;
  genero: string;
  nascimento: string;
  mostrarAdulto: boolean;
  idiomaTitulos: string;
};

type Retorno = { tipo: "erro" | "ok"; texto: string } | null;

function Secao({ titulo, descricao, perigo, children }: { titulo: string; descricao?: string; perigo?: boolean; children: React.ReactNode }) {
  return (
    <section className={`rounded-2xl border bg-painel p-6 md:p-7 ${perigo ? "border-red-500/40" : "border-borda"}`}>
      <h2 className={`font-display text-[28px] leading-none tracking-[0.04em] ${perigo ? "text-red-400" : ""}`}>{titulo}</h2>
      {descricao && <p className="mt-1.5 text-sm text-suave">{descricao}</p>}
      <div className="mt-5 flex flex-col gap-4">{children}</div>
    </section>
  );
}

// antes: export default function FormConfiguracoes({ inicial, bancoPronto }: { inicial: DadosConfig; bancoPronto: boolean }) {
export default function FormConfiguracoes({ inicial, bancoPronto, aba }: { inicial: DadosConfig; bancoPronto: boolean; aba: AbaConfig }) {
  const router = useRouter();
  const [d, setD] = useState(inicial);
  const mudar = <K extends keyof DadosConfig>(k: K, v: DadosConfig[K]) => setD((x) => ({ ...x, [k]: v }));
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [retorno, setRetorno] = useState<Record<string, Retorno>>({});
  const avisar = (secao: string, r: Retorno) => setRetorno((x) => ({ ...x, [secao]: r }));

  const [senhaAtual, setSenhaAtual] = useState("");
  const [senhaNova, setSenhaNova] = useState("");
  const [senhaNova2, setSenhaNova2] = useState("");
  const [senhaExcluir, setSenhaExcluir] = useState("");
  const [modal, setModal] = useState<Aviso | null>(null);

  const maior = (idade(d.nascimento) ?? 0) >= 18;

  async function salvar(secao: string, campos: Record<string, unknown>) {
    setOcupado(secao);
    avisar(secao, null);
    const { error } = await authClient.updateUser(campos);
    setOcupado(null);
    if (error) return avisar(secao, { tipo: "erro", texto: mensagemDeErro(error) });
    avisar(secao, { tipo: "ok", texto: "Salvo!" });
    router.refresh();
    conferirConquistas(); // alguma conquista nova? (04/12/2026)
  }

  async function salvarConta(e: React.FormEvent) {
    e.preventDefault();
    const erro = validarNick(d.nick);
    if (erro) return avisar("conta", { tipo: "erro", texto: erro });
    await salvar("conta", { name: d.nick.trim() });
  }

  async function salvarJogador(e: React.FormEvent) {
    e.preventDefault();
    if (!d.universo.trim() || !d.raca.trim() || !d.classe.trim())
      return avisar("jogador", { tipo: "erro", texto: "Escolha universo, raça e classe." });
    await salvar("jogador", { universo: d.universo.trim(), raca: d.raca.trim(), classe: d.classe.trim(), genero: d.genero });
  }

  async function salvarPreferencias(e: React.FormEvent) {
    e.preventDefault();
    await salvar("preferencias", { mostrarAdulto: maior && d.mostrarAdulto, idiomaTitulos: d.idiomaTitulos });
  }

  async function trocarSenha(e: React.FormEvent) {
    e.preventDefault();
    if (senhaNova.length < 8) return avisar("senha", { tipo: "erro", texto: "A nova senha precisa de pelo menos 8 caracteres." });
    if (senhaNova !== senhaNova2) return avisar("senha", { tipo: "erro", texto: "As senhas novas não são iguais." });
    setOcupado("senha");
    avisar("senha", null);
    const { error } = await authClient.changePassword({
      currentPassword: senhaAtual,
      newPassword: senhaNova,
      revokeOtherSessions: true, // desconecta os outros aparelhos por segurança
    });
    setOcupado(null);
    if (error) return avisar("senha", { tipo: "erro", texto: mensagemDeErro(error) });
    setSenhaAtual("");
    setSenhaNova("");
    setSenhaNova2("");
    avisar("senha", { tipo: "ok", texto: "Senha trocada. Os outros aparelhos foram desconectados." });
  }

  async function sairDeTodos() {
    setOcupado("perigo");
    const { error } = await authClient.revokeOtherSessions();
    setOcupado(null);
    avisar("perigo", error ? { tipo: "erro", texto: mensagemDeErro(error) } : { tipo: "ok", texto: "Pronto: você saiu de todos os outros aparelhos." });
  }

  async function sair() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
    conferirConquistas(); // alguma conquista nova? (04/12/2026)
  }

  // Antes (confirmação simples do navegador):
  // if (!window.confirm("Excluir a sua conta? Isso apaga o seu jogador e não tem volta.")) return;
  function excluirConta(e: React.FormEvent) {
    e.preventDefault();
    setModal({
      tipo: "confirmar",
      titulo: "Excluir a sua conta?",
      mensagem: "Isso apaga o seu jogador, a sua lista e todos os dados. Não tem volta.",
      textoConfirmar: "Excluir conta",
      aoConfirmar: async () => {
        setOcupado("perigo");
        const { error } = await authClient.deleteUser({ password: senhaExcluir });
        setOcupado(null);
        if (error) return setModal({ tipo: "erro", titulo: "Não deu certo", mensagem: mensagemDeErro(error) });
        router.push("/");
        router.refresh();
        conferirConquistas(); // alguma conquista nova? (04/12/2026)
      },
    });
  }

  // trava todos os botões enquanto alguma seção está salvando
  const travado = () => !bancoPronto || ocupado !== null;
  const mostrarRetorno = (secao: string) => {
    const r = retorno[secao];
    return r ? <Mensagem tipo={r.tipo}>{r.texto}</Mensagem> : null;
  };

  return (
    <div className="flex flex-col gap-6">
      {ocupado && <CarregandoTela texto="Salvando…" />}
      <ModalAviso aviso={modal} aoFechar={() => setModal(null)} />
      {/* antes: seção "Conta" com nick e e-mail juntos; o e-mail foi para a aba Conta e segurança (08/12/2026) */}
      {aba === "perfil" && (
        <Secao titulo="Nick" descricao="O seu nick aparece para os outros jogadores.">
          <form onSubmit={salvarConta} className="flex flex-col gap-4">
            <Campo rotulo="NICK" required maxLength={20} value={d.nick} onChange={(e) => mudar("nick", e.target.value)} />
            {mostrarRetorno("conta")}
            <button type="submit" className={`${estiloBotao} w-fit`} disabled={travado()}>
              {ocupado === "conta" ? "Salvando…" : "Salvar"}
            </button>
          </form>
        </Secao>
      )}

      {aba === "jogador" && (
        <Secao titulo="Jogador" descricao="Universo, raça e classe do seu personagem.">
          <form onSubmit={salvarJogador} className="flex flex-col gap-5">
            <EscolhaComOutro rotulo="UNIVERSO" opcoes={UNIVERSOS} valor={d.universo} aoMudar={(v) => mudar("universo", v)} />
            <EscolhaComOutro rotulo="RAÇA" opcoes={RACAS} valor={d.raca} aoMudar={(v) => mudar("raca", v)} />
            <EscolhaComOutro rotulo="CLASSE" opcoes={CLASSES} valor={d.classe} aoMudar={(v) => mudar("classe", v)} />
            <div className="max-w-xs">
              <Selecao
                rotulo="GÊNERO"
                opcoes={GENEROS_JOGADOR.map((g) => ({ valor: g, rotulo: g }))}
                valor={d.genero}
                aoMudar={(v) => mudar("genero", v)}
              />
            </div>
            {mostrarRetorno("jogador")}
            <button type="submit" className={`${estiloBotao} w-fit`} disabled={travado()}>
              {ocupado === "jogador" ? "Salvando…" : "Salvar jogador"}
            </button>
          </form>
        </Secao>
      )}

      {/* antes: <Secao titulo="Preferências"> */}
      {aba === "conteudo" && (
        <Secao titulo="Conteúdo" descricao="O que aparece para você no catálogo, na busca e nas páginas das obras.">
          <form onSubmit={salvarPreferencias} className="flex flex-col gap-4">
            <label className={`flex items-start gap-3 text-sm ${maior ? "" : "opacity-50"}`}>
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-[#00ff88]"
                checked={maior && d.mostrarAdulto}
                disabled={!maior}
                onChange={(e) => mudar("mostrarAdulto", e.target.checked)}
              />
              <span>
                Mostrar obras com conteúdo +18
                <span className="block text-xs text-apagado">
                  {/* antes: {maior ? "Por padrão elas ficam escondidas." : "Disponível só para maiores de 18 anos."} */}
                  {maior
                    ? "Desligado, as obras +18 ficam escondidas no site inteiro: início, busca, catálogo, ranking, páginas das obras e personagens."
                    : "Disponível só para maiores de 18 anos (pela data de nascimento do cadastro)."}
                </span>
              </span>
            </label>
            <div className="max-w-sm">
              <Selecao
                rotulo="IDIOMA DOS TÍTULOS"
                opcoes={IDIOMAS_TITULO}
                valor={d.idiomaTitulos}
                aoMudar={(v) => mudar("idiomaTitulos", v)}
              />
              <p className="mt-1 text-xs text-apagado">As preferências passam a valer no site junto com a Minha Lista.</p>
            </div>
            {mostrarRetorno("preferencias")}
            <button type="submit" className={`${estiloBotao} w-fit`} disabled={travado()}>
              {ocupado === "preferencias" ? "Salvando…" : "Salvar preferências"}
            </button>
          </form>
        </Secao>
      )}

      {aba === "seguranca" && (
        <>
          <Secao titulo="E-mail" descricao="Usado para entrar e para recuperar a senha. Não aparece para os outros jogadores.">
            <Campo rotulo="E-MAIL" type="email" value={d.email} disabled ajuda="Trocar o e-mail vai ficar disponível em breve." />
          </Secao>

          <Secao titulo="Senha">
            <form onSubmit={trocarSenha} className="grid gap-4 sm:grid-cols-3">
              <Campo rotulo="SENHA ATUAL" type="password" autoComplete="current-password" required value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} />
              <Campo rotulo="NOVA SENHA" type="password" autoComplete="new-password" required minLength={8} value={senhaNova} onChange={(e) => setSenhaNova(e.target.value)} />
              <Campo rotulo="REPITA A NOVA SENHA" type="password" autoComplete="new-password" required value={senhaNova2} onChange={(e) => setSenhaNova2(e.target.value)} />
              <div className="flex flex-col gap-3 sm:col-span-3">
                {mostrarRetorno("senha")}
                <button type="submit" className={`${estiloBotao} w-fit`} disabled={travado()}>
                  {ocupado === "senha" ? "Trocando…" : "Trocar senha"}
                </button>
              </div>
            </form>
          </Secao>

          <Secao titulo="Zona de perigo" perigo>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={estiloBotaoSecundario} onClick={sair} disabled={!bancoPronto}>
                Sair desta conta
              </button>
              <button type="button" className={estiloBotaoSecundario} onClick={sairDeTodos} disabled={travado()}>
                Sair de todos os outros aparelhos
              </button>
            </div>
            <form onSubmit={excluirConta} className="flex flex-col gap-3 border-t border-borda pt-4">
              <p className="text-sm text-suave">Excluir a conta apaga o seu jogador e todos os dados. Não tem volta.</p>
              <div className="max-w-xs">
                <Campo rotulo="CONFIRME COM A SUA SENHA" type="password" autoComplete="current-password" required value={senhaExcluir} onChange={(e) => setSenhaExcluir(e.target.value)} />
              </div>
              {mostrarRetorno("perigo")}
              <button
                type="submit"
                disabled={travado()}
                className="inline-flex h-11 w-fit items-center rounded-xl border-2 border-red-500 px-6 text-[15px] font-extrabold text-red-400 transition hover:bg-red-500 hover:text-white disabled:opacity-50"
              >
                Excluir minha conta
              </button>
            </form>
          </Secao>
        </>
      )}
    </div>
  );
}
