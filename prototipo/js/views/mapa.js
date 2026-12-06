// "Encontre ajuda perto de você": mapa com DEAMs, delegacias, Defensorias e centros de referência.
// Dados reais do OpenStreetMap (Overpass), busca de endereço pelo Nominatim e CEP pelo ViaCEP.
import { esc, icone, toast, dialogo, $ } from '../util.js';
import { store } from '../store.js';

const TIPOS = {
  DEAM: { nome: 'Delegacia da Mulher (DEAM)', cor: '#FF6B1F' },
  DELEGACIA: { nome: 'Delegacia', cor: '#2A0F45' },
  DEFENSORIA: { nome: 'Defensoria Pública', cor: '#B0185F' },
  CENTRO: { nome: 'Centro de referência da mulher', cor: '#16101C' },
};
const OVERPASS = [['https://overpass-api.de/api/interpreter', 20000], ['https://maps.mail.ru/osm/tools/overpass/api/interpreter', 45000], ['https://overpass.kumi.systems/api/interpreter', 20000], ['https://overpass.private.coffee/api/interpreter', 20000]];
// Buscas por nome no Nominatim: mais rápidas, usadas junto com o Overpass (e no lugar dele, se cair).
// [amenity=police] é a busca por categoria do Nominatim; o raio menor traz primeiro as mais próximas.
const BUSCAS_NOMINATIM = [['delegacia da mulher', 1], ['[amenity=police]', 0.2], ['[amenity=police]', 1], ['delegacia', 0.5], ['defensoria', 1], ['centro de referência da mulher', 1], ['casa da mulher brasileira', 1]];
const DIAS = { Mo: 'seg', Tu: 'ter', We: 'qua', Th: 'qui', Fr: 'sex', Sa: 'sáb', Su: 'dom', PH: 'feriados', off: 'fechado' };

const distancia = (a, b, c, d) => {
  const R = 6371, r = (x) => (x * Math.PI) / 180;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const fmtDist = (km) => (km < 1 ? Math.round(km * 1000) + ' m' : km.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' km');
const fmtTempo = (min) => (min < 60 ? Math.max(1, Math.round(min)) + ' min' : Math.floor(min / 60) + ' h ' + String(Math.round(min % 60)).padStart(2, '0') + ' min');
const fmtHorario = (h) => h && (h === '24/7' ? 'Aberto 24 horas' : h.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|off)\b/g, (m) => DIAS[m]).replace(/;/g, ' ·'));

function classificar(t) {
  const n = t.name || t.official_name || '';
  if (t.shop || t.amenity === 'clinic' || t.amenity === 'doctors') return null;
  if (/defensoria/i.test(n)) return 'DEFENSORIA';
  if (t.amenity === 'police' || /^delegacia/i.test(n)) {
    if (/mulher|\bdeam\b|\bddm\b|\bdeav\b|feminic/i.test(n)) return 'DEAM';
    if (/militar|\bPM\b|batalh|companhia|guarda municipal|rodovi|bombeir|federal|\bPRF\b|\bBPM\b|guarita|quartel|posto de policiamento|tr[aâ]nsito|choque|\bCPRv\b|penitenci|pres[ií]dio|participa[cç]/i.test(n)) return null;
    if (t.amenity !== 'police' && t.amenity) return null;
    return 'DELEGACIA';
  }
  if (/refer[eê]ncia|casa da mulher|\bCRAM\b|\bCEAM\b|atendimento [àa] mulher|especializado/i.test(n)) return 'CENTRO';
  return null;
}
function endereco(t) {
  const rua = [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(', ');
  const resto = [t['addr:suburb'], t['addr:city'], t['addr:state']].filter(Boolean).join(' · ');
  return [rua, resto].filter(Boolean).join(' — ') || t['addr:full'] || '';
}
// Só mostra intérprete de Libras quando o dado existe no mapa (nunca supõe).
const temLibras = (t) => ['sign_language', 'sign_language:bzs', 'service:sign_language', 'interpreter:libras'].some((k) => /^(yes|sim|bzs)$/i.test(t[k] || ''));

async function buscarOverpass(lat, lon, raio) {
  const q = `[out:json][timeout:25];(
    nwr["amenity"="police"](around:${raio},${lat},${lon});
    nwr["name"~"Defensoria",i](around:${raio},${lat},${lon});
    nwr["name"~"Centro de Refer[eê]ncia|Casa da Mulher|CRAM|CEAM|Atendimento [àa] Mulher|Centro Especializado",i](around:${raio},${lat},${lon});
  );out center tags;`;
  let ultimoErro;
  for (const [url, limite] of OVERPASS) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), limite);
    try {
      const r = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: q }), signal: ctrl.signal });
      clearTimeout(t);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = JSON.parse(await r.text());
      if (!j || !Array.isArray(j.elements)) throw new Error('resposta inválida');
      return j.elements;
    } catch (e) { clearTimeout(t); ultimoErro = e; }
  }
  throw ultimoErro || new Error('sem resposta');
}

