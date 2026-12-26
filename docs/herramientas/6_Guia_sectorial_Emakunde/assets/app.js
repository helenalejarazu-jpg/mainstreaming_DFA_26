/* Guía EPIG v2 · Red Kuorum
   Datos: window.GUIA (catálogo), window.SECTORES (texto íntegro + esquema por sector),
   window.CIFRAS (Cifras 2024), window.JURIDICO (marco jurídico y mandatos generales). */
'use strict';
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sinTags = s => String(s ?? '').replace(/<[^>]+>/g, '');
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* ---------- iconos (trazo, 24px) ---------- */
const ICO = {
  contexto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>',
  presencia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3 20c0-3 2.5-5 5-5s5 2 5 5M13.5 20c0-2.5 1.5-4.5 3.5-4.5s3.5 2 3.5 4.5"/></svg>',
  acceso: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6"/></svg>',
  participacion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 21h16M6 21V11M10 21V7M14 21V12M18 21V4"/></svg>',
  normas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 006 0zM17 7l-3 7a3 3 0 006 0z"/></svg>',
  mandatos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/></svg>',
  refdoc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5a2 2 0 012-2h12v16H6a2 2 0 00-2 2zM4 19V5M8 7h6"/></svg>',
  datos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  pdf: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 3h9l4 4v14H6zM14 3v5h5"/></svg>',
  libro: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 5h7a3 3 0 013 3v13a2 2 0 00-2-2H2zM22 5h-7a3 3 0 00-3 3v13a2 2 0 012-2h8z"/></svg>',
};

const BLOQUES = [
  { id: 'contexto', t: 'Contextualización', et: 'Punto de partida', c: 'var(--c-contexto)' },
  { id: 'presencia', t: 'Presencia de mujeres y hombres', et: 'Dimensión clave 1', c: 'var(--c-presencia)' },
  { id: 'acceso', t: 'Acceso a recursos', et: 'Dimensión clave 2', c: 'var(--c-acceso)' },
  { id: 'participacion', t: 'Toma de decisiones', et: 'Dimensión clave 3', c: 'var(--c-participacion)' },
  { id: 'normas', t: 'Normas sociales y valores', et: 'Dimensión clave 4', c: 'var(--c-normas)' },
  { id: 'mandatos', t: 'Normativa', et: 'Dimensión clave 5', c: 'var(--c-mandatos)' },
];
const DIMS = BLOQUES.slice(1);

/* ---------- navegación ---------- */
function go(r) { location.hash = r; }
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => { construirNav(); router(); });

function construirNav() {
  const menu = (r, l, cl, sub) => `<div class="desp"><button type="button" data-r="${r}">${l}<span class="flecha"></span></button><div class="desp-m ${cl}">${sub}</div></div>`;
  const sub = (r, ic, t) => `<button type="button" data-r="${r}"><span aria-hidden="true">${ic}</span>${esc(t)}</button>`;
  document.getElementById('nav').innerHTML = `<button type="button" data-r="inicio">Inicio</button>
    ${menu('sectores', 'Sectores', 'sectores', GUIA.sectores.map(x => sub('sector/' + x.id, x.icono, x.nombre)).join(''))}
    ${menu('cifras', 'Cifras 2024', 'lista', Object.values(CIFRAS).sort((a, b) => a.num - b.num).map(a => sub('cifras/' + a.id, a.icono, a.nombre)).join(''))}
    <button type="button" data-r="juridico">Marco jurídico</button>`;
  document.getElementById('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(b.dataset.r); });
  const q = document.getElementById('q');
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && q.value.trim().length >= 2) go('buscar/' + encodeURIComponent(q.value.trim())); });
}
function marcarNav(base) {
  document.querySelectorAll('#nav button').forEach(b => {
    const r = b.dataset.r;
    b.classList.toggle('act', r === base || (r === 'sectores' && base === 'sector') || (r === 'cifras' && base === 'cifras'));
  });
}
function router() {
  const raw = location.hash.replace(/^#/, '') || 'inicio';
  const [ruta, qs] = raw.split('?');
  const params = new URLSearchParams(qs || '');
  const [base, arg, sub] = ruta.split('/');
  marcarNav(base);
  cerrarVisor(); cerrarFlot(); cerrarIntegro();
  if (base === 'sector' && SECTORES[arg]) return renderSector(arg, params, sub);
  if (base === 'sectores') return renderInicio('sectores');
  if (base === 'cifras' && arg) return renderAmbito(arg, params);
  if (base === 'cifras') return renderCifras();
  if (base === 'juridico') return renderJuridico(params);
  if (base === 'buscar') return renderBuscar(decodeURIComponent(arg || ''));
  if (base === 'metodo') return renderMetodo();
  renderInicio();
}

/* ---------- utilidades de interfaz ---------- */
const chipPag = (pdf, pag, txt) => pag ? `<button type="button" class="chip-pag" data-pdf="${esc(pdf)}" data-pag="${pag}" title="Ver esta página en el PDF original">${txt || 'pág. ' + pag}</button>` : '';
const migas = arr => `<nav class="migas" aria-label="Ruta">${arr.map((x, i) => i < arr.length - 1 ? `<button type="button" onclick="go('${x[0]}')">${esc(x[1])}</button><span>›</span>` : `<span>${esc(x[1])}</span>`).join('')}</nav>`;

/* ---------- visor del PDF original ---------- */
function abrirPDF(pdf, pag, titulo) {
  const v = document.getElementById('visor');
  const url = pdf + '#page=' + (pag || 1);
  v.querySelector('b').textContent = (titulo || 'Documento original') + (pag ? ' · página ' + pag : '');
  v.querySelector('.abrir').href = url;
  const cuerpo = v.querySelector('.visor-cuerpo');
  cuerpo.innerHTML = `<iframe title="Documento original en PDF" src="${esc(url)}"></iframe>`;
  v.hidden = false;
  v.querySelector('.cerrar').focus();
}
function abrirImagen(src, titulo, pdf, pag) {
  const v = document.getElementById('visor');
  v.querySelector('b').textContent = titulo || 'Figura';
  v.querySelector('.abrir').href = pdf ? pdf + '#page=' + pag : src;
  v.querySelector('.visor-cuerpo').innerHTML = `<div class="visor-img"><img src="${esc(src)}" alt="${esc(titulo)}"></div>`;
  v.hidden = false;
  v.querySelector('.cerrar').focus();
}
function cerrarVisor() { const v = document.getElementById('visor'); if (v && !v.hidden) { v.hidden = true; v.querySelector('.visor-cuerpo').innerHTML = ''; } }
document.addEventListener('click', e => {
  const dm = e.target.closest('.desp-m button');
  if (dm) { const d = dm.closest('.desp'); d.classList.add('cierra'); document.activeElement.blur(); setTimeout(() => d.classList.remove('cierra'), 350); }
  const pa = e.target.closest('[data-parte]');
  if (pa && SACT) { const [b, i] = pa.dataset.parte.split('/'); abrirParte(SACT, b, i, pa); return; }
  const vi = e.target.closest('[data-vision]');
  if (vi && SACT) { abrirVision(SACT, vi.dataset.vision, vi); return; }
  const ig = e.target.closest('[data-integro]');
  if (ig && SACT) { const [b, i] = ig.dataset.integro.split('/'); abrirIntegro(SACT, b, parteDe(SACT, b, i)); return; }
  if (e.target.closest('[data-cerrar]')) { cerrarIntegro(); return; }
  if (e.target.closest('[data-cerrar-flot]')) { cerrarFlot(); return; }
  const c = e.target.closest('[data-pdf]');
  if (c) { e.preventDefault(); abrirPDF(c.dataset.pdf, +c.dataset.pag, c.dataset.titulo || tituloDoc(c.dataset.pdf)); return; }
  const im = e.target.closest('img[data-zoom]');
  if (im) { abrirImagen(im.getAttribute('src'), im.alt, im.dataset.pdfsrc, im.dataset.pag); return; }
  if (e.target.closest('#visor .cerrar') || e.target.id === 'visor') cerrarVisor();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { const v = document.getElementById('visor'); if (v && !v.hidden) cerrarVisor(); else if (!cerrarIntegro()) cerrarFlot(); }
  const fi = e.target.closest && e.target.closest('circle[data-parte]');
  if (fi && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fi.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
});
function tituloDoc(pdf) {
  for (const s of Object.values(SECTORES)) if (s.pdf === pdf) return 'Material sectorial · ' + s.nombre;
  if (/cifras/.test(pdf)) return 'Cifras 2024 · Mujeres y hombres en Euskadi';
  if (/marco/.test(pdf)) return 'Marco normativo';
  if (/mandatos/.test(pdf)) return 'Mandatos jurídicos generales';
  return 'Documento original';
}

/* ---------- INICIO ---------- */
function renderInicio(foco) {
  const cards = GUIA.sectores.map(x => {
    const s = SECTORES[x.id];
    const frase = s && s.esquema && s.esquema.sector ? s.esquema.sector.en_una_frase : '';
    return `<button type="button" class="tarjeta" onclick="go('sector/${x.id}')">
      <span class="ico" aria-hidden="true">${x.icono}</span><h3>${esc(x.nombre)}</h3>
      <p>${esc(recortar(frase, 140))}</p></button>`;
  }).join('');
  app.innerHTML = `
  <section class="hero">
    <img class="logo-b" src="assets/logo-blanco.png" alt="Red Kuorum">
    <span class="pill">Materiales sectoriales de Emakunde</span>
    <h1>Guía para la evaluación previa de impacto de género (EPIG)</h1>
    <p>Esta guía reúne los veinte materiales sectoriales que Emakunde ha publicado para apoyar las evaluaciones de impacto de género, junto con los datos de <b>Cifras 2024 · Mujeres y hombres en Euskadi</b> y el marco jurídico. Cada sector se presenta primero como un esquema que se entiende sin haber leído el documento, y desde cada bloque se llega al texto completo y al PDF original.</p>
    <div class="acciones"><button type="button" class="btn btn-blanco" onclick="document.getElementById('lista-sectores').scrollIntoView()">Elegir un sector</button>
    <button type="button" class="btn btn-borde" onclick="go('metodo')">Cómo se ha hecho esta guía</button></div>
  </section>
  <div class="pasos">
    <div class="paso"><span class="n">1</span><h3>Elige el sector</h3><p>Escoge el ámbito al que pertenece la norma o el plan que vas a evaluar.</p></div>
    <div class="paso"><span class="n">2</span><h3>Lee el esquema</h3><p>Cada dimensión resume qué desigualdades describe el documento, con sus cifras y con preguntas que orientan la evaluación.</p></div>
    <div class="paso"><span class="n">3</span><h3>Profundiza</h3><p>Abre el texto completo de cada bloque, con sus tablas y gráficos, o ve directamente a la página del PDF original.</p></div>
  </div>
  <div class="titulo-sec" id="lista-sectores"><span class="n">20 sectores</span><h2>Materiales sectoriales</h2><span class="linea"></span></div>
  <div class="rejilla">${cards}</div>
  <div class="titulo-sec"><span class="n">Transversal</span><h2>Datos y marco jurídico</h2><span class="linea"></span></div>
  <div class="dos-col">
    <button type="button" class="destacada cifras" onclick="go('cifras')"><h3>Cifras 2024</h3><p>Datos estadísticos sobre la situación de mujeres y hombres en Euskadi en siete ámbitos.</p></button>
    <button type="button" class="destacada juridico" onclick="go('juridico')"><h3>Marco jurídico</h3><p>Normativa internacional, europea, estatal, autonómica y foral, y mandatos jurídicos generales.</p></button>
  </div>`;
  if (foco === 'sectores') document.getElementById('lista-sectores').scrollIntoView();
  else window.scrollTo(0, 0);
}
function recortar(t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t; }

/* ---------- SECTOR ---------- */
function bloqueDe(s, id) { return s.bloques.find(b => b.id === id) || { id, items: [], notas: [] }; }
function esqDe(s, id) { return (s.esquema && s.esquema.bloques && s.esquema.bloques[id]) || null; }
const rangoPag = b => b.p0 ? (b.p0 === b.p1 ? 'pág. ' + b.p0 : 'págs. ' + b.p0 + '–' + b.p1) : '';

function renderSector(id, params, sub) {
  const s = SECTORES[id];
  if (s.corto) return renderSectorMapa(s, sub, params);
  const e = s.esquema || {};
  const sec = e.sector || {};
  const nav = [`<div class="grp">Esquema</div>`, `<button type="button" data-ir="vision"><span class="pt" style="background:var(--violeta)"></span>Visión general</button>`]
    .concat(BLOQUES.map(b => `<button type="button" data-ir="${b.id}"><span class="pt" style="background:${b.c}"></span>${b.t}</button>`))
    .concat([`<div class="grp">Referencias y datos</div>`,
      `<button type="button" data-ir="refdoc"><span class="pt" style="background:var(--c-refdoc)"></span>Referencias legales y documentales</button>`,
      (s.cifras || []).length ? `<button type="button" data-ir="datos"><span class="pt" style="background:var(--c-datos)"></span>Datos · Cifras 2024</button>` : '']).join('');

  const mapa = DIMS.map(b => {
    const q = esqDe(s, b.id) || {};
    const nd = (q.datos || []).length, np = (q.preguntas || []).length, nm = (q.grupos || []).reduce((a, g) => a + g.mandatos.length, 0);
    const meta = b.id === 'mandatos' ? `${nm} mandatos` : `${nd} cifras · ${np} preguntas`;
    return `<button type="button" style="--c:${b.c}" data-ir="${b.id}"><span class="t">${b.t}</span><span class="r">${esc(recortar(q.en_breve || '', 150))}</span><span class="m">${meta}</span></button>`;
  }).join('');

  const lista = (arr, cls) => (arr || []).length ? `<ul class="lista-ideas ${cls || ''}">${arr.map((x, i) => `<li><span class="num">${i + 1}</span><span class="tx">${esc(x.texto)}${chipPag(s.pdf, x.pag)}</span></li>`).join('')}</ul>` : '';

  app.innerHTML = `
  ${migas([['inicio', 'Inicio'], ['sectores', 'Sectores'], ['', s.nombre]])}
  <section class="hero">
    <span class="pill">Material sectorial de Emakunde${s.anio ? ' · ' + esc(s.anio) : ''}</span>
    <h1><span aria-hidden="true">${s.icono}</span> ${esc(s.nombre)}</h1>
    <p>${esc(s.titulo_doc || '')}${s.autoria ? ' · Autoría: ' + esc(s.autoria) : ''}${s.fecha ? ' · ' + esc(s.fecha) : ''}</p>
    <div class="acciones">
      <button type="button" class="btn btn-blanco" data-pdf="${s.pdf}" data-pag="1">${ICO.pdf} Documento completo (PDF, ${s.paginas} págs.)</button>
      <a class="btn btn-borde" href="${s.pdf}" target="_blank" rel="noopener">Abrir en otra pestaña</a>
    </div>
  </section>
  <div class="diseno">
    <aside class="subnav" aria-label="Apartados del sector">${nav}</aside>
    <div class="contenido">
      <section class="vision" id="bl-vision">
        <h2>Visión general</h2>
        ${sec.en_una_frase ? `<p class="frase">${esc(sec.en_una_frase)}</p>` : '<div class="aviso">El esquema de este sector todavía no está disponible. El texto completo y el PDF sí lo están.</div>'}
        ${(sec.por_que_importa || []).length ? `<h3>Por qué importa el género en este sector</h3>${lista(sec.por_que_importa)}` : ''}
        ${(sec.claves || []).length ? `<h3>Conclusiones principales del documento</h3>${lista(sec.claves)}` : ''}
        <p class="tc-aviso">El esquema es una síntesis redactada por Red Kuorum a partir del documento de Emakunde; cada idea remite a su página. El texto literal está en «Leer el texto completo» de cada bloque.</p>
      </section>
      <div class="titulo-sec"><span class="n">Las cinco dimensiones</span><h2>Mapa del sector</h2><span class="linea"></span></div>
      <div class="mapa">${mapa}</div>
      ${BLOQUES.map(b => renderBloque(s, b)).join('')}
      ${renderRefdoc(s)}
      ${renderPanelCifras(s)}
    </div>
  </div>`;
  app.querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => irA(b.dataset.ir)));
  activarSubnav();
  const destino = params.get('b'), q = params.get('q');
  if (destino) { const ok = resaltar(s, destino, q); if (!ok) irA(destino); } else window.scrollTo(0, 0);
}
function irA(id) { const el = document.getElementById('bl-' + id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
let obs;
function activarSubnav() {
  obs && obs.disconnect();
  const bt = [...document.querySelectorAll('.subnav [data-ir]')];
  obs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) bt.forEach(b => b.classList.toggle('act', 'bl-' + b.dataset.ir === en.target.id)); }), { rootMargin: '-90px 0px -65% 0px' });
  document.querySelectorAll('.contenido > [id^="bl-"]').forEach(el => obs.observe(el));
}

