// Delegacia simulada: valida a denúncia e gera o protocolo. Não grava nada (RN12).
const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const TIPOS = ["vazamento", "deepfake", "sextorsao", "perseguicao"];
const b = $input.first().json.body || {};

const erros = [];
if (!UFS.includes(b.uf)) erros.push("uf: use a sigla de um estado, por exemplo DF");
if (!Array.isArray(b.tipo_violencia) || b.tipo_violencia.length === 0 || !b.tipo_violencia.every(t => TIPOS.includes(t)))
  erros.push("tipo_violencia: lista com vazamento, deepfake, sextorsao ou perseguicao");
if (!b.consentimento || !b.consentimento.aprovado_em) erros.push("consentimento.aprovado_em: obrigatório (RN18)");
if (erros.length) return [{ json: { statusCode: 400, body: { erro: "dados_invalidos", detalhes: erros } } }];

// Data de Brasília no formato AAAAMMDD
const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" })
  .format(new Date()).replace(/-/g, "");
// Sufixo sem caracteres que se confundem (0, O, 1, I)
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
let sufixo = "";
for (let i = 0; i < 4; i++) sufixo += LETRAS[Math.floor(Math.random() * LETRAS.length)];

return [{ json: { statusCode: 201, body: { protocolo: `DEAM-${b.uf}-${hoje}-${sufixo}`, status: "recebida", recebida_em: new Date().toISOString() } } }];