async function buscarNominatim(lat, lon, km, aoParcial, vivo) {
  const d = km / 111, dl = km / (111 * Math.cos((lat * Math.PI) / 180));
  const todos = [];
  for (let i = 0; i < BUSCAS_NOMINATIM.length; i++) {
    if (i) await new Promise((r) => setTimeout(r, 1100)); // política de uso: no máximo 1 pedido por segundo
    if (!vivo()) return todos;
    const [termo, fator] = BUSCAS_NOMINATIM[i];
    const caixa = [lon - dl * fator, lat + d * fator, lon + dl * fator, lat - d * fator].map((x) => x.toFixed(4)).join(',');
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&accept-language=pt-BR&countrycodes=br&bounded=1&limit=40&extratags=1&addressdetails=1&viewbox=${caixa}&q=${encodeURIComponent(termo)}`;
      let r = await fetch(url);
      if (r.status === 429 || r.status >= 500) { await new Promise((ok) => setTimeout(ok, 2500)); if (!vivo()) return todos; r = await fetch(url); }
      const j = await r.json();
      if (!Array.isArray(j)) continue;
      const els = j.map((x) => {
        const a = x.address || {}, ex = x.extratags || {};
        return { type: x.osm_type || 'n', id: x.osm_id, lat: +x.lat, lon: +x.lon, tags: Object.assign({}, ex, {
          name: x.name || ex.name, [x.class]: x.type,
          'addr:street': a.road, 'addr:housenumber': a.house_number, 'addr:suburb': a.suburb || a.neighbourhood,
          'addr:city': a.city || a.town || a.municipality || a.village, 'addr:state': a.state,
        }) };
      });
      todos.push(...els); aoParcial(els);
    } catch (e) { /* segue para a próxima busca */ }
  }
  return todos;
}

async function geocodificar(texto) {
  let consulta = texto.trim();
  const cep = consulta.replace(/\D/g, '');
  if (/^\d{8}$/.test(cep)) {
    const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const j = await r.json();
    if (j.erro) throw new Error('CEP não encontrado');
    consulta = [j.logradouro, j.bairro, j.localidade, j.uf].filter(Boolean).join(', ');
    const g = await nominatim(consulta) || await nominatim([j.localidade, j.uf].join(', '));
    if (!g) throw new Error('não encontrado');
    return Object.assign(g, { rotulo: `CEP ${cep.slice(0, 5)}-${cep.slice(5)} · ${j.localidade}/${j.uf}` });
  }
  const g = await nominatim(consulta);
  if (!g) throw new Error('não encontrado');
  return g;
}
async function nominatim(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&countrycodes=br&limit=1&accept-language=pt-BR&q=${encodeURIComponent(q)}`);
  const j = await r.json();
  return j[0] ? { lat: +j[0].lat, lon: +j[0].lon, rotulo: j[0].display_name.split(',').slice(0, 3).join(',') } : null;
}

