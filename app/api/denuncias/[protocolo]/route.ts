import { chamarN8n } from "@/lib/n8n";

// Status do protocolo (workflow 5).
export async function GET(_req: Request, { params }: { params: Promise<{ protocolo: string }> }) {
  const { protocolo } = await params;
  return chamarN8n(`v1/denuncias/${encodeURIComponent(protocolo)}`, { metodo: "GET", chave: process.env.N8N_DELEGACIA_KEY });
}