function renderBloque(s, b) {
  const bl = bloqueDe(s, b.id);
  const q = esqDe(s, b.id) || {};
  let cuerpo = q.en_breve ? `<p class="en-breve">${esc(q.en_breve)}</p>` : '';
  if (b.id === 'mandatos') {
    if ((q.grupos || []).length) {
      cuerpo += `<div class="rotulo">Qué obliga a hacer la normativa <span class="sint">síntesis</span></div>` + q.grupos.map(g => `
        <div class="grupo-mand"><h4>${esc(g.tema)}</h4>${g.mandatos.map(m => `<div class="mand"><div class="tx">${esc(m.resumen)}${chipPag(s.pdf, m.pag)}</div><span class="norma">${esc(m.norma)}</span></div>`).join('')}</div>`).join('');
    }
  } else {
    if ((q.datos || []).length) cuerpo += `<div class="rotulo">Cifras destacadas</div><div class="kpis">${q.datos.map(d => `
      <div class="kpi"><span class="v">${esc(d.valor)}</span><span class="l">${esc(d.etiqueta)}</span>${d.comparacion ? `<span class="c">${esc(d.comparacion)}</span>` : ''}<span class="pie">${chipPag(s.pdf, d.pag)}</span></div>`).join('')}</div>`;
    if ((q.ideas || []).length) cuerpo += `<div class="rotulo">Ideas clave <span class="sint">síntesis</span></div><ul class="ideas">${q.ideas.map(i => `<li><span class="tx">${esc(i.texto)}${chipPag(s.pdf, i.pag)}</span></li>`).join('')}</ul>`;
    if ((q.preguntas || []).length) cuerpo += `<div class="rotulo">Preguntas para orientar la EPIG</div><div class="preguntas">${q.preguntas.map(p => `<div class="pregunta"><span class="q">?</span><span class="tx">${esc(p.texto)}${chipPag(s.pdf, p.pag)}</span></div>`).join('')}</div>`;
  }
  const nItems = bl.items.length;
  return `<section class="dim" id="bl-${b.id}" style="--c:${b.c}">
    <div class="dim-cab"><span class="ic">${ICO[b.id]}</span><div><div class="et">${b.et}</div><h2>${b.t}</h2></div>
      <div class="der">${bl.p0 ? chipPag(s.pdf, bl.p0, rangoPag(bl)) : ''}</div></div>
    <div class="dim-cuerpo">${cuerpo || (nItems ? '' : '<p class="tc-aviso">El documento no desarrolla este bloque.</p>')}${accionesDim(s, b, bl)}</div>
  </section>`;
}
function accionesDim(s, b, bl) {
  return `<div class="acciones-dim">
      ${bl.items.length ? `<button type="button" class="btn btn-suave" aria-expanded="false" onclick="toggleTexto(this,'${s.id}','${b.id}')">${ICO.libro} Leer el texto completo</button>` : ''}
      ${bl.p0 ? `<button type="button" class="btn btn-linea" data-pdf="${s.pdf}" data-pag="${bl.p0}">${ICO.pdf} Ver en el PDF original (${rangoPag(bl)})</button>` : ''}
    </div><div class="texto-completo" id="tc-${b.id}" hidden></div>`;
}

