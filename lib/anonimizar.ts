// Anonimização antes de mandar texto ao Claude (RNF03).
// Troca dados pessoais por marcadores. O texto original nunca sai do aparelho.
//
// Limite: nomes só são achados quando o app os conhece (lista `nomes`, por exemplo
// o nome da usuária e do agressor digitados no caso) ou quando vêm depois de
// "me chamo", "meu nome é", "se chama" etc. Um nome solto no meio da frase passa.

const NOME = "[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]+";
const NOME_COMPLETO = `${NOME}(?:\\s+(?:d[aeo]s?\\s+)?${NOME})*`;

const REGRAS: Array<[RegExp, string]> = [
  // e-mail antes do @perfil, porque o e-mail também tem @
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[EMAIL]"],
  [/\b(?:https?:\/\/|www\.)\S+?(?=[.,;:!?)]*(?:\s|$))/gi, "[LINK]"],
  [/(^|[^\w@])@[\w.]{2,30}/g, "$1[PERFIL]"],
  [/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, "[CPF]"],
  // telefone com ou sem +55, DDD, nono dígito, traço ou espaço
  [/(?<!\d)(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?9?\d{4}[-\s]?\d{4}(?!\d)/g, "[TELEFONE]"],
  // nome logo depois de uma apresentação
  [new RegExp(`\\b(me chamo|meu nome é|meu nome e|se chama|chamad[oa]|sou a|sou o)\\s+${NOME_COMPLETO}`, "giu"), "$1 [NOME]"],
];

/**
 * Tira do texto do print os @perfis e links, no aparelho, ANTES de anonimizar.
 * Eles são prova (perfil do agressor, link do post) e entram na linha do tempo,
 * mas não vão para a IA.
 */
export function extrairContatos(texto: string): { perfis: string[]; links: string[] } {
  const semEmail = texto.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, " ");
  const links = [...new Set(semEmail.match(/\b(?:https?:\/\/|www\.)\S+?(?=[.,;:!?)]*(?:\s|$))/gi) ?? [])];
  const perfis = [...new Set([...semEmail.matchAll(/(?:^|[^\w@])(@[\w.]{2,30})/g)].map((m) => m[1].replace(/\.+$/, "")))];
  return { perfis, links };
}

function escapar(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Devolve o texto com e-mail, link, @perfil, CPF, telefone e nomes trocados
 * por [EMAIL], [LINK], [PERFIL], [CPF], [TELEFONE] e [NOME].
 * `nomes`: nomes que o app já conhece (da usuária, do agressor, de testemunhas).
 */
export function anonimizar(texto: string, nomes: string[] = []): string {
  let t = texto;
  for (const [re, troca] of REGRAS) t = t.replace(re, troca);
  for (const nome of nomes) {
    const n = nome.trim();
    if (n.length < 2) continue;
    t = t.replace(new RegExp(`(?<!\\p{L})${escapar(n)}(?!\\p{L})`, "giu"), "[NOME]");
  }
  return t;
}