export function montar(el, params) {
  let pos = null, raio = 10, locais = [], sel = null, carregando = false, erro = '';
  try { pos = JSON.parse(sessionStorage.getItem('liva:pos')); } catch (e) { /* ignore */ }
  const filtro = new Set(params.get('tipo') && TIPOS[params.get('tipo')] ? [params.get('tipo')] : Object.keys(TIPOS));
  let mapa = null, camada = null, marcadorVoce = null, linhaRota = null, rota = null, gpsErro = '';
  const marcadores = new Map();

  el.innerHTML = `<div style="max-width:1360px;margin:0 auto;padding:20px;display:flex;flex-direction:column;gap:16px">
    <section class="card" style="position:relative;overflow:hidden">
      <div aria-hidden="true" class="deco circulo" style="right:-50px;top:-50px;width:180px;height:180px;background:var(--magenta)"></div>
      <div aria-hidden="true" class="deco meia-lua" style="right:140px;top:0;width:80px;height:40px;background:var(--laranja);transform:rotate(180deg)"></div>
      <div style="position:relative;max-width:780px">
        <p class="eyebrow">Atendimento presencial</p>
        <h1 class="display" style="margin:6px 0 0;font-size:clamp(32px,4.2vw,54px);line-height:1;color:var(--roxo)">Encontre ajuda perto de você</h1>
        <p style="margin:12px 0 0;font-size:17px;line-height:1.5;color:var(--texto-2)">Delegacias da Mulher, delegacias, Defensorias Públicas e centros de referência. Escolha um lugar e prepare seu atendimento, mesmo sem intérprete.</p>
      </div>
    </section>
    <div class="mapa-layout">
      <div class="mapa-filtros">
        <form id="busca" class="card" style="padding:18px;display:flex;flex-direction:column;gap:10px" role="search">
          <button type="button" class="btn btn-lg btn-roxo" data-m="gps">${icone('alvo', { size: 18 })} Usar minha localização</button>
          <div style="display:flex;gap:8px;align-items:flex-end">
            <label class="rotulo" style="flex:1">Ou busque por cidade, endereço ou CEP<input id="q" class="campo" style="min-height:44px" placeholder="Ex.: Recife, Rua da Aurora 100 ou 01310-100" autocomplete="off"></label>
            <button type="submit" class="btn btn-laranja" aria-label="Buscar">${icone('busca', { size: 18 })}</button>
          </div>
          <label class="rotulo">Distância<select id="raio" class="campo" style="min-height:44px">${[5, 10, 25, 50].map((r) => `<option value="${r}" ${r === raio ? 'selected' : ''}>Até ${r} km</option>`).join('')}</select></label>
          <fieldset style="border:0;margin:0;padding:0"><legend class="rotulo" style="margin-bottom:6px">Tipo de atendimento</legend>
            <div class="checks">${Object.entries(TIPOS).map(([k, t]) => `<label><input type="checkbox" value="${k}" ${filtro.has(k) ? 'checked' : ''}> <span class="pino" style="width:14px;height:14px;border-width:2px;background:${t.cor}" aria-hidden="true"></span>${t.nome}</label>`).join('')}</div>
          </fieldset>
          <p class="via" style="margin:0">Para buscar, a localização que você escolher é enviada ao OpenStreetMap. A LIVA não guarda essa informação.</p>
        </form>
        <div id="status" aria-live="polite"></div>
        <ul class="lista-locais" id="lista" aria-label="Locais encontrados"></ul>
      </div>
      <div class="mapa-box"><div id="mapa" role="region" aria-label="Mapa dos locais"></div></div>
    </div>
  </div>`;

  // ---------- mapa ----------
  function iniciarMapa() {
    if (!window.L) { $('#mapa', el).innerHTML = `<p class="aviso aviso-rosa" style="margin:16px">Não foi possível carregar o mapa. A lista ao lado continua funcionando.</p>`; return; }
    mapa = L.map($('#mapa', el), { zoomControl: true, zoomAnimation: false, markerZoomAnimation: false, fadeAnimation: false }).setView(pos ? [pos.lat, pos.lon] : [-14.2, -51.9], pos ? 13 : 4);
    // Mapa base do OpenStreetMap; se os blocos falharem, troca para o CARTO (também com dados do OSM).
    const atrib = '&copy; colaboradores do <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
    let falhas = 0;
    const base = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: atrib, referrerPolicy: 'strict-origin-when-cross-origin' }).addTo(mapa);
    base.on('tileerror', () => {
      if (++falhas !== 4 || !mapa) return;
      mapa.removeLayer(base);
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', attribution: atrib + ' &copy; <a href="https://carto.com/attributions">CARTO</a>' }).addTo(mapa);
    });
    camada = L.layerGroup().addTo(mapa);
    setTimeout(() => mapa.invalidateSize(), 100);
  }
  function pintarMapa() {
    if (!mapa) return;
    camada.clearLayers(); marcadores.clear();
    if (pos) {
      if (marcadorVoce) marcadorVoce.remove();
      marcadorVoce = L.marker([pos.lat, pos.lon], { icon: L.divIcon({ className: '', html: '<div class="voce-pino"></div>', iconSize: [20, 20], iconAnchor: [10, 10] }), title: 'Você está aqui', keyboard: false }).addTo(mapa).bindTooltip('Você');
    }
    const vis = visiveis();
    vis.forEach((l) => {
      const m = L.marker([l.lat, l.lon], { icon: L.divIcon({ className: '', html: `<div class="pino" style="background:${TIPOS[l.tipo].cor}"></div>`, iconSize: [30, 30], iconAnchor: [15, 30] }), title: l.nome, alt: l.nome })
        .addTo(camada).bindPopup(`<strong>${esc(l.nome)}</strong><br>${esc(TIPOS[l.tipo].nome)} · ${fmtDist(l.dist)}`);
      m.on('click', () => selecionar(l.id, false));
      marcadores.set(l.id, m);
    });
    if (vis.length && pos && !sel) mapa.fitBounds(L.latLngBounds(vis.map((l) => [l.lat, l.lon]).concat([[pos.lat, pos.lon]])).pad(0.15), { maxZoom: 15 });
    else if (pos && !sel) mapa.setView([pos.lat, pos.lon], 13);
  }

  // ---------- lista ----------
  const visiveis = () => locais.filter((l) => filtro.has(l.tipo) && l.dist <= raio);
  function pintarStatus() {
    const st = $('#status', el);
    if (carregando && !locais.length) st.innerHTML = `<p class="aviso aviso-info" style="margin:0">Buscando locais perto de ${esc(pos?.rotulo || 'você')}…</p>`;
    else if (erro) st.innerHTML = `<div class="aviso aviso-rosa" style="margin:0;flex-direction:column"><strong>${esc(erro)}</strong><span>Enquanto isso: o Ligue 180 atende por WhatsApp, (61) 9610-0180, e informa endereços de atendimento.</span><button type="button" class="btn btn-sm btn-roxo" data-m="tentar">Tentar de novo</button></div>`;
    else if (gpsErro) st.innerHTML = `<div class="aviso aviso-rosa" style="margin:0;flex-direction:column;gap:4px"><strong>Não consegui usar sua localização.</strong><span>${esc(gpsErro)}</span><span>Você pode buscar pela cidade, endereço ou CEP acima.</span></div>`;
    else if (!pos) st.innerHTML = `<p class="aviso aviso-laranja" style="margin:0">${icone('pino', { size: 18 })}<span>Use sua localização ou busque uma cidade, endereço ou CEP para ver os locais.</span></p>`;
    else {
      const v = visiveis().length;
      st.innerHTML = `<p class="aviso aviso-info" style="margin:0;flex-direction:column;gap:4px"><strong>${v} local(is) até ${raio} km de ${esc(pos.rotulo)}</strong>
        ${carregando ? '<span>Ainda procurando mais locais…</span>' : ''}
        <span>Dados do OpenStreetMap, mantidos por voluntários. Podem estar incompletos ou desatualizados: confirme antes de ir, se puder.</span></p>`;
    }
  }
  function pintarLista() {
    const ul = $('#lista', el);
    const vis = visiveis();
    if (!pos || erro || (carregando && !locais.length)) { ul.innerHTML = ''; return; }
    if (!vis.length && !carregando) { ul.innerHTML = `<li class="local"><strong>Nenhum local encontrado com esses filtros.</strong><span>Aumente a distância ou marque mais tipos. Nem todo serviço está cadastrado no mapa aberto.</span></li>`; return; }
    ul.innerHTML = vis.map((l) => `<li class="local ${sel === l.id ? 'ativo' : ''}" id="l-${l.id}">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
        <h3><button type="button" data-m="sel" data-id="${l.id}" style="all:unset;cursor:pointer">${esc(l.nome)}</button></h3>
        <span class="pill" style="flex:none;background:var(--cinza)">${fmtDist(l.dist)}</span>
      </div>
      <span class="pill tipo-${l.tipo}" style="align-self:flex-start">${TIPOS[l.tipo].nome}${l.semNome ? ' · nome não cadastrado' : ''}</span>
      <dl>
        <dt>Endereço</dt><dd>${l.end ? esc(l.end) : '<span class="muted">Não informado no mapa. Use a rota.</span>'}</dd>
        <dt>Horário</dt><dd>${l.horario ? esc(l.horario) : '<span class="muted">Não informado</span>'}</dd>
        <dt>Contato</dt><dd>${l.tel ? `<a href="tel:${esc(l.tel.replace(/[^\d+]/g, ''))}">${esc(l.tel)}</a>` : '<span class="muted">Telefone não informado</span>'}${l.site ? ` · <a href="${esc(l.site)}" target="_blank" rel="noopener noreferrer">site</a>` : ''}${l.email ? ` · <a href="mailto:${esc(l.email)}">e-mail</a>` : ''}</dd>
        <dt>Libras</dt><dd>${l.libras ? '<strong style="color:#14532D">Intérprete de Libras informado no mapa</strong>' : '<span class="muted">Sem informação confirmada sobre intérprete. Leve seu relato pronto.</span>'}</dd>
      </dl>
      ${rota && rota.id === l.id ? `<div class="aviso ${rota.erro ? 'aviso-rosa' : 'aviso-laranja'}" style="margin:0" aria-live="polite">${icone('rota', { size: 18 })}<span>${rota.carregando ? 'Calculando a rota…' : rota.erro ? esc(rota.erro) : `<strong>${rota.modo === 'foot' ? 'A pé' : 'De carro'}: ${fmtDist(rota.km)} · cerca de ${fmtTempo(rota.min)}</strong><br><span class="via">Rota aproximada (OSRM/FOSSGIS com dados do OpenStreetMap), desenhada no mapa.</span>`}</span></div>` : ''}
      <div class="controles">
        <button type="button" class="btn btn-sm btn-roxo" data-m="rota" data-id="${l.id}" data-modo="foot">${icone('rota', { size: 14 })} Rota a pé</button>
        <button type="button" class="btn btn-sm btn-contorno" data-m="rota" data-id="${l.id}" data-modo="car">De carro</button>
        <a class="btn btn-sm btn-link" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${pos.lat}%2C${pos.lon}%3B${l.lat}%2C${l.lon}">Abrir no OpenStreetMap</a>
        <a class="btn btn-sm btn-link" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lon}">Abrir no Google Maps</a>
        ${l.tipo === 'DEAM' || l.tipo === 'DELEGACIA' || l.tipo === 'DEFENSORIA' ? `<button type="button" class="btn btn-sm btn-laranja" data-m="preparar" data-id="${l.id}">${icone('doc', { size: 14 })} Preparar meu atendimento</button>` : ''}
      </div></li>`).join('');
  }
  function pintar() { pintarStatus(); pintarLista(); pintarMapa(); }

  // Rota real calculada pelo servidor público de rotas do OpenStreetMap (FOSSGIS/OSRM).
  async function tracarRota(id, modo) {
    const l = locais.find((x) => x.id === id); if (!l || !pos) return;
    rota = { id, modo, carregando: true }; sel = id; pintarLista();
    try {
      const r = await fetch(`https://routing.openstreetmap.de/routed-${modo}/route/v1/driving/${pos.lon},${pos.lat};${l.lon},${l.lat}?overview=full&geometries=geojson`);
      const j = await r.json();
      if (!r.ok || j.code !== 'Ok' || !j.routes.length) throw new Error();
      if (!montado || !rota || rota.id !== id) return;
      const rr = j.routes[0];
      rota = { id, modo, km: rr.distance / 1000, min: rr.duration / 60 };
      if (mapa) {
        if (linhaRota) linhaRota.remove();
        linhaRota = L.geoJSON(rr.geometry, { style: { color: modo === 'foot' ? '#D62A7A' : '#2A0F45', weight: 6, opacity: 0.85 } }).addTo(mapa);
        mapa.fitBounds(linhaRota.getBounds().pad(0.15));
      }
    } catch (e) {
      if (!montado) return;
      rota = { id, modo, erro: 'Não consegui calcular a rota agora. Use “Abrir no OpenStreetMap” ou “Abrir no Google Maps”.' };
    }
    pintarLista();
  }

  function selecionar(id, mover = true) {
    if (rota && rota.id !== id) { rota = null; if (linhaRota) { linhaRota.remove(); linhaRota = null; } }
    sel = id; pintarLista();
    const l = locais.find((x) => x.id === id);
    const m = marcadores.get(id);
    if (mapa && l && mover) { mapa.setView([l.lat, l.lon], Math.max(mapa.getZoom(), 15)); }
    m && m.openPopup();
    $(`#l-${id}`, el)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function converter(e) {
    const t = e.tags || {}, tipo = classificar(t);
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (!tipo || lat == null) return null;
    const nome = t.name || t.official_name || '';
    return {
      id: String(e.type)[0] + e.id, tipo, lat, lon, semNome: !nome,
      nome: nome || (tipo === 'DELEGACIA' ? 'Unidade da polícia' : TIPOS[tipo].nome),
      end: endereco(t), horario: fmtHorario(t.opening_hours), tel: t.phone || t['contact:phone'] || t['contact:mobile'] || '',
      site: /^https?:\/\//.test(t.website || t['contact:website'] || '') ? t.website || t['contact:website'] : '',
      email: t.email || t['contact:email'] || '', libras: temLibras(t),
      dist: distancia(pos.lat, pos.lon, lat, lon),
    };
  }
  // Junta resultados das duas fontes sem repetir o mesmo lugar.
  function juntar(els) {
    els.map(converter).filter(Boolean).forEach((n) => {
      const igual = locais.find((l) => l.id === n.id || (l.tipo === n.tipo && distancia(l.lat, l.lon, n.lat, n.lon) < 0.08) || (!n.semNome && l.nome === n.nome && distancia(l.lat, l.lon, n.lat, n.lon) < 0.3));
      if (!igual) { locais.push(n); return; }
      ['end', 'horario', 'tel', 'site', 'email'].forEach((k) => { if (!igual[k] && n[k]) igual[k] = n[k]; });
      igual.libras = igual.libras || n.libras;
    });
    locais.sort((a, b) => ((b.tipo === 'DEAM') - (a.tipo === 'DEAM')) || a.dist - b.dist);
  }
  let busca = 0, montado = true;
  async function carregar() {
    if (!pos) return pintar();
    const minha = ++busca;
    carregando = true; erro = ''; gpsErro = ''; locais = []; sel = null; rota = null; if (linhaRota) { linhaRota.remove(); linhaRota = null; } pintar();
    const parcial = (els) => { if (minha !== busca || !montado) return; juntar(els); pintarStatus(); pintarLista(); pintarMapa(); };
    const r = await Promise.allSettled([
      buscarNominatim(pos.lat, pos.lon, 50, parcial, () => montado && minha === busca),
      buscarOverpass(pos.lat, pos.lon, 50000).then(parcial),
    ]);
    if (minha !== busca || !montado) return;
    carregando = false;
    if (r.every((x) => x.status === 'rejected') || (!locais.length && r[1].status === 'rejected')) {
      if (!locais.length) erro = 'Não consegui buscar os locais agora. O serviço de mapas pode estar ocupado ou sem internet.';
    }
    pintar();
  }

  async function usarGPS() {
    if (!window.isSecureContext) { gpsErro = 'A localização só funciona em endereço seguro (https ou localhost). Abra a LIVA por https ou busque pela cidade.'; pintarStatus(); return; }
    if (!navigator.geolocation) { gpsErro = 'Este navegador não informa a localização.'; pintarStatus(); return; }
    if (sessionStorage.getItem('liva:gps-ok') !== 'sim') {
      const ok = await dialogo({
        titulo: 'Usar sua localização',
        html: '<p style="margin:0">O navegador vai pedir permissão. Sua localização é usada só para buscar locais perto de você, no OpenStreetMap. A LIVA não guarda nem envia para outros lugares.</p>',
        botoes: [{ valor: true, texto: 'Continuar', classe: 'btn-roxo' }, { valor: false, texto: 'Prefiro buscar pela cidade', classe: 'btn-contorno' }],
      });
      if (!ok) { $('#q', el).focus(); return; }
      sessionStorage.setItem('liva:gps-ok', 'sim');
    }
    toast('Procurando sua localização…', 2500);
    navigator.geolocation.getCurrentPosition(
      (p) => { if (!montado) return; pos = { lat: p.coords.latitude, lon: p.coords.longitude, rotulo: 'sua localização' }; sessionStorage.setItem('liva:pos', JSON.stringify(pos)); carregar().catch((e) => console.error(e)); },
      (er) => {
        if (!montado) return;
        gpsErro = er.code === 1 ? 'A permissão de localização foi negada. Para liberar, toque no cadeado ao lado do endereço do site e permita “Localização”.'
          : er.code === 3 ? 'A localização demorou demais para responder. Tente de novo perto de uma janela ou com o Wi-Fi ligado.'
          : 'O aparelho não conseguiu descobrir onde você está agora (GPS ou rede indisponível).';
        pintarStatus(); toast('Não consegui sua localização.');
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  }

  el.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = $('#q', el).value.trim(); if (!q) return;
    try { pos = await geocodificar(q); sessionStorage.setItem('liva:pos', JSON.stringify(pos)); carregar(); }
    catch (err) { gpsErro = ''; toast('Não encontrei esse lugar. Tente o nome da cidade e o estado, ou um CEP.'); }
  });
  el.addEventListener('change', (e) => {
    if (e.target.id === 'raio') { raio = +e.target.value; pintar(); }
    if (e.target.type === 'checkbox') { e.target.checked ? filtro.add(e.target.value) : filtro.delete(e.target.value); pintar(); }
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    const m = b.dataset.m;
    if (m === 'gps') usarGPS().catch((e) => console.error(e));
    if (m === 'tentar') carregar().catch((e) => console.error(e));
    if (m === 'sel') selecionar(b.dataset.id);
    if (m === 'rota') tracarRota(b.dataset.id, b.dataset.modo).catch((e) => console.error(e));
    if (m === 'preparar') {
      const l = locais.find((x) => x.id === b.dataset.id);
      store.set({ local: Object.assign({}, l, { tipoNome: TIPOS[l.tipo].nome, origem: { lat: pos.lat, lon: pos.lon } }) });
      location.hash = '#/preparar';
    }
  });

  iniciarMapa();
  pintar();
  if (pos) carregar().catch((e) => console.error(e));
  return () => { montado = false; if (mapa) { mapa.off(); mapa.remove(); mapa = null; } };
}