/* ---------- SECTOR: esquema navegable (sectores con capa corta) ---------- */
const trazo = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICO_P = {
  persona: trazo('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/>'),
  diana: trazo('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  balanza: ICO.normas, libro: ICO.refdoc, participacion: ICO.participacion,
  escudo: trazo('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'),
  pastilla: trazo('<rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9 9l6 6"/>'),
  corazon: trazo('<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z"/>'),
  actividad: trazo('<path d="M3 12h4l3-7 4 14 3-7h4"/>'),
  manos: trazo('<path d="M4 13l5 5c2 2 5 2 7 0l4-4M4 13l3-3 3 3M20 14l-3-3-4 3"/>'),
  maletin: trazo('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>'),
  euro: trazo('<path d="M18 6a7 7 0 100 12M4 10h10M4 14h10"/>'),
  cruz: trazo('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>'),
  birrete: trazo('<path d="M2 10l10-5 10 5-10 5zM6 12v5c3 2 9 2 12 0v-5"/>'),
  luna: trazo('<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>'),
  casa: trazo('<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>'),
  pantalla: trazo('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
};
const C_VISION = '#6f0b94', C_CONTEXTO = '#9a3fb5';
const rutaS = (s, v) => `sector/${s.id}${v ? '/' + v : ''}`;
const irVista = (s, v, t, cl) => `<button type="button" class="${cl || ''}" onclick="go('${rutaS(s, v)}')">${t}</button>`;
const PISTA = 'Pulsa cada parte del esquema: se abre un resumen y, desde él, el texto íntegro del documento.';
let SACT = null; // sector que se está viendo

/* barra de apartados del sector, bajo el menú general */
function barraSector(s, vista) {
  const dim = DIMS.find(b => b.id === vista);
  const ref = vista === 'refdoc' || vista === 'datos';
  return `<nav class="secbar" aria-label="Apartados de ${esc(s.nombre)}">
    ${irVista(s, '', `<span aria-hidden="true">${s.icono}</span> ${esc(s.nombre)}`, 'secbar-t' + (vista ? '' : ' act'))}
    ${irVista(s, 'vision', 'Visión general', vista === 'vision' ? 'act' : '')}
    ${irVista(s, 'contexto', 'Contextualización', vista === 'contexto' ? 'act' : '')}
    <div class="desp"><button type="button" class="${dim ? 'act' : ''}">Ámbitos de análisis<span class="flecha"></span></button><div class="desp-m lista">${DIMS.map(b => irVista(s, b.id, b.t)).join('')}</div></div>
    <div class="desp"><button type="button" class="${ref ? 'act' : ''}">Referencias y datos<span class="flecha"></span></button><div class="desp-m lista">${irVista(s, 'refdoc', 'Referencias legales y documentales')}${(s.cifras || []).length ? irVista(s, 'datos', 'Datos · Cifras 2024') : ''}</div></div>
    <button type="button" class="secbar-pdf" data-pdf="${s.pdf}" data-pag="1">${ICO.pdf} PDF</button>
  </nav>`;
}
function cabVista(et, tit, ico, idea) {
  return `<header class="vista-cab"><span class="ic">${ico}</span><div><span class="et">${esc(et)}</span><h1>${esc(tit)}</h1>${idea ? `<p>${esc(idea)}</p>` : ''}</div></header>`;
}

/* partes del documento: cada punto de la infografía es una parte, en el orden del documento */
const colorBloque = bid => bid === 'contexto' ? C_CONTEXTO : (BLOQUES.find(b => b.id === bid) || {}).c || C_VISION;
const tituloBloque = bid => (BLOQUES.find(b => b.id === bid) || {}).t || '';
const partesDe = (s, bid) => ((s.corto.bloques[bid] || {}).partes) || [];
const parteDe = (s, bid, id) => partesDe(s, bid).find(p => p.id === id);
const mandatosDe = (s, p) => esqDe(s, 'mandatos').grupos[p.grupo];
const sinEsp = t => String(t || '').replace(/\s+/g, '').toLowerCase();
function itemsParte(s, bid, p) {
  const b = bloqueDe(s, bid);
  if (bid !== 'mandatos') return b.items.slice(p.rango[0], p.rango[1] + 1);
  // cada mandato del esquema se busca por su norma: primero igual, luego contenida; si hay varias, la de su página
  const k = t => String(t || '').toLowerCase().replace(/[\s;.,:]+/g, '');
  const its = b.items.filter(it => it.t === 'mandato' && it.norma), sel = new Set();
  mandatosDe(s, p).mandatos.forEach(m => {
    const km = k(m.norma);
    let c = its.filter(it => k(it.norma) === km);
    if (!c.length) c = its.filter(it => km.includes(k(it.norma)) || k(it.norma).includes(km));
    if (c.length > 1) { const cp = c.filter(it => it.page === m.pag); if (cp.length) c = cp; }
    c.forEach(it => sel.add(it));
  });
  return b.items.filter(it => sel.has(it));
}
function pagsParte(s, bid, p) { const ps = itemsParte(s, bid, p).map(it => it.page); return ps.length ? [Math.min(...ps), Math.max(...ps)] : [0, 0]; }
const txtPags = ([a, b]) => a === b ? 'pág. ' + a : 'págs. ' + a + '–' + b;
const destHTML = z => `<span class="a-d"><b>${esc(z.n)}</b><small>${esc(z.l)}</small></span>`;
const btnIntegro = (s, bid, p) => `<button type="button" class="btn btn-suave" data-integro="${bid}/${p.id}">${ICO.libro} Leer el texto íntegro de esta parte (${txtPags(pagsParte(s, bid, p))})</button>`;

function explicacionParte(s, bid, p) {
  if (bid === 'mandatos') return `<h3>Qué obliga a hacer <span class="sint">síntesis</span></h3><ul class="f-lista">${mandatosDe(s, p).mandatos.map(m => `<li>${esc(m.resumen)} <span class="norma">${esc(m.norma)}</span> ${chipPag(s.pdf, m.pag)}</li>`).join('')}</ul>`;
  const q = esqDe(s, bid), sec = s.esquema.sector;
  const arr = [...(p.pq || []).map(i => sec.por_que_importa[i]), ...(p.ideas || []).map(i => q.ideas[i]), ...(p.extra || [])].sort((a, b) => a.pag - b.pag);
  return arr.length ? `<h3>Lo que explica el documento <span class="sint">síntesis</span></h3><ul class="f-lista">${arr.map(x => `<li>${esc(x.texto)} ${chipPag(s.pdf, x.pag)}</li>`).join('')}</ul>` : '';
}
function cifrasParte(s, bid, p) {
  if (bid === 'mandatos') return '';
  const q = esqDe(s, bid);
  const out = (p.datos || []).map(i => q.datos[i]).map(d => [d.valor, d.etiqueta + (d.comparacion ? ' · ' + d.comparacion : ''), d.pag]);
  (p.filas || []).filter(f => f.d == null).forEach(f => out.push([f.m, `${f.l}: ${f.m} en las mujeres y ${f.h} en los hombres`, f.pag]));
  ['dest', 'pct'].forEach(k => { const z = p[k]; if (z && z.d == null) out.push([z.n, z.l, z.pag]); });
  return out.length ? `<h3>Cifras</h3>${out.map(([v, l, pg]) => `<div class="f-dato"><b>${esc(v)}</b><span>${esc(l)} ${chipPag(s.pdf, pg)}</span></div>`).join('')}` : '';
}
const preguntasHTML = (s, arr) => `<div class="preguntas">${arr.map(x => `<div class="pregunta"><span class="q">?</span><p class="tx">${esc(x.texto)} ${chipPag(s.pdf, x.pag)}</p></div>`).join('')}</div>`;
function preguntasParte(s, bid, p) {
  const q = esqDe(s, bid) || {}, arr = (p.preguntas || []).map(i => q.preguntas[i]);
  return arr.length ? `<details class="f-preg"><summary>Preguntas para orientar la EPIG (${arr.length})</summary>${preguntasHTML(s, arr)}</details>` : '';
}

/* ventana flotante junto al punto pulsado; se cierra solo con su botón (o con Esc) */
let FLOT = null;
function abrirFlot(html, ancla, c) {
  cerrarFlot();
  const f = document.createElement('div');
  f.className = 'flot';
  f.innerHTML = `<div class="flot-fondo"></div><article class="flot-p" role="dialog" aria-modal="true" aria-labelledby="flot-t" style="--c:${c}"><button type="button" class="flot-x" data-cerrar-flot aria-label="Cerrar">×</button>${html}</article>`;
  document.body.appendChild(f);
  document.body.classList.add('con-flot');
  colocarFlot(f.querySelector('.flot-p'), ancla);
  f.querySelector('.flot-x').focus({ preventScroll: true });
  FLOT = { ancla };
}
function colocarFlot(pn, ancla) {
  const vw = document.documentElement.clientWidth, vh = innerHeight, m = 16;
  if (vw < 700 || !ancla) { pn.classList.add('abajo'); return; }
  const r = ancla.getBoundingClientRect(), w = pn.offsetWidth, h = pn.offsetHeight;
  let x = r.right + 14, y = r.top + r.height / 2 - h / 2;
  if (x + w > vw - m) x = r.left - 14 - w;
  if (x < m) {
    x = Math.min(Math.max(m, r.left + r.width / 2 - w / 2), vw - w - m);
    if (r.bottom + 10 + h <= vh - m) y = r.bottom + 10;
    else if (r.top - 10 - h >= m) y = r.top - 10 - h;
    else x = vw - r.right > r.left ? vw - w - m : m;
  }
  pn.style.left = x + 'px';
  pn.style.top = Math.min(Math.max(m, y), vh - h - m) + 'px';
}
function cerrarFlot() {
  const f = document.querySelector('.flot');
  if (!f) return false;
  f.remove();
  document.body.classList.remove('con-flot');
  if (FLOT && FLOT.ancla && FLOT.ancla.isConnected && FLOT.ancla.focus) FLOT.ancla.focus({ preventScroll: true });
  FLOT = null;
  return true;
}
function abrirParte(s, bid, id, ancla) {
  const p = parteDe(s, bid, id);
  if (!p) return;
  const g = typeof p.grupo === 'string' && p.grupo !== 'raiz' ? ' · ' + p.grupo : '';
  abrirFlot(`<span class="et">${esc(tituloBloque(bid) + g)}</span><h2 id="flot-t">${esc(p.tit)}</h2>
    <p class="f-breve">${esc(p.resumen)}</p>
    ${explicacionParte(s, bid, p)}${cifrasParte(s, bid, p)}${preguntasParte(s, bid, p)}
    <div class="flot-acc">${btnIntegro(s, bid, p)}</div>`, ancla, colorBloque(bid));
}
function enlaceDesarrollo(s, va, integro) {
  const [bid, id] = va.split('/');
  const p = id && parteDe(s, bid, id);
  const [ib, ii] = (integro || va).split('/');
  const pi = ii && parteDe(s, ib, ii);
  return `<div class="flot-acc"><button type="button" class="btn btn-linea" onclick="cerrarFlot();go('${rutaS(s, bid)}${id ? '?p=' + id : ''}')">Ver dónde lo desarrolla: ${esc(tituloBloque(bid))}${p ? ' › ' + esc(p.tit) : ''}</button>${pi ? btnIntegro(s, ib, pi) : ''}</div>`;
}
function abrirVision(s, clave, ancla) {
  const c = s.corto, sec = s.esquema.sector;
  if (clave.startsWith('pq')) {
    const z = c.por_que[+clave.slice(2)], x = sec.por_que_importa[z.i];
    return abrirFlot(`<span class="et">Por qué importa el género en este sector</span><h2 id="flot-t">${esc(z.titulo)}</h2><p class="f-breve">${esc(z.breve)}</p>
      <h3>Lo que explica el documento <span class="sint">síntesis</span></h3><ul class="f-lista"><li>${esc(x.texto)} ${chipPag(s.pdf, x.pag)}</li></ul>
      ${enlaceDesarrollo(s, z.va, z.integro)}`, ancla, C_VISION);
  }
  const bid = clave.slice(4), arr = c.claves.filter(z => z.amb === bid);
  abrirFlot(`<span class="et">Ideas principales del documento</span><h2 id="flot-t">${esc(tituloBloque(bid))}</h2>
    ${arr.map(z => { const x = z.i == null ? z : sec.claves[z.i]; return `<div class="f-clave"><b>${esc(z.tit)}</b><p>${esc(x.texto)} ${chipPag(s.pdf, x.pag)}</p>${enlaceDesarrollo(s, z.va, z.integro)}</div>`; }).join('')}`, ancla, colorBloque(bid));
}

/* panel lateral con el texto íntegro de una parte */
function abrirIntegro(s, bid, p) {
  let c = document.getElementById('integro');
  if (!c) {
    c = document.createElement('div');
    c.id = 'integro'; c.className = 'cajon';
    c.innerHTML = `<div class="cajon-fondo" data-cerrar></div><aside class="cajon-p" role="dialog" aria-modal="true" aria-label="Texto íntegro"><button type="button" class="cajon-x" data-cerrar aria-label="Cerrar">×</button><div class="integro-c"></div></aside>`;
    document.body.appendChild(c);
  }
  const pg = pagsParte(s, bid, p);
  const lit = bid === 'mandatos'
    ? itemsParte(s, bid, p).map(it => `<div class="mandato-lit"><div class="tx">${it.html}</div>${it.norma ? `<span class="norma">${esc(it.norma)}</span>` : ''} ${chipPag(s.pdf, it.page)}</div>`).join('')
    : textoCompleto(s, bid, p.rango, 'int-' + bid);
  c.querySelector('.integro-c').innerHTML = `<span class="et">Texto íntegro del documento · ${esc(tituloBloque(bid))}</span><h2>${esc(p.tit)}</h2>
    <p class="tc-aviso">Así lo dice el documento de Emakunde, ${txtPags(pg)}. ${chipPag(s.pdf, pg[0], 'Ver en el PDF')}</p>
    <div class="texto-completo">${lit}</div>
    <p class="integro-pie"><button type="button" class="btn btn-linea" data-cerrar>← Volver al resumen</button></p>`;
  c.style.setProperty('--c', colorBloque(bid));
  c.hidden = false;
  c.querySelector('.cajon-p').scrollTop = 0;
  c.querySelector('.cajon-x').focus();
}
function cerrarIntegro() { const c = document.getElementById('integro'); if (c && !c.hidden) { c.hidden = true; return true; } return false; }

/* pie de cada apartado: preguntas y texto completo del apartado entero */
function pieAmbito(s, bid) {
  const q = esqDe(s, bid) || {}, bl = bloqueDe(s, bid), pr = q.preguntas || [];
  return `<div class="pie-amb">
    ${pr.length ? `<details class="acc-amb"><summary>Todas las preguntas para orientar la EPIG en este apartado (${pr.length})</summary>${preguntasHTML(s, pr)}</details>` : ''}
    <details class="acc-amb tc-amb" id="tc-${bid}"><summary>Texto completo de este apartado <small>${rangoPag(bl)}, tal como aparece en el documento</small></summary><div class="texto-completo">${textoCompleto(s, bid)}</div></details>
    ${bl.p0 ? `<div class="acciones-dim"><button type="button" class="btn btn-linea" data-pdf="${s.pdf}" data-pag="${bl.p0}">${ICO.pdf} Ver en el PDF original (${rangoPag(bl)})</button></div>` : ''}
  </div>`;
}

/* portada del sector: el esquema completo */
function vistaPortada(s) {
  const c = s.corto;
  const ramas = [
    { id: 'vision', n: 1, t: 'Visión general', r: 'Por qué importa el género y las ideas principales del documento', y: 110, c: C_VISION },
    { id: 'contexto', n: 2, t: 'Contextualización', r: 'De qué parte el documento', y: 290, c: C_CONTEXTO },
    { id: 'presencia', n: 3, t: 'Desarrollo por ámbitos de análisis', r: 'Los cinco aspectos en los que se analiza la desigualdad', y: 490, c: 'var(--magenta)' },
  ];
  const ys = [64, 190, 316, 442, 568];
  const lin = (x0, y0, x1, y1, col) => `<path d="M${x0} ${y0} C${x0 + (x1 - x0) * .55} ${y0},${x1 - (x1 - x0) * .55} ${y1},${x1} ${y1}" stroke="${col}"/><circle cx="${x1}" cy="${y1}" r="5" fill="${col}"/>`;
  const pct = (v, t) => (v / t * 100).toFixed(2) + '%';
  return `<section class="portada-s">
      <span class="pill">Material sectorial de Emakunde${s.anio ? ' · ' + esc(s.anio) : ''}</span>
      <p class="frase">${esc(c.frase)}</p>
    </section>
    <p class="pista">Este esquema resume el documento. Pulsa cada parte para ir concretando.</p>
    <div class="mm">
      <svg viewBox="0 0 1136 640" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke-width="3" stroke-linecap="round">
        ${ramas.map(r => lin(200, 320, 284, r.y, r.c)).join('')}
        ${DIMS.map((b, i) => lin(517, 490, 632, ys[i], b.c)).join('')}
      </svg>
      <div class="mm-raiz"><span aria-hidden="true">${s.icono}</span><b>${esc(s.nombre)}</b></div>
      ${ramas.map(r => `<button type="button" class="mm-r" style="top:${pct(r.y, 640)};--c:${r.c}" onclick="go('${rutaS(s, r.id)}')"><span class="n">${r.n}</span><span class="tx"><b>${r.t}</b><small>${r.r}</small></span></button>`).join('')}
      <div class="mm-hojas">${DIMS.map((b, i) => { const g = c.bloques[b.id].gancho; return `<button type="button" class="mm-h" style="top:${pct(ys[i], 640)};--c:${b.c}" onclick="go('${rutaS(s, b.id)}')"><span class="ic">${ICO[b.id]}</span><span class="tx"><b>${b.t}</b><small>${esc(c.bloques[b.id].tile)}</small></span><span class="gancho"><b class="${/\d/.test(g.n) && g.n.length <= 9 ? '' : 'pal'}">${esc(g.n)}</b><small>${esc(g.l)}</small></span></button>`; }).join('')}</div>
    </div>
    <p class="tc-aviso">El esquema es una síntesis redactada por Red Kuorum a partir del documento de Emakunde. Cada punto remite a su página y lleva al texto íntegro.</p>`;
}

/* visión general: rueda de por qué importa y los cinco ámbitos */
function vistaVision(s) {
  const c = s.corto;
  const n = c.por_que.length, mitad = Math.ceil(n / 2);
  const pos = c.por_que.map((x, i) => {
    const izq = i < mitad, fila = izq ? i : i - mitad, tot = izq ? mitad : n - mitad;
    return { x, i, izq, y: 260 + (fila - (tot - 1) / 2) * 178 };
  });
  const rayo = p => { const x1 = p.izq ? 362 : 774, x0 = p.izq ? 470 : 666; return `<path d="M${x0} 260 C${(x0 + x1) / 2} 260,${(x0 + x1) / 2} ${p.y},${x1} ${p.y}"/>`; };
  return `<section id="bl-vision" class="vista" style="--c:${C_VISION}">
    ${cabVista('Apartado 1', 'Visión general', ICO_P.diana, c.frase)}
    <h2 class="vista-h">Por qué importa el género en este sector</h2>
    <p class="pista">Ordenado como aparece en el documento. Pulsa cada idea para ver qué dice y dónde lo desarrolla.</p>
    <div class="rueda">
      <svg viewBox="0 0 1136 520" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="#c9a8dc" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round">${pos.map(rayo).join('')}</svg>
      <div class="rueda-c"><span aria-hidden="true">${s.icono}</span><b>El género en ${esc(s.nombre.toLowerCase())}</b></div>
      ${pos.map(p => `<button type="button" class="rueda-n ${p.izq ? 'izq' : 'der'}" style="top:${(p.y / 520 * 100).toFixed(2)}%" data-vision="pq${p.i}"><span class="ic">${ICO_P[p.x.ico]}</span><span class="tx"><b>${esc(p.x.titulo)}</b><small>${esc(p.x.breve)}</small></span></button>`).join('')}
    </div>
    <h2 class="vista-h">Ideas principales del documento, por ámbito</h2>
    <p class="pista">Pulsa un ámbito para ver sus ideas principales y dónde las desarrolla el documento.</p>
    <div class="metro">${DIMS.map(b => { const nc = c.claves.filter(z => z.amb === b.id).length; return `<button type="button" style="--c:${b.c}" data-vision="amb-${b.id}"><span class="ic">${ICO[b.id]}</span><b>${b.t}</b><small>${nc} ${nc === 1 ? 'idea principal' : 'ideas principales'}</small></button>`; }).join('')}</div>
    <p class="tc-aviso">El documento no tiene un apartado de conclusiones. Estas ideas principales son una síntesis de Red Kuorum, ordenada como el documento y con la página de cada una.</p>
  </section>`;
}

/* contextualización: recorrido */
function vistaContexto(s) {
  const c = s.corto.bloques.contexto, ps = c.partes, n = ps.length, porFila = Math.ceil(n / 2);
  const paso = 800 / (porFila - 1 || 1);
  const pos = ps.map((x, i) => i < porFila ? { x: 150 + i * paso, y: 70 } : { x: 950 - (i - porFila) * paso, y: 250 });
  return `<section id="bl-contexto" class="vista" style="--c:${C_CONTEXTO}">
    ${cabVista('Apartado 2', 'Contextualización', ICO.contexto, c.sub)}
    <div class="idea-gran">${esc(c.idea)}</div>
    <p class="pista">${PISTA} Los números siguen el orden del documento.</p>
    <div class="camino">
      <svg viewBox="0 0 1136 340" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="#d9c1e6" stroke-width="14" stroke-linecap="round"><path d="M150 70 H950 C1090 70,1090 250,950 250 H150"/></svg>
      ${ps.map((p, i) => `<button type="button" style="left:${(pos[i].x / 1136 * 100).toFixed(2)}%;top:${(pos[i].y / 340 * 100).toFixed(2)}%" data-parte="contexto/${p.id}"><span class="n">${i + 1}</span><b>${esc(p.tit)}</b></button>`).join('')}
    </div>
    ${pieAmbito(s, 'contexto')}
  </section>`;
}

/* formas de infografía de cada ámbito */
const maxTema = (t, f) => Math.max(...t.filas.filter(x => (x.u || '%') === (f.u || '%')).flatMap(x => [x.mv, x.hv]));
const enOrden = arr => [...new Set(arr)];
const FORMAS = {
  mariposa(s, bid, cb) {
    const fila = (f, t) => {
      const m = maxTema(t, f), w = v => (v / m * 100).toFixed(1) + '%';
      return `<span class="m-f" title="${esc(f.l)}: ${esc(f.m)} mujeres, ${esc(f.h)} hombres"><span class="m-v">${esc(f.m)}</span><span class="m-p izq"><i class="b m" style="width:${w(f.mv)}"></i></span><span class="m-l">${esc(f.l)}</span><span class="m-p"><i class="b h" style="width:${w(f.hv)}"></i></span><span class="m-v der">${esc(f.h)}</span></span>`;
    };
    return `<div class="mari"><div class="mari-ley"><span><i class="m"></i>Mujeres</span><span>Hombres<i class="h"></i></span></div>
      ${enOrden(cb.partes.map(p => p.grupo)).map(g => `<div class="m-grupo"><h3 class="m-gt">${esc(g)}</h3>${cb.partes.filter(p => p.grupo === g).map(p => `<button type="button" class="m-tema" data-parte="${bid}/${p.id}"><span class="m-tit"><span class="ic">${ICO_P[p.ico]}</span>${esc(p.tit)}</span>${(p.filas || []).map(f => fila(f, p)).join('')}${p.dest ? destHTML(p.dest) : ''}${!(p.filas || []).length && !p.dest ? `<span class="a-r">${esc(recortar(p.resumen, 120))}</span>` : ''}</button>`).join('')}</div>`).join('')}</div>`;
  },
  arbol(s, bid, cb) {
    const fila = (f, t) => {
      const m = maxTema(t, f), a = Math.min(f.mv, f.hv) / m * 100, b = Math.max(f.mv, f.hv) / m * 100;
      return `<span class="d-f" title="${esc(f.l)}: ${esc(f.m)} mujeres, ${esc(f.h)} hombres"><span class="d-l">${esc(f.l)}</span><span class="d-t"><i class="d-lin" style="left:${a.toFixed(1)}%;width:${(b - a).toFixed(1)}%"></i><i class="d-p m" style="left:${(f.mv / m * 100).toFixed(1)}%"></i><i class="d-p h" style="left:${(f.hv / m * 100).toFixed(1)}%"></i></span><span class="d-v"><span><i class="m"></i>${esc(f.m)}</span><span><i class="h"></i>${esc(f.h)}</span></span></span>`;
    };
    const raiz = cb.partes.find(p => p.grupo === 'raiz'), ramas = [];
    cb.partes.filter(p => p !== raiz).forEach(p => {
      const [r, sub] = p.grupo.split(' · ');
      let R = ramas.find(x => x.t === r); if (!R) ramas.push(R = { t: r, subs: [] });
      let S = R.subs.find(x => x.t === (sub || '')); if (!S) R.subs.push(S = { t: sub || '', partes: [] });
      S.partes.push(p);
    });
    const nc = ramas.reduce((a, R) => a + R.subs.length, 0);
    let ac = 0;
    const cx = ramas.map(R => { const c = (ac + R.subs.length / 2) / nc * 1136; ac += R.subs.length; return c; });
    const nodo = p => `<button type="button" class="a-n" data-parte="${bid}/${p.id}"><span class="a-t"><span class="ic">${ICO_P[p.ico]}</span>${esc(p.tit)}</span>${(p.filas || []).map(f => fila(f, p)).join('')}${p.dest ? destHTML(p.dest) : ''}${!(p.filas || []).length && !p.dest ? `<span class="a-r">${esc(recortar(p.resumen, 120))}</span>` : ''}</button>`;
    return `<div class="arbol" style="--nc:${nc}">
      <button type="button" class="arbol-raiz" data-parte="${bid}/${raiz.id}">${esc(raiz.tit)}</button>
      <svg viewBox="0 0 1136 70" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="var(--c)" stroke-width="3" stroke-linecap="round">${cx.map(x => `<path d="M568 0 C568 45,${x.toFixed(0)} 25,${x.toFixed(0)} 70"/>`).join('')}</svg>
      <div class="arbol-ramas">${ramas.map(R => `<div class="arbol-rama" style="grid-column:span ${R.subs.length}">${esc(R.t)}</div>`).join('')}</div>
      <div class="info-ley"><span class="ley"><i class="m"></i>Mujeres</span><span class="ley"><i class="h"></i>Hombres</span></div>
      <div class="arbol-cols">${ramas.flatMap(R => R.subs).map(S => `<div>${S.t ? `<div class="arbol-sub">${esc(S.t)}</div>` : ''}${S.partes.map(nodo).join('')}</div>`).join('')}</div></div>`;
  },
  escalera(s, bid, cb) {
    const alto = z => z.n.replace(',', '.').replace(/[^\d.]/g, '');
    // la barra mide el porcentaje de mujeres; la cifra va encima y el nombre debajo, fuera de la barra
    const pie = p => `<span class="e-pel"><span class="ic">${ICO_P[p.ico]}</span><b>${esc(p.tit)}</b></span>`;
    const col = (p, i) => p.pct
      ? `<button type="button" class="e-col" style="--alto:${alto(p.pct)};--t:${(0.3 + (i % 6) * 0.1).toFixed(2)}" title="${esc(p.pct.n + ' ' + p.pct.l)}" data-parte="${bid}/${p.id}"><span class="e-zona"><span class="e-cima"><b>${esc(p.pct.n)}</b></span><span class="e-barra"></span></span>${pie(p)}</button>`
      : `<button type="button" class="e-col e-cargos" data-parte="${bid}/${p.id}"><span class="e-zona"><span class="e-caja">${(p.cargos || []).map(c => `<span class="e-cg"><small>${esc(c.l)}</small><span>${'<i class="m"></i>'.repeat(c.m)}${'<i class="h"></i>'.repeat(c.h)}</span></span>`).join('')}</span></span>${pie(p)}</button>`;
    let i = 0;
    return `<p class="escala-nota">La altura de cada barra es el porcentaje de mujeres, y la línea marca el 50 %. Donde el documento da personas concretas, cada punto es una persona. Las columnas siguen el orden del documento.</p>
      <div class="escalera">${enOrden(cb.partes.map(p => p.grupo)).map(g => {
        const ps = cb.partes.filter(p => p.grupo === g && !p.bisagra), bis = cb.partes.find(p => p.grupo === g && p.bisagra);
        return `<div class="e-bloque" style="flex:${Math.max(ps.length, 1)}"><div class="e-cols">${ps.map(p => col(p, i++)).join('')}</div>
          <div class="e-lab">${bis ? `<button type="button" class="e-bis" data-parte="${bid}/${bis.id}"><b>${esc(g)}</b><small>${esc(bis.tit)}</small></button>` : `<b>${esc(g)}</b>`}</div></div>`;
      }).join('')}</div>
      ${cb.partes.some(p => p.cargos) ? `<div class="info-ley e-ley"><span class="ley"><i class="m"></i>Mujer</span><span class="ley"><i class="h"></i>Hombre</span>${cb.ley ? `<span>${esc(cb.ley)}</span>` : ''}</div>` : ''}`;
  },
  racimo(s, bid, cb) {
    let n = 0;
    return `<p class="escala-nota">Los números siguen el orden del documento.</p><div class="racimo">${enOrden(cb.partes.map(p => p.grupo)).map((g, gi) => {
      const ps = cb.partes.filter(p => p.grupo === g), eje = ps.find(p => p.eje), sat = ps.filter(p => p !== eje);
      return `<div class="r-col r${gi}"><button type="button" class="r-eje" data-parte="${bid}/${eje.id}"><span class="r-g">${esc(g)}</span><span class="ic">${ICO_P[eje.ico]}</span><b><span class="n">${++n}</span>${esc(eje.tit)}</b></button>
        <div class="r-sat">${sat.map(p => `<button type="button" data-parte="${bid}/${p.id}"><span class="n">${++n}</span><span class="ic">${ICO_P[p.ico]}</span><b>${esc(p.tit)}</b></button>`).join('')}</div></div>`;
    }).join('')}</div>`;
  },
  donut(s, bid, cb) {
    const cols = ['#6f0b94', '#a80f71', '#d23a46', '#e8701a', '#9a3fb5', '#4e0a6b'];
    const gr = esqDe(s, bid).grupos, ps = cb.partes;
    const tot = ps.reduce((a, p) => a + gr[p.grupo].mandatos.length, 0), r = 112, C = 2 * Math.PI * r, hueco = 3;
    let ac = 0;
    const seg = ps.map((p, i) => { const k = gr[p.grupo].mandatos.length, l = k / tot * C, o = `<circle class="d-seg" cx="150" cy="150" r="${r}" stroke="${cols[i % cols.length]}" stroke-dasharray="${(l - hueco).toFixed(2)} ${(C - l + hueco).toFixed(2)}" stroke-dashoffset="${(-ac).toFixed(2)}" transform="rotate(-90 150 150)" tabindex="0" role="button" aria-label="${esc(p.tit)}: ${k}" data-parte="${bid}/${p.id}"><title>${esc(p.tit)}: ${k}</title></circle>`; ac += l; return o; }).join('');
    return `<div class="dona"><svg viewBox="0 0 300 300" fill="none" stroke-width="46">${seg}<text x="150" y="150" text-anchor="middle" class="d-n">${tot}</text><text x="150" y="176" text-anchor="middle" class="d-s">mandatos</text></svg>
      <div class="dona-ley">${ps.map((p, i) => `<button type="button" data-parte="${bid}/${p.id}"><span class="cuenta" style="background:${cols[i % cols.length]}">${gr[p.grupo].mandatos.length}</span>${esc(p.tit)}</button>`).join('')}</div></div>
      <p class="escala-nota">El documento presenta los mandatos ordenados por norma; aquí se agrupan por tema. El texto completo, abajo, sigue el orden del documento.</p>`;
  },
};
function vistaAmbito(s, id) {
  const i = DIMS.findIndex(b => b.id === id), b = DIMS[i], cb = s.corto.bloques[id];
  const ant = DIMS[i - 1], sig = DIMS[i + 1];
  return `<section id="bl-${id}" class="vista" style="--c:${b.c}">
    ${cabVista(`Ámbito de análisis ${i + 1} de ${DIMS.length}`, b.t, ICO[id], cb.idea)}
    <p class="pista">${PISTA}</p>
    ${FORMAS[cb.forma](s, id, cb)}
    ${pieAmbito(s, id)}
    <nav class="sigue" aria-label="Otros ámbitos">${ant ? irVista(s, ant.id, '← ' + ant.t) : '<span></span>'}${sig ? irVista(s, sig.id, sig.t + ' →') : ''}</nav>
  </section>`;
}
function renderSectorMapa(s, sub, params) {
  SACT = s;
  cerrarFlot(); cerrarIntegro();
  const v = sub || params.get('b') || '', q = params.get('q'), pid = params.get('p');
  const cuerpo = !v ? vistaPortada(s) : v === 'vision' ? vistaVision(s) : v === 'contexto' ? vistaContexto(s)
    : v === 'refdoc' ? renderRefdoc(s, true) : v === 'datos' ? renderPanelCifras(s) : DIMS.some(b => b.id === v) ? vistaAmbito(s, v) : vistaPortada(s);
  app.innerHTML = barraSector(s, v) + cuerpo;
  window.scrollTo(0, 0);
  if (v && pid) abrirEn(app.querySelector(`[data-parte="${v}/${pid}"]`), el => abrirParte(s, v, pid, el));
  else if (v && q) (v === 'refdoc' || v === 'datos' ? resaltar(s, v, q) : resaltarMapa(s, v, q));
}
function abrirEn(el, fn) { if (!el) return; el.scrollIntoView({ block: 'center' }); setTimeout(() => fn(el), 80); }
function resaltarMapa(s, v, q) {
  const ws = norm(q).split(/\s+/).filter(w => w.length > 1), ok = t => ws.every(w => norm(t).includes(w));
  const c = s.corto, sec = s.esquema.sector;
  if (v === 'vision') {
    const k = c.por_que.findIndex(z => ok(z.titulo + ' ' + z.breve + ' ' + sec.por_que_importa[z.i].texto));
    if (k >= 0) return abrirEn(app.querySelector(`[data-vision="pq${k}"]`), el => abrirVision(s, 'pq' + k, el));
    const z = c.claves.find(z => ok(z.tit + ' ' + (z.i == null ? z.texto : sec.claves[z.i].texto)));
    if (z) abrirEn(app.querySelector(`[data-vision="amb-${z.amb}"]`), el => abrirVision(s, 'amb-' + z.amb, el));
    return;
  }
  const q2 = esqDe(s, v) || {};
  const textoP = p => [p.tit, p.resumen, ...(p.extra || []).map(x => x.texto), ...(p.ideas || []).map(i => q2.ideas[i].texto),
    ...(p.pq || []).map(i => sec.por_que_importa[i].texto), ...(p.datos || []).map(i => { const d = q2.datos[i]; return d.valor + ' ' + d.etiqueta + ' ' + (d.comparacion || ''); }),
    ...(p.preguntas || []).map(i => q2.preguntas[i].texto), ...(v === 'mandatos' ? mandatosDe(s, p).mandatos.map(m => m.resumen + ' ' + m.norma) : [])].join(' ');
  const p = partesDe(s, v).find(p => ok(textoP(p)));
  if (p) return abrirEn(app.querySelector(`[data-parte="${v}/${p.id}"]`), el => abrirParte(s, v, p.id, el));
  const caja = document.getElementById('tc-' + v);
  if (!caja) return;
  caja.open = true;
  const el = [...caja.querySelectorAll('p,li,h3,blockquote,figure,.mandato-lit')].find(x => ok(x.textContent)) || caja;
  el.classList.add('coincidencia');
  setTimeout(() => el.scrollIntoView({ block: 'center' }), 60);
}

function toggleTexto(btn, sid, bid) {
  const caja = document.getElementById('tc-' + bid);
  const abrir = caja.hidden;
  if (abrir && !caja.dataset.listo) { caja.innerHTML = textoCompleto(SECTORES[sid], bid); caja.dataset.listo = '1'; }
  caja.hidden = !abrir;
  btn.setAttribute('aria-expanded', String(abrir));
  btn.innerHTML = `${ICO.libro} ${abrir ? 'Ocultar el texto completo' : 'Leer el texto completo'}`;
  if (abrir) caja.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function textoCompleto(s, bid, rango, pref) {
  const b = bloqueDe(s, bid), id = pref || 'tc-' + bid;
  const sel = b.items.map((it, k) => ({ it, k })).filter(x => !rango || (x.k >= rango[0] && x.k <= rango[1]));
  const pags = new Set(sel.map(x => x.it.page));
  let out = rango ? '' : `<p class="tc-aviso">Texto íntegro del documento de Emakunde. Las tablas y los gráficos se reproducen como imagen del original; pulsa una imagen para ampliarla.</p>`;
  const heads = rango ? [] : sel.filter(x => x.it.t === 'h').map(x => ({ k: x.k, t: x.it.text }));
  if (heads.length > 2) out += `<div class="tc-indice">${heads.map(h => `<button type="button" onclick="document.getElementById('${id}-h${h.k}').scrollIntoView({behavior:'smooth'})">${esc(recortar(h.t, 60))}</button>`).join('')}</div>`;
  let pag = null, enLista = false;
  const cierraLista = () => { if (enLista) { out += '</ul>'; enLista = false; } };
  sel.forEach(({ it, k }) => {
    if (it.page !== pag && it.t !== 'h') {
      if (pag !== null) { cierraLista(); out += `<div class="salto-pag"><button type="button" data-pdf="${s.pdf}" data-pag="${it.page}">página ${it.page} del PDF</button></div>`; }
      pag = it.page;
    }
    if (it.t === 'li') { if (!enLista) { out += '<ul class="tc-lista">'; enLista = true; } out += `<li>${it.html}</li>`; return; }
    cierraLista();
    if (it.t === 'h') out += `<h3 id="${id}-h${k}">${esc(it.text)}</h3>`;
    else if (it.t === 'p') out += `<p>${it.html}</p>`;
    else if (it.t === 'quote') out += `<blockquote>${it.html}</blockquote>`;
    else if (it.t === 'mandato') out += `<div class="mandato-lit"><div class="tx">${it.html}</div>${it.norma ? `<span class="norma">${esc(it.norma)}</span>` : ''}</div>`;
    else if (it.t === 'fig') {
      const tit = it.cap || 'Tabla o gráfico del documento';
      const tabla = it.grid ? `<details class="tabla-datos"><summary class="btn btn-linea" style="font-size:12px;padding:4px 10px">Ver los datos como texto</summary><table>${it.grid.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></details>` : '';
      out += `<figure class="fig"><img loading="lazy" src="${esc(it.img)}" width="${Math.round(it.w * 0.8)}" alt="${esc(tit)}" data-zoom="1" data-pdfsrc="${s.pdf}" data-pag="${it.page}">
        <figcaption><span></span>${chipPag(s.pdf, it.page, 'Ver en el PDF (pág. ' + it.page + ')')}</figcaption>${tabla}</figure>`;
    }
  });
  cierraLista();
  const notas = b.notas.filter(n => !rango || pags.has(n.page));
  if (notas.length) out += `<div class="notas"><b>Notas del documento</b>${notas.map(n => `<p><span class="nn">${esc(n.n)}</span>${esc(n.text)} ${chipPag(s.pdf, n.page)}</p>`).join('')}</div>`;
  return out;
}

/* ---------- referencias legales y documentales ---------- */
function renderRefdoc(s, cerrado) {
  const parte = (id, titulo, abierto) => {
    const b = bloqueDe(s, id);
    if (!b.items.length) return '';
    let html = '', lista = [];
    const vuelca = () => { if (lista.length) { html += `<ul class="lista-leg">${lista.map(x => `<li>${x}</li>`).join('')}</ul>`; lista = []; } };
    b.items.forEach(it => {
      if (it.t === 'h') { vuelca(); html += `<div class="leg-sub">${esc(it.text)}</div>`; }
      else if (it.t === 'fig') { vuelca(); html += `<figure class="fig"><img loading="lazy" src="${esc(it.img)}" width="${Math.round(it.w * 0.8)}" alt="${esc(it.cap || titulo)}" data-zoom="1" data-pdfsrc="${s.pdf}" data-pag="${it.page}"><figcaption><span></span>${chipPag(s.pdf, it.page, 'Ver en el PDF (pág. ' + it.page + ')')}</figcaption></figure>`; }
      else lista.push(it.html || esc(it.text));
    });
    vuelca();
    if (b.notas.length) html += `<div class="notas">${b.notas.map(n => `<p><span class="nn">${esc(n.n)}</span>${esc(n.text)}</p>`).join('')}</div>`;
    return `<details class="acc"${abierto ? ' open' : ''}><summary>${titulo}<span class="meta">${rangoPag(b)}</span></summary><div class="acc-c">${html}<p>${chipPag(s.pdf, b.p0, 'Ver en el PDF original')}</p></div></details>`;
  };
  return `<section class="dim" id="bl-refdoc" style="--c:var(--c-refdoc)">
    <div class="dim-cab"><span class="ic">${ICO.refdoc}</span><div><div class="et">Para consultar</div><h2>Referencias legales y documentales</h2></div></div>
    <div class="dim-cuerpo">${parte('legislacion', 'Legislación', !cerrado)}${parte('fuentes', 'Fuentes de datos')}${parte('referencias', 'Documentos de referencia')}
    <p class="tc-aviso">Las referencias se reproducen tal como aparecen en el material de origen (${esc(s.anio || 'sin fecha')}). Antes de citarlas en una EPIG conviene comprobar su vigencia en el <button type="button" class="chip-pag" onclick="go('juridico')">marco jurídico</button>.</p></div>
  </section>`;
}

/* ---------- Cifras 2024 ---------- */
const PDF_CIFRAS = 'pdf/cifras_2024.pdf';
function renderPanelCifras(s) {
  const ams = (s.cifras || []).map(a => CIFRAS[a]).filter(Boolean);
  if (!ams.length) return '';
  return `<section class="dim" id="bl-datos" style="--c:var(--c-datos)">
    <div class="dim-cab"><span class="ic">${ICO.datos}</span><div><div class="et">Para el diagnóstico</div><h2>Datos · Cifras 2024</h2></div></div>
    <div class="dim-cuerpo"><p class="en-breve">Ámbitos del informe <b>Cifras 2024 · Mujeres y hombres en Euskadi</b> (Emakunde) relacionados con este sector. Sirven para actualizar el diagnóstico con datos más recientes que los del material sectorial.</p>
    ${ams.map(a => `<h3 style="margin:18px 0 8px">${a.icono} ${esc(a.num)}. ${esc(a.nombre)} ${chipPag(PDF_CIFRAS, a.pag, 'pág. ' + a.pag + ' del informe')}</h3>${a.subsecciones.map(ss => accSubseccion(a, ss)).join('')}`).join('')}</div>
  </section>`;
}
function accSubseccion(a, ss) {
  const nt = new Set((ss.bloques || []).filter(b => b.t === 'fig').map(b => (b.cap.match(/^Tabla\s*\d+\.\d+/) || [b.cap])[0])).size;
  return `<details class="acc"><summary>${esc(ss.titulo)}<span class="meta">${nt ? nt + (nt === 1 ? ' tabla' : ' tablas') : ''}</span></summary>
    <div class="acc-c">${bloquesCifras(ss.bloques || [])}
    ${(ss.notas || []).length ? `<div class="notas"><b>Notas del documento</b>${ss.notas.map(n => `<p><span class="nn">${esc(n.n)}</span>${esc(n.text)} ${chipPag(PDF_CIFRAS, n.page)}</p>`).join('')}</div>` : ''}
    <p>${chipPag(PDF_CIFRAS, ss.pag, 'Ver en el PDF del informe (pág. ' + ss.pag + ')')}</p></div></details>`;
}
function bloquesCifras(bloques) {
  let out = '', enLista = false;
  const cierra = () => { if (enLista) { out += '</ul>'; enLista = false; } };
  bloques.forEach(b => {
    if (b.t === 'li') { if (!enLista) { out += '<ul class="tc-lista">'; enLista = true; } out += `<li>${b.html}</li>`; return; }
    cierra();
    if (b.t === 'p') out += `<p>${b.html}</p>`;
    else if (b.t === 'h') out += `<h4 class="cif-sub">${esc(b.text)}</h4>`;
    else if (b.t === 'destacado') out += `<p class="cif-dest">${esc(b.text)}</p>`;
    else if (b.t === 'fig') out += `<figure class="fig"><img loading="lazy" src="${esc(b.img)}" width="${Math.round(b.w * 0.85)}" alt="${esc(b.cap)}" data-zoom="1" data-pdfsrc="${PDF_CIFRAS}" data-pag="${b.page}"><figcaption><span></span>${chipPag(PDF_CIFRAS, b.page, 'Ver en el PDF (pág. ' + b.page + ')')}</figcaption></figure>`;
  });
  cierra();
  return out;
}
function renderCifras() {
  app.innerHTML = `${migas([['inicio', 'Inicio'], ['', 'Cifras 2024']])}
  <section class="hero" style="background:linear-gradient(120deg,#8a3a10,#b5511a 40%,#e0791c)">
    <span class="pill">Informe transversal · Emakunde · diciembre de 2024</span><h1>Cifras 2024 · Mujeres y hombres en Euskadi</h1>
    <p>Datos estadísticos sobre la situación de mujeres y hombres en Euskadi, organizados en siete ámbitos. Cada sector de la guía enlaza con los ámbitos que le corresponden.</p>
    <div class="acciones"><button type="button" class="btn btn-blanco" data-pdf="${PDF_CIFRAS}" data-pag="1">${ICO.pdf} Informe completo (PDF)</button></div></section>
  <section class="dim" style="--c:var(--c-datos)"><div class="dim-cuerpo"><details class="acc"><summary>Presentación del informe<span class="meta">pág. 9</span></summary><div class="acc-c">${CIFRAS_PRESENTACION.map(p => `<p>${p}</p>`).join('')}<p>${chipPag(PDF_CIFRAS, 9, 'Ver en el PDF del informe (pág. 9)')}</p></div></details></div></section>
  <div class="titulo-sec"><span class="n">7 ámbitos</span><h2>Ámbitos del informe</h2><span class="linea"></span></div>
  <div class="rejilla">${Object.values(CIFRAS).sort((a, b) => a.num - b.num).map(a => `<button type="button" class="tarjeta" onclick="go('cifras/${a.id}')"><span class="ico" aria-hidden="true">${a.icono}</span><h3>${esc(a.num)}. ${esc(a.nombre)}</h3><p>${a.subsecciones.length} apartados · pág. ${a.pag} del informe</p></button>`).join('')}</div>`;
  window.scrollTo(0, 0);
}
function renderAmbito(aid) {
  const a = CIFRAS[aid]; if (!a) return renderCifras();
  app.innerHTML = `${migas([['inicio', 'Inicio'], ['cifras', 'Cifras 2024'], ['', a.nombre]])}
  <section class="dim" style="--c:var(--c-datos)"><div class="dim-cab"><span class="ic">${ICO.datos}</span><div><div class="et">Cifras 2024 · ámbito ${esc(a.num)}</div><h2>${esc(a.nombre)}</h2></div><div class="der">${chipPag(PDF_CIFRAS, a.pag, 'Ver en el PDF (pág. ' + a.pag + ')')}</div></div>
  <div class="dim-cuerpo">${bloquesCifras(a.intro || [])}${a.subsecciones.map(ss => accSubseccion(a, ss)).join('')}
  ${(a.fuentes || []).length ? `<details class="acc"><summary>Fuentes utilizadas<span class="meta">${a.fuentes.length} fuentes</span></summary><div class="acc-c"><ul class="lista-leg">${a.fuentes.map(f => `<li>${esc(f)}</li>`).join('')}</ul><p>${chipPag(PDF_CIFRAS, 139, 'Ver en el PDF del informe (pág. 139)')}</p></div></details>` : ''}
  <p class="tc-aviso">Sectores que usan este ámbito: ${GUIA.sectores.filter(x => (SECTORES[x.id].cifras || []).includes(aid)).map(x => `<button type="button" class="chip-pag" onclick="go('sector/${x.id}?b=datos')">${esc(x.nombre)}</button>`).join(' ') || 'ninguno'}.</p></div></section>`;
  window.scrollTo(0, 0);
}

/* ---------- marco jurídico ---------- */
const PDF_MARCO = 'pdf/marco.juridico.pdf', PDF_MAND = 'pdf/mandatos.juridicos.generales.pdf';
function renderJuridico() {
  const J = JURIDICO;
  const marco = J.marco.grupos.map((g, k) => `<details class="acc"${k === 0 ? ' open' : ''}><summary>${esc(g.amb)}<span class="meta">${g.secciones.reduce((n, x) => n + x.items.length, 0)} referencias</span></summary><div class="acc-c">
    ${g.secciones.map(x => (x.sub ? `<div class="leg-sub">${esc(x.sub)}</div>` : '') + `<ul class="lista-leg">${x.items.map(i => `<li>${i}</li>`).join('')}</ul>`).join('')}
    ${(g.notas || []).length ? `<div class="notas"><b>Notas del documento</b>${g.notas.map(n => `<p><span class="nn">${esc(n.n)}</span>${esc(n.text)} ${chipPag(PDF_MARCO, n.page)}</p>`).join('')}</div>` : ''}
    <p>${chipPag(PDF_MARCO, g.pag, 'Ver en el PDF (pág. ' + g.pag + ')')}</p></div></details>`).join('');
  const mand = (J.mandatos.tarjetas || []).length
    ? J.mandatos.tarjetas.map(m => `<div class="mandato-lit"><div class="tx">${m.html}</div>${m.norma ? `<span class="norma">${esc(m.norma)}</span>` : ''} ${chipPag(PDF_MAND, m.page)}</div>`).join('')
    : `<figure class="pre-tabla"><pre>${esc(J.mandatos.pre)}</pre></figure>`;
  app.innerHTML = `${migas([['inicio', 'Inicio'], ['', 'Marco jurídico']])}
  <section class="hero" style="background:linear-gradient(120deg,#3a0752,#4e0a6b 40%,#7a3da0)">
    <span class="pill">Transversal</span><h1>Marco jurídico y mandatos generales</h1>
    <p>Base normativa común a todas las EPIG: normativa internacional, europea, estatal, autonómica y foral o municipal en materia de igualdad, y los mandatos jurídicos que se aplican con carácter general a todos los sectores.</p>
    <div class="acciones"><button type="button" class="btn btn-blanco" data-pdf="${PDF_MARCO}" data-pag="1">${ICO.pdf} Marco normativo (PDF)</button><button type="button" class="btn btn-borde" data-pdf="${PDF_MAND}" data-pag="1">${ICO.pdf} Mandatos jurídicos generales (PDF)</button></div></section>
  <div class="aviso">Transcripción de los materiales jurídicos de Emakunde de marzo de 2025. Antes de aplicar una referencia en una EPIG, comprueba posibles actualizaciones en la fuente oficial.</div>
  <section class="dim" style="--c:var(--c-mandatos)"><div class="dim-cab"><span class="ic">${ICO.refdoc}</span><div><div class="et">Emakunde · marzo de 2025</div><h2>${esc(J.marco.titulo)}</h2></div></div><div class="dim-cuerpo">${marco}</div></section>
  <section class="dim" style="--c:var(--c-mandatos)"><div class="dim-cab"><span class="ic">${ICO.mandatos}</span><div><div class="et">Aplicables a todos los sectores</div><h2>${esc(J.mandatos.titulo)}</h2></div></div><div class="dim-cuerpo">${mand}${(J.mandatos.notas || []).length ? `<div class="notas"><b>Notas del documento</b>${J.mandatos.notas.map(n => `<p><span class="nn">${esc(n.n)}</span>${esc(n.text)} ${chipPag(PDF_MAND, n.page)}</p>`).join('')}</div>` : ''}</div></section>`;
  window.scrollTo(0, 0);
}

/* ---------- búsqueda ---------- */
let INDICE = null;
function construirIndice() {
  const idx = [];
  const add = (ctx, txt, ruta, b) => { txt = sinTags(txt).trim(); if (txt.length > 3) idx.push({ ctx, txt, n: norm(txt), ruta, b }); };
  for (const s of Object.values(SECTORES)) {
    const e = s.esquema || {}, sec = e.sector || {};
    add(s.nombre + ' · Visión general', sec.en_una_frase, 'sector/' + s.id, 'vision');
    (sec.por_que_importa || []).concat(sec.claves || []).forEach(x => add(s.nombre + ' · Visión general', x.texto, 'sector/' + s.id, 'vision'));
    for (const b of BLOQUES) {
      const q = esqDe(s, b.id) || {};
      add(s.nombre + ' · ' + b.t + ' · esquema', q.en_breve, 'sector/' + s.id, b.id);
      (q.ideas || []).concat(q.preguntas || []).forEach(x => add(s.nombre + ' · ' + b.t + ' · esquema', x.texto, 'sector/' + s.id, b.id));
      (q.datos || []).forEach(d => add(s.nombre + ' · ' + b.t + ' · cifra', d.valor + ' — ' + d.etiqueta + ' ' + (d.comparacion || ''), 'sector/' + s.id, b.id));
      (q.grupos || []).forEach(g => g.mandatos.forEach(m => add(s.nombre + ' · Normativa', m.resumen + ' (' + m.norma + ')', 'sector/' + s.id, b.id)));
    }
    if (s.corto) for (const [bid, cb] of Object.entries(s.corto.bloques)) (cb.partes || []).forEach(p => add(s.nombre + ' · ' + ((BLOQUES.find(x => x.id === bid) || {}).t || '') + ' · esquema', p.tit + '. ' + p.resumen + ' ' + (p.extra || []).map(x => x.texto).join(' '), 'sector/' + s.id, bid));
    for (const b of s.bloques) {
      const tit = (BLOQUES.find(x => x.id === b.id) || {}).t || b.titulo;
      b.items.forEach(it => add(s.nombre + ' · ' + tit + ' · texto completo', it.t === 'fig' ? (it.cap + ' ' + it.text) : it.t === 'h' ? it.text : (it.html + ' ' + (it.norma || '')), 'sector/' + s.id, ['legislacion', 'fuentes', 'referencias'].includes(b.id) ? 'refdoc' : b.id));
    }
  }
  for (const a of Object.values(CIFRAS)) for (const ss of [{ bloques: a.intro }, ...a.subsecciones]) for (const b of ss.bloques || []) {
    add('Cifras 2024 · ' + a.nombre, b.t === 'fig' ? (b.cap + ' ' + b.text) : (b.html || b.text), 'cifras/' + a.id, '');
  }
  for (const g of JURIDICO.marco.grupos) for (const x of g.secciones) x.items.forEach(i => add('Marco jurídico · ' + g.amb, i, 'juridico', ''));
  return idx;
}
function renderBuscar(q) {
  INDICE = INDICE || construirIndice();
  const ws = norm(q).split(/\s+/).filter(w => w.length > 1);
  const res = ws.length ? INDICE.filter(it => ws.every(w => it.n.includes(w))) : [];
  const mostrar = res.slice(0, 120);
  const hl = t => { let h = esc(recortar(t, 300)); ws.forEach(w => { h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return h; };
  app.innerHTML = `${migas([['inicio', 'Inicio'], ['', 'Búsqueda']])}<h1 style="font-size:22px;margin:0 0 4px">Resultados para «${esc(q)}»</h1>
  <p role="status" style="color:var(--tinta-3)">${res.length} coincidencias${res.length > mostrar.length ? '; se muestran las ' + mostrar.length + ' primeras' : ''}.</p>
  <div class="res">${mostrar.map(r => `<button type="button" class="hit" onclick="go('${r.ruta}${r.b ? '?' + new URLSearchParams({ b: r.b, q }) : ''}')"><span class="ctx">${esc(r.ctx)}</span>${hl(r.txt)}</button>`).join('') || '<div class="vacio">No hay resultados. Prueba con otra palabra o con menos términos.</div>'}</div>`;
  window.scrollTo(0, 0);
}
function resaltar(s, bid, q) {
  const sec = document.getElementById('bl-' + bid);
  if (!sec) return false;
  if (!q) { sec.scrollIntoView(); return true; }
  const ws = norm(q).split(/\s+/).filter(w => w.length > 1);
  const cand = () => [...sec.querySelectorAll('p,li,.kpi,.pregunta,.mand,.mandato-lit,.f-idea,.f-dato,h3,blockquote,figure')];
  let el = cand().find(x => ws.every(w => norm(x.textContent).includes(w)));
  if (!el) {
    const btn = sec.querySelector('.acciones-dim .btn-suave');
    const caja = sec.querySelector('.texto-completo');
    if (btn && caja && caja.hidden) { toggleTexto(btn, s.id, bid); }
    sec.querySelectorAll('details').forEach(d => d.open = true);
    el = cand().find(x => ws.every(w => norm(x.textContent).includes(w)));
  }
  const t = el || sec;
  for (let d = t.closest('details:not([open])'); d; d = d.closest('details:not([open])')) d.open = true;
  t.classList.add('coincidencia');
  setTimeout(() => t.scrollIntoView({ block: 'center' }), 60);
  return true;
}

/* ---------- método ---------- */
function renderMetodo() {
  const filas = GUIA.sectores.map(x => { const s = SECTORES[x.id]; const r = (GUIA.revision || {})[x.id] || {}; return `<tr><td class="lab">${esc(s.nombre)}</td><td class="num">${s.paginas}</td><td class="num">${esc(r.cobertura ?? '')} %</td><td class="num">${esc(r.figuras ?? '')}</td><td class="num">${esc(r.notas ?? '')}</td><td>${esc(r.revision || '')}</td></tr>`; }).join('');
  app.innerHTML = `${migas([['inicio', 'Inicio'], ['', 'Cómo se ha hecho esta guía']])}
  <section class="dim" style="--c:var(--violeta)"><div class="dim-cab"><span class="ic">${ICO.libro}</span><div><div class="et">Nota de método</div><h2>Cómo se ha hecho esta guía</h2></div></div><div class="dim-cuerpo">
  <p>Esta versión (v2, ${esc(GUIA.fecha)}) se ha construido directamente a partir de los PDF publicados por Emakunde, que van incluidos en la carpeta <code>pdf</code> de la guía. El proceso tiene tres partes.</p>
  <p><b>Primera, el texto completo.</b> Se ha extraído del PDF leyendo su estructura interna: tamaño y tipo de letra, posición en la página y columnas. Así se reconstruyen los párrafos que cruzan de una página a otra, se descartan los números de página y la pestaña lateral, se recogen las notas al pie como notas y se conservan las negritas del original. Las tablas y los gráficos se reproducen como imagen recortada del propio PDF, de modo que conservan su maquetación, sus colores y sus cifras exactas. La Normativa se presenta como fichas que emparejan cada mandato con su artículo.</p>
  <p><b>Segunda, la comprobación.</b> Para cada sector se ha medido qué parte de las palabras del cuerpo del PDF aparece en el texto completo de la guía (columna «Cobertura»). Además, se ha revisado la extracción página a página contra el PDF para localizar párrafos que faltan, partidos o mal colocados, y se han corregido.</p>
  <p><b>Tercera, el esquema.</b> La visión general, las ideas clave, las cifras destacadas, las preguntas para orientar la EPIG y la síntesis de la normativa son una síntesis redactada por Red Kuorum. Solo recogen lo que dice cada documento, cada elemento remite a su página y las cifras se han copiado tal cual. Un segundo repaso independiente ha contrastado cada elemento con el PDF.</p>
  <div class="tabla-box"><div class="tabla-scroll"><table class="dt"><thead><tr><th>Sector</th><th class="num">Págs.</th><th class="num">Cobertura</th><th class="num">Tablas y gráficos</th><th class="num">Notas</th><th>Revisión</th></tr></thead><tbody>${filas}</tbody></table></div></div>
  <p class="tc-aviso">El texto y las 238 tablas de Cifras 2024 se han vuelto a extraer del PDF (cobertura del 99,5 %): cada tabla es un recorte del original, de modo que sus cifras no se transcriben. El marco normativo (cobertura del 100 %) y los mandatos jurídicos generales también se han extraído de nuevo de sus PDF, con enlaces a la página exacta.</p></div></section>`;
  window.scrollTo(0, 0);
}

window.addEventListener('scroll', () => document.getElementById('subir').classList.toggle('ver', scrollY > 600));
