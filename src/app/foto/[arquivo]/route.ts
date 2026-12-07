import fs from "node:fs";
import { caminhoFoto } from "@/lib/fotos-locais";

export const dynamic = "force-dynamic";

/** Foto guardada de uma oferta. Publica (o Telegram e o WhatsApp precisam baixar), so le dados/fotos. */
export async function GET(_req: Request, { params }: { params: Promise<{ arquivo: string }> }) {
  const { arquivo } = await params;
  const caminho = caminhoFoto(arquivo);
  if (!caminho || !fs.existsSync(caminho)) {
    return new Response("Foto nao encontrada.", { status: 404 });
  }
  const bytes = fs.readFileSync(caminho);
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      // O nome e o hash do conteudo: nunca muda
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
