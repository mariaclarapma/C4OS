import { chamarN8n, invalido, lerJson } from "@/lib/n8n";
import { anonimizar } from "@/lib/anonimizar";

type Corpo = { mensagens?: { role: string; content: string }[]; tipos?: string[] };

// Chat (workflow 2). Anonimiza de novo aqui, como segunda camada (RNF03).
export async function POST(req: Request) {
  const corpo = await lerJson<Corpo>(req);
  if (!corpo || !Array.isArray(corpo.mensagens)) return invalido();
  const mensagens = corpo.mensagens.map((m) => ({ role: m.role, content: anonimizar(String(m.content ?? "")) }));
  return chamarN8n("chat", { corpo: { mensagens, tipos: corpo.tipos } });
}
