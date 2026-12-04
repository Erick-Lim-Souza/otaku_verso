// Faixa mostrada nas telas de conta enquanto o Supabase não estiver configurado.
export default function AvisoSemBanco() {
  return (
    <p className="rounded-xl border border-estrela/40 bg-estrela/10 px-4 py-3 text-sm text-estrela">
      As contas ainda estão em construção: o banco de dados não foi configurado. Você pode ver as telas, mas ainda não dá
      para entrar nem criar conta.
    </p>
  );
}
