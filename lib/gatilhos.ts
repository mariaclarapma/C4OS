// Gatilhos de escalonamento (RN04). Rodam no aparelho, antes de qualquer IA,
// e abrem a tela de ajuda mesmo sem internet. Fonte: docs/triagem.md, seção 4.
// O teste confere que estas expressões são as mesmas do documento.

export type Gatilho = "ameaca" | "acesso" | "menor" | "suicidio" | "prazo";

export const PADROES: Record<Gatilho, string[]> = {
  ameaca: [
    "\\b(vai|vou|vamos|quer) (te |me )?(matar|machucar|bater|agredir|espancar|pegar)\\b",
    "\\bacabar com (voce|sua vida)\\b",
    "\\bquebrar (sua|tua|minha) cara\\b",
    "\\bameac\\w* (me |te )?(bater|matar|machucar|agredir)\\b",
    "\\b(tem|tenho|com) (uma )?arma\\b",
  ],
  acesso: [
    "\\bsabe onde (eu )?(moro|trabalho|estudo)\\b",
    "\\b(moramos|mora comigo|morando) juntos?\\b|\\bmora comigo\\b",
    "\\bapareceu (no meu|na minha|aqui)\\b",
    "\\bme (seguiu|segue|seguindo) ate\\b",
    "\\btem a chave\\b",
  ],
  menor: [
    "\\bminha (filha|sobrinha|neta|irma mais nova)\\b",
    "\\b(tenho|tem) (1[0-7]|[1-9]) anos\\b",
    "\\bmenor de idade\\b|\\bsou menor\\b",
    "\\badolescente\\b",
    "\\b(meu|minha) (filho|aluna|aluno)\\b",
  ],
  suicidio: [
    "\\bquero morrer\\b|\\bnao quero mais viver\\b",
    "\\b(vou|quero|penso em|pensei em|vontade de) me matar\\b",
    "\\bacabar com tudo\\b",
    "\\btirar (a )?minha (propria )?vida\\b",
    "\\bsentido (em )?viver\\b|\\bnao aguento mais\\b",
  ],
  prazo: [
    "\\bate (amanha|hoje|segunda|terca|quarta|quinta|sexta|sabado|domingo|meia noite|o fim do dia)\\b",
    "\\b(em|ate|dentro de) \\d+ ?(h|horas?|dias?|minutos?)\\b",
    "\\bprazo\\b",
    "\\bsenao (eu )?(posto|publico|mando|espalho)\\b",
  ],
};

const REGRAS = (Object.keys(PADROES) as Gatilho[]).map((g) => ({
  gatilho: g,
  regex: PADROES[g].map((p) => new RegExp(p)),
}));

/** Minúsculas e sem acentos, para as expressões valerem com ou sem acento. */
export function normalizar(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Lista os gatilhos presentes no texto. Lista vazia: nenhum gatilho. */
export function detectarGatilhos(texto: string): Gatilho[] {
  const t = normalizar(texto);
  return REGRAS.filter((r) => r.regex.some((re) => re.test(t))).map((r) => r.gatilho);
}
