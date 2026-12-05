// Ponte entre as rotas de API do Next.js e o n8n. O navegador nunca fala direto
// com o n8n: só o servidor conhece o endereço e os segredos (variáveis de ambiente).
// Nada é gravado nem registrado em log (RNF04).

const BASE = process.env.N8N_URL ?? "http://localhost:5678/webhook";

export async function chamarN8n(
  caminho: string,
  { metodo = "POST", corpo, chave = process.env.N8N_APP_KEY }: { metodo?: "GET" | "POST"; corpo?: unknown; chave?: string } = {},
): Promise<Response> {
  try {
    const r = await fetch(`${BASE}/${caminho}`, {
      method: metodo,
      headers: { "Content-Type": "application/json", "X-Api-Key": chave ?? "" },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal: AbortSignal.timeout(20000),
    });
    return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
  } catch {
    // n8n fora do ar ou demorando: o app segue sem IA
    return Response.json({ erro: "servico_indisponivel" }, { status: 503 });
  }
}

/** Lê o corpo JSON com limite de tamanho. Devolve null se for grande demais ou inválido. */
export async function lerJson<T>(req: Request, limite = 100_000): Promise<T | null> {
  const texto = await req.text();
  if (texto.length > limite) return null;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return null;
  }
}

export const invalido = () => Response.json({ erro: "dados_invalidos" }, { status: 400 });
