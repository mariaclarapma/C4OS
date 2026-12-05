import { chamarN8n, invalido, lerJson } from "@/lib/n8n";

// Envio à delegacia (workflow 4). O app só chama depois do "Aprovar envio" (RN18).
export async function POST(req: Request) {
  const corpo = await lerJson<Record<string, unknown>>(req, 500_000);
  if (!corpo) return invalido();
  return chamarN8n("envio-delegacia", { corpo });
}
