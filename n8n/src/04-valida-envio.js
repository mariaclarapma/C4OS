// Workflow 4: confere a denúncia antes de repassar à delegacia. Não grava nada.
const UFS = ["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"];
const TIPOS = ["vazamento", "deepfake", "sextorsao", "perseguicao"];
const b = $input.first().json.body || {};

const erros = [];
if (!UFS.includes(b.uf)) erros.push("uf: use a sigla de um estado, por exemplo DF");
if (!Array.isArray(b.tipo_violencia) || b.tipo_violencia.length === 0 || !b.tipo_violencia.every(t => TIPOS.includes(t)))
  erros.push("tipo_violencia: lista com vazamento, deepfake, sextorsao ou perseguicao");
if (!b.consentimento || !b.consentimento.aprovado_em) erros.push("consentimento.aprovado_em: obrigatório (RN18)");

return [{ json: { valido: erros.length === 0, erros, denuncia: b } }];
