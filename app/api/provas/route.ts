import { chamarN8n, invalido, lerJson } from "@/lib/n8n";
import { anonimizar } from "@/lib/anonimizar";

// Provas (workflow 3): só o texto do OCR, nunca a imagem.
export async function POST(req: Request) {
  const corpo = await lerJson<{ texto?: string }>(req);
  if (!corpo || typeof corpo.texto !== "string") return invalido();
  return chamarN8n("provas", { corpo: { texto: anonimizar(corpo.texto) } });
}
