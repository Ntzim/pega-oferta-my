import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

/**
 * Fotos que chegam junto com a oferta (ex.: a imagem postada no grupo de WhatsApp espelhado).
 * Ficam em dados/fotos e sao servidas em /foto/<arquivo>.jpg, para o card, a vitrine e os envios.
 */

const MAX_BYTES = 8 * 1024 * 1024;
const NOME_VALIDO = /^[a-f0-9]{32}\.jpg$/;

export function pastaFotos(): string {
  const dados = process.env.PEGA_DADOS_DIR?.trim() || path.join(process.cwd(), "dados");
  return path.join(dados, "fotos");
}

/** Caminho do arquivo, ou null se o nome nao for um dos que este modulo gera. */
export function caminhoFoto(arquivo: string): string | null {
  return NOME_VALIDO.test(arquivo) ? path.join(pastaFotos(), arquivo) : null;
}

/** Endereco publico do painel, para a foto abrir fora daqui (Telegram, WhatsApp, Buffer). */
function urlBasePublica(): string {
  const candidatos = [
    process.env.PEGA_URL_PUBLICA,
    process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : "",
    process.env.NEXT_PUBLIC_APP_URL,
  ];
  for (const c of candidatos) {
    const v = (c || "").trim().replace(/\/+$/, "");
    if (/^https?:\/\//i.test(v)) return v;
  }
  return "";
}

/**
 * Guarda a foto (base64 ou data URL) como JPEG de ate 1200px e devolve a URL dela.
 * Regrava pelo sharp: o que nao for imagem de verdade e recusado. null = foto invalida.
 */
export async function salvarFotoBase64(base64: string): Promise<string | null> {
  const limpo = base64.replace(/^data:image\/[\w.+-]+;base64,/, "").trim();
  if (!limpo) return null;
  const bruto = Buffer.from(limpo, "base64");
  if (bruto.length === 0 || bruto.length > MAX_BYTES) return null;

  let jpeg: Buffer;
  try {
    jpeg = await sharp(bruto, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
  } catch {
    return null;
  }

  const arquivo = `${crypto.createHash("sha256").update(jpeg).digest("hex").slice(0, 32)}.jpg`;
  const pasta = pastaFotos();
  fs.mkdirSync(pasta, { recursive: true });
  const destino = path.join(pasta, arquivo);
  if (!fs.existsSync(destino)) fs.writeFileSync(destino, jpeg);
  return `${urlBasePublica()}/foto/${arquivo}`;
}
