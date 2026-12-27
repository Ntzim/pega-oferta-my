import { expirarOfertasAntigas } from "@/lib/db";
import { lerOfertas, type FiltroEstado, type OrdemOfertas } from "@/lib/ofertas-tela";
import { responderSeMudou } from "@/lib/versao";

export const dynamic = "force-dynamic";

const ORDENS: OrdemOfertas[] = ["novas", "nota", "ganho"];
const ESTADOS: FiltroEstado[] = ["todas", "espera", "fila", "saiu", "fora"];

/** A tela Ofertas: tudo que chegou e como esta em cada canal. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const texto = (k: string) => (q.get(k) || "").trim().slice(0, 120) || undefined;
  expirarOfertasAntigas();
  // Faixa de preco: "ate-30" ou "acima-500"
  const [tipoPreco, valorPreco] = (q.get("preco") || "").split("-");
  const limitePreco = Math.max(0, Number(valorPreco) || 0);
  return responderSeMudou(req, () =>
    lerOfertas({
      estado: ESTADOS.find((e) => e === q.get("estado")) || "todas",
      dias: q.get("dias") === "7" ? 7 : 1,
      loja: texto("loja"),
      nicho: texto("nicho"),
      busca: texto("q"),
      precoAte: tipoPreco === "ate" ? limitePreco : undefined,
      precoAcima: tipoPreco === "acima" ? limitePreco : undefined,
      quantas: Number(q.get("quantas")) || undefined,
      ordem: ORDENS.find((o) => o === q.get("ordem")),
    })
  );
}
