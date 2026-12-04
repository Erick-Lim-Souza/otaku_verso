"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, mensagemDeErro } from "@/lib/auth-client";
import { CLASSES, emblemaDaClasse, GENEROS_JOGADOR, idade, RACAS, UNIVERSOS, validarNick } from "@/lib/jogador";
import { Campo, EscolhaComOutro, estiloBotao, estiloBotaoSecundario, Mensagem, Selecao } from "./ui";
import { CarregandoTela } from "@/components/ui/CarregandoPlaneta";
import ModalAviso from "@/components/ui/ModalAviso";

// Cadastro em 2 passos (reaproveita a ideia do onboarding RPG do projeto antigo):
// 1) e-mail e senha; 2) "Crie seu jogador". A conta só é criada no fim do passo 2.

const IDADE_MINIMA = 13;

// voltarPara (04/12/2026): quem veio de uma obra compartilhada volta para ela depois de criar a conta
export default function FormCadastro({ bancoPronto, voltarPara = "/perfil" }: { bancoPronto: boolean; voltarPara?: string }) {
  const router = useRouter();
  const [passo, setPasso] = useState<1 | 2>(1);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [criado, setCriado] = useState(false);

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [senha2, setSenha2] = useState("");

  const [nick, setNick] = useState("");
  const [universo, setUniverso] = useState("");
  const [raca, setRaca] = useState("");
  const [classe, setClasse] = useState("");
  const [genero, setGenero] = useState("");
  const [nascimento, setNascimento] = useState("");

  function avancar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    if (senha.length < 8) return setErro("A senha precisa de pelo menos 8 caracteres.");
    if (senha !== senha2) return setErro("As senhas não são iguais.");
    setPasso(2);
  }

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    const erroNick = validarNick(nick);
    if (erroNick) return setErro(erroNick);
    if (!universo.trim() || !raca.trim() || !classe.trim()) return setErro("Escolha universo, raça e classe do seu jogador.");
    const anos = idade(nascimento);
    if (anos === null) return setErro("Informe a sua data de nascimento.");
    if (anos < IDADE_MINIMA) return setErro(`É preciso ter pelo menos ${IDADE_MINIMA} anos para criar uma conta.`);

    setEnviando(true);
    const { error } = await authClient.signUp.email({
      email: email.trim(),
      password: senha,
      name: nick.trim(),
      universo: universo.trim(),
      raca: raca.trim(),
      classe: classe.trim(),
      genero,
      nascimento,
    });
    setEnviando(false);
    if (error) {
      setErro(mensagemDeErro(error));
      // e-mail já usado: volta para o passo 1 para trocar
      if (error.code?.startsWith("USER_ALREADY_EXISTS")) setPasso(1);
      return;
    }
    // Antes: ia direto para o perfil. Agora mostra a janela de boas-vindas e vai ao fechar.
    // router.push("/perfil?bemvindo=1");
    setCriado(true);
  }

  function irAoPerfil() {
    // antes: router.push("/perfil");
    router.push(voltarPara);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      {enviando && <CarregandoTela texto="Criando seu jogador…" />}
      <ModalAviso
        aviso={criado ? { tipo: "sucesso", titulo: "Conta criada!", mensagem: `Bem-vindo ao OtakuVerso, ${nick.trim()}. Sua jornada começa agora.` } : null}
        aoFechar={irAoPerfil}
      />
      {/* Indicador de passos */}
      <ol className="flex items-center gap-3 text-xs font-extrabold tracking-[0.08em]">
        {["CONTA", "CRIE SEU JOGADOR"].map((nome, i) => (
          <li key={nome} className={`flex items-center gap-2 ${passo === i + 1 ? "text-neon" : "text-apagado"}`}>
            <span
              className={`grid h-6 w-6 place-items-center rounded-full border ${
                passo === i + 1 ? "border-neon bg-neon text-neon-escuro" : "border-borda"
              }`}
            >
              {i + 1}
            </span>
            {nome}
          </li>
        ))}
      </ol>

      {passo === 1 ? (
        <form onSubmit={avancar} className="flex flex-col gap-4">
          <Campo
            rotulo="E-MAIL"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com"
          />
          <Campo
            rotulo="SENHA"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            ajuda="Pelo menos 8 caracteres."
          />
          <Campo
            rotulo="CONFIRME A SENHA"
            type="password"
            autoComplete="new-password"
            required
            value={senha2}
            onChange={(e) => setSenha2(e.target.value)}
          />
          {erro && <Mensagem tipo="erro">{erro}</Mensagem>}
          <button type="submit" className={`${estiloBotao} mt-1 w-full`}>
            Continuar →
          </button>
          <p className="text-center text-sm text-suave">
            Já tem conta?{" "}
            <Link href={voltarPara === "/perfil" ? "/entrar" : `/entrar?voltar=${encodeURIComponent(voltarPara)}`} className="font-bold text-neon hover:text-neon-claro">
              Entrar
            </Link>
          </p>
        </form>
      ) : (
        <form onSubmit={criar} className="flex flex-col gap-5">
          {/* Prévia do cartão do jogador */}
          <div className="flex items-center gap-3 rounded-xl border border-borda bg-fundo-escuro p-3">
            <span className="grid h-12 w-12 place-items-center rounded-full border border-neon/50 bg-neon/10 text-2xl" aria-hidden="true">
              {emblemaDaClasse(classe)}
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-2xl leading-none tracking-[0.04em]">{nick.trim() || "Seu nick"}</p>
              <p className="truncate text-xs text-suave">
                {[raca, classe, universo].filter((v) => v.trim()).join(" · ") || "Raça · Classe · Universo"} · Nível 1
              </p>
            </div>
          </div>

          <Campo
            rotulo="NICK"
            required
            maxLength={20}
            value={nick}
            onChange={(e) => setNick(e.target.value)}
            placeholder="Ex.: Viajante_do_Norte"
            ajuda="É o nome que os outros vão ver. 3 a 20 caracteres, sem espaços."
          />
          <EscolhaComOutro rotulo="UNIVERSO" opcoes={UNIVERSOS} valor={universo} aoMudar={setUniverso} />
          <EscolhaComOutro rotulo="RAÇA" opcoes={RACAS} valor={raca} aoMudar={setRaca} />
          <EscolhaComOutro rotulo="CLASSE" opcoes={CLASSES} valor={classe} aoMudar={setClasse} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Selecao
              rotulo="GÊNERO"
              opcoes={GENEROS_JOGADOR.map((g) => ({ valor: g, rotulo: g }))}
              valor={genero}
              aoMudar={setGenero}
            />
            <Campo
              rotulo="DATA DE NASCIMENTO"
              type="date"
              required
              value={nascimento}
              onChange={(e) => setNascimento(e.target.value)}
              ajuda="Fica oculta. Serve só para o filtro de conteúdo +18."
            />
          </div>

          {erro && <Mensagem tipo="erro">{erro}</Mensagem>}
          <div className="flex gap-3">
            <button type="button" className={estiloBotaoSecundario} onClick={() => (setErro(null), setPasso(1))}>
              ← Voltar
            </button>
            <button type="submit" className={`${estiloBotao} flex-1`} disabled={enviando || !bancoPronto}>
              {enviando ? "Criando…" : "Criar meu jogador"}
            </button>
          </div>
          <p className="text-center text-xs text-apagado">
            Ao criar a conta você concorda com os{" "}
            <Link href="/termos" className="underline hover:text-neon">
              Termos de uso
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" className="underline hover:text-neon">
              Política de privacidade
            </Link>
            .
          </p>
        </form>
      )}
    </div>
  );
}
