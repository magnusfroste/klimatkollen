'use strict';
// Klimatkollen – the content. core.js (stations, stars, sound, result) is Skolappar's engine and stays as it is.
// Five stations and a final quiz. Every round: a model to try first, tasks drawn from a bank, an explanation
// after every answer, a missed task comes back once at the end (not scored), a result and "Det här kan du nu".

const LEARN = {
  vaxthus: 'Det här kan du nu: förklara växthuseffekten med jordens strålningsbalans – solljus in, värmestrålning ut, och växthusgaser som skickar en del tillbaka (FY.7-9.1.3).',
  kol: 'Det här kan du nu: beskriva kolets kretslopp – fotosyntes, cellandning och förbränning – och varför fossilt kol ökar koldioxiden i luften (BI.7-9.1.3, GE.7-9.2.1).',
  vader: 'Det här kan du nu: skilja på väder och klimat, och läsa ett diagram där enskilda år varierar men medelvärdet över 30 år visar trenden (GE.7-9.2.1).',
  varld: 'Det här kan du nu: följa kedjor av orsak och verkan från växthusgaser till konsekvenser för människor och natur i olika delar av världen, och se samma följd ur olika människors perspektiv (GE.7-9.2.1).',
  gora: 'Det här kan du nu: jämföra val som minskar utsläppen och skilja på vad en person, ett land och hela världen kan göra (BI.7-9.1.4, GE.7-9.2.4).',
  quiz: 'Det här kan du nu: koppla ihop begreppen om växthuseffekten, kolets kretslopp, klimat och åtgärder – och känna igen vanliga missuppfattningar (FY.7-9.1.3, GE.7-9.2.1).',
};

const G = game({ id: 'klimatkollen', stations: [
  { id: 'vaxthus', max: 6, start: startVaxthus },
  { id: 'kol', max: 6, start: startKol },
  { id: 'vader', max: 6, start: startVader },
  { id: 'varld', max: 6, start: startVarld },
  { id: 'gora', max: 6, start: startGora },
  { id: 'quiz', max: 8, start: startQuiz },
] });
const { feedback, finish } = G;
// "klar" (mastered) on the station buttons: at most one wrong first try in the station's last good round
function showKlar() {
  const klar = G.store.get('klar', {});
  document.querySelectorAll('.station[data-go]').forEach((b) => {
    let tag = b.querySelector('.klar-tag'); const on = !!klar[b.dataset.go];
    if (on && !tag) { tag = document.createElement('em'); tag.className = 'klar-tag'; tag.textContent = '✔ Klar'; b.append(tag); }
    if (!on) tag?.remove();
  });
}
const pick1 = (a) => a[Math.floor(Math.random() * a.length)];
const dec = (n, d = 1) => fmt(n, d);
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// a point in an svg's own coordinates
function svgPoint(svg, ev) { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
// The typical misconception behind a wrong answer, keyed by the wrong answer's exact text: shown first,
// so a wrong answer is explained as THIS mistake and not only with the right answer.
const MISS = {
  'Stoppar solljuset från att nå marken': 'Många tror att växthusgaserna stänger ute solljuset. Men solljuset går mest rakt igenom luften – det är värmestrålningen på väg ut som gaserna fångar.',
  'Gör hål i ozonlagret': 'Ozonhålet och växthuseffekten blandas ofta ihop. Ozonlagret skyddar mot UV-strålning – det är ett annat problem.',
  'Ja, den borde inte finnas alls': 'Den naturliga växthuseffekten fanns långt före människan. Utan den vore jorden frusen.',
  'Ja, den finns bara på grund av människor': 'Den naturliga växthuseffekten fanns långt före människan. Vi förstärker den.',
  'Nej, den påverkar inte temperaturen': 'Den påverkar temperaturen mycket: utan den vore medeltemperaturen ungefär −18 °C.',
  'Infraröd värmestrålning från marken': 'Det är marken som strålar infrarött. Solen är mycket hetare och strålar mest synligt ljus.',
  'Den är mörk': 'Färgen avgör inte vilken sorts strålning något sänder ut – temperaturen gör det.',
  'Ungefär 70 %': 'Det är tvärtom: ungefär 70 % tas upp av luft, hav och mark och ungefär 30 % reflekteras.',
  'Vattenånga är ingen riktig växthusgas': 'Jo, vattenånga är en växthusgas – men hur mycket som finns styrs av temperaturen, inte direkt av våra utsläpp.',
  'Koldioxid är giftig att andas': 'Med de halter som finns i luften är koldioxid inte farlig att andas. Problemet är att den tar upp värmestrålning.',
  'Mer av den kommer ut': 'Fler växthusgaser tar upp mer av värmestrålningen på vägen – då kommer mindre ut direkt, inte mer.',
  'Ingenting ändras': 'Fler molekyler som tar upp värmestrålning ändrar balansen: mer stannar kvar.',
  'Den blir till solljus': 'Värmestrålning blir inte solljus. Den tas upp av gaserna och skickas ut igen åt alla håll – en del ner mot marken.',
  'Vulkanen får utbrott varje vinter': 'Mätstationen ligger på en vulkan, men mätningarna rensas från vulkanens egna utsläpp. Svängningen följer årstiderna, år efter år.',
  'Skogar gör inte cellandning': 'Alla träd, djur och nedbrytare gör cellandning. Det är så kolet i en skog går tillbaka till luften.',
  'Det gör ingen skillnad alls': 'Det gör skillnad varifrån kolet kommer: nyss ur luften, eller lagrat i berget i miljontals år.',
  'Ungefär 5 %': '5 % av 285 är bara ungefär 14 ppm. Ökningen är ungefär 140 ppm – tio gånger mer.',
  'Ungefär 150 %': '150 % mer vore två och en halv gånger så mycket, över 700 ppm. Så högt är det inte.',
  'Ungefär 500 %': '500 % mer vore sex gånger så mycket. Ökningen är ungefär hälften.',
  'Ja – klimatet blev kallare det året': 'Ett enda år är väder. Klimat är medelvärdet över ungefär 30 år.',
  'Ja – uppvärmningen har vänt': 'För att se om en trend har vänt behövs många år. Titta på 30-årsmedlen: de steg.',
  'Kallare': 'Enskilda kalla år syns lätt, men titta på hela perioderna: staplarna ligger högre i den senare.',
  'Ingen skillnad – vissa år är ju kalla': 'Att vissa år är kalla är väder. Medelvärdet över 30 år kan ändå stiga – och det gjorde det.',
  'Att uppvärmningen är slut': 'Ett år på en plats kan inte visa en trend för hela jorden.',
  'Att jorden blir kallare': 'Ett år på en plats kan inte visa en trend för hela jorden.',
  'Kiruna ligger närmare solen': 'Avståndet till solen är nästan detsamma för hela jorden. Det som spelar roll är hur högt solen står på himlen.',
  'Arktis ligger närmare solen': 'Avståndet till solen är nästan detsamma för hela jorden. I Arktis står solen dessutom lågt.',
  'Bara för att havsisen som flyter smälter': 'Is som redan flyter höjer nästan inte havet när den smälter – som isbitar i ett glas vatten.',
  'Den höjer havet flera meter när den smälter': 'Is som redan flyter höjer nästan inte havet – som isbitar i ett glas vatten. Isen på land gör det.',
  'Att klimatet alltid återställer sig själv': 'Det du beskriver kallas en dämpande återkoppling. En förstärkande gör förändringen större.',
  'Ozonhålet ligger där': 'Ozonhålet är störst över Antarktis, och det är ett annat problem än uppvärmningen.',
  'Ja, värmen kommer in genom hålet': 'Ozonhålet släpper igenom mer UV-strålning, men uppvärmningen beror på växthusgaserna.',
  'Ja, kyla läcker ut genom hålet': 'Ozonhålet släpper igenom mer UV-strålning, men uppvärmningen beror på växthusgaserna.',
  'Kolkraftverk': 'Nästan ingen el i Sverige görs i dag med kol.',
  'Andas ut den på dagen i stället för syre': 'Växter gör cellandning dygnet runt, men på dagen tar fotosyntesen upp mycket mer koldioxid än de släpper ut.',
  'Ungefär 15 °C': 'Ungefär 15 °C är medeltemperaturen i dag – med växthuseffekten.',
  'Ungefär 420 ppm': '420 ppm är ungefär dagens halt, inte halten före industrialiseringen.',
  'Inte alls': 'Mätningar över hela jorden visar drygt 1 °C uppvärmning sedan slutet av 1800-talet.',
  'Några dagar': 'Några dagar gäller vattenånga. Ett tillskott av koldioxid stannar mycket längre.',
  'Att du cyklar till skolan': 'Det är ett eget val. Ett beslut på samhällsnivå fattas av politiker och gäller många.',
  'Ja, ett kallt år räcker': 'Ett år är väder. Klimat är genomsnittet över många år.',
  'Det är samma sak': 'Väder ändras från timme till timme. Klimat är vädret i genomsnitt över ungefär 30 år.',
  'Energi från kärnkraft och kol': 'Kol är fossilt. Kärnkraft ger låga utsläpp men räknas inte som förnybar, eftersom uranet tar slut.',
  'Övergödning': 'Övergödning är när för mycket näring (kväve och fosfor) hamnar i vatten – ett annat problem.',
  // cards that do not belong in a chain
  'Kolet försvinner när bensinen brinner': 'Kol försvinner aldrig – det byter bara form. När bensinen brinner blir kolet koldioxid.',
  'Ozonhålet växer': 'Ozonhålet hör inte till den här kedjan – det handlar om UV-strålning, inte om havsnivån.',
  'Det börjar snöa mer på Sahara': 'Det hör inte till kedjan. Kedjan handlar om isen i Arktis.',
  'Molnen försvinner helt': 'Molnen försvinner inte – varmare luft kan tvärtom hålla mer vattenånga.',
  'Havet blir sötare': 'Havet blir inte sötare av koldioxid. Det bildas kolsyra – havet blir surare.',
};
const missed = (a) => (MISS[a] ? `<span class="miss">Du valde "${a}". ${MISS[a]}</span> ` : '');
function button(stage, text, cls = 'primary check') { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; stage.append(b); return b; }

// ---------- the round: tasks one by one, feedback, a missed task comes back once, a result ----------
function round(sid, tasks) {
  const play = $(sid + '-play'); const res = $(sid + '-res'); const fb = $(sid + '-fb'); const next = $(sid + '-next');
  play.hidden = false; res.innerHTML = '';
  const queue = [...tasks]; const scored = tasks.filter((t) => !t.free).length; const marks = [];
  let i = 0; let got = 0; let again = 0; let alive = true; let streak = 0;
  G.cleanups.push(() => { alive = false; });
  const draw = () => {
    const t = queue[i]; const n = queue.slice(0, i + 1).filter((q) => !q.free && !q.again).length;
    $(sid + '-count').textContent = t.free ? (t.label || 'utforska') : t.again ? 'en gång till' : `${n}/${scored}`;
    $(sid + '-dots').innerHTML = queue.map((q, k) => {
      const m = marks[k]; const cls = m === true ? 'ok' : m === false ? 'no' : k === i ? 'now' : '';
      return `<span class="dot ${cls}${q.free ? ' free' : ''}${q.again ? ' again' : ''}">${m === true ? '✔' : m === false ? '✘' : ''}</span>`;
    }).join('') + (streak >= 2 ? `<span class="streak">${streak} rätt i rad</span>` : '');
    $(sid + '-dots').setAttribute('aria-label', `Uppgift ${Math.min(i + 1, queue.length)} av ${queue.length}`);
  };
  const show = () => {
    const t = queue[i]; fb.textContent = ''; fb.className = 'feedback'; next.hidden = true;
    window.scrollTo(0, 0); $(sid + '-task').innerHTML = t.text; const stage = $(sid + '-stage'); stage.innerHTML = ''; draw();
    t.show(stage, { answer, skip: () => { if (!alive || marks[i] !== undefined) return; marks[i] = null; i++; if (i < queue.length) show(); else end(); } });
  };
  function answer(ok, html) {
    if (!alive || marks[i] !== undefined) return;
    const t = queue[i]; marks[i] = ok;
    if (ok && !t.again) got++;
    if (!t.again) streak = ok ? streak + 1 : 0;
    if (!ok) G.sk('hint');
    feedback(fb, ok, `<b>${ok ? '✔ Rätt!' : '✘ Inte riktigt.'}</b> ${html}`);
    if (!ok && !t.again && t.retry && again < 2) { again++; queue.push({ ...t.retry(), again: true }); }
    next.hidden = false; next.textContent = i < queue.length - 1 ? 'Nästa' : 'Se resultatet'; draw();
    setTimeout(() => next.scrollIntoView?.({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }), 30);
  }
  next.onclick = () => { i++; if (i < queue.length) show(); else end(); };
  function end() {
    play.hidden = true; $(sid + '-count').textContent = '';
    const tail = got === scored ? 'rätt på första försöket – full pott!' : got >= scored * 0.7 ? 'rätt på första försöket. Snyggt!' : 'rätt på första försöket. Kör igen – uppgifterna blandas.';
    const need = scored - 1; const klar = G.store.get('klar', {});
    if (got >= need) { klar[sid] = true; G.store.set('klar', klar); }
    const mastery = got >= need ? `<p class="klar">✔ Stationen är klar – minst ${need} av ${scored} rätt på första försöket.</p>`
      : `<p class="notyet">Stationen är klar när du har minst ${need} av ${scored} rätt på första försöket.${klar[sid] ? ' (Du har klarat den förut.)' : ''}</p>`;
    finish(sid, got, scored, res, `${tail}${mastery}<p class="learn">${LEARN[sid]}</p>`);
    showKlar();
  }
  show();
}

// one try: answers[0] is right; every button shows ✔ or ✘ afterwards
function pickTask(text, answers, why, extra = {}) {
  return { text, ...extra, show(stage, { answer }) {
    const box = document.createElement('div'); box.className = 'choices'; stage.append(box);
    if (extra.figure) box.insertAdjacentHTML('beforebegin', extra.figure);
    for (const a of shuffle(answers)) {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = a; b.dataset.right = a === answers[0] ? '1' : '';
      b.onclick = () => {
        if (box.dataset.done) return; box.dataset.done = '1';
        const ok = a === answers[0];
        for (const c of box.children) { c.disabled = true; if (c.dataset.right) c.classList.add('right'); }
        if (!ok) b.classList.add('wrong');
        answer(ok, (ok ? '' : missed(a)) + (typeof why === 'function' ? why(ok) : why));
      };
      box.append(b);
    }
  } };
}

// tap the cards in the right order into the numbered slots; a wrong tap counts as a miss
function orderTask(text, items, why, { distractor, prompt } = {}) {
  return { text, show(stage, { answer }) {
    stage.insertAdjacentHTML('beforeend', `<ol class="slots">${items.map((_, k) => `<li class="slot"><span class="n">${k + 1}</span><span class="t"></span></li>`).join('')}</ol>
      ${prompt ? `<p class="ask">${prompt}</p>` : ''}<p class="note" aria-live="polite"></p><div class="steps"></div>`);
    const slots = stage.querySelectorAll('.slot'); const box = stage.querySelector('.steps'); const note = stage.querySelector('.note');
    let k = 0; let missed = 0; let done = false; let out = '';
    for (const it of shuffle([...items, ...(distractor ? [distractor] : [])])) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'step'; b.innerHTML = it;
      b.onclick = () => {
        if (done || b.dataset.out) return;
        if (it === items[k]) {
          slots[k].classList.add('filled'); slots[k].querySelector('.t').innerHTML = it; b.classList.add('used'); k++; G.tone(520 + k * 60, 0.08, 0.1);
          note.textContent = '';
          if (k === items.length) { done = true; box.querySelectorAll('.step').forEach((s) => { s.disabled = true; }); answer(missed === 0, out + why); }
        } else {
          missed++; G.wrong(); b.classList.add('bad', 'shake'); setTimeout(() => b.classList.remove('shake'), 400);
          if (it === distractor) { b.dataset.out = '1'; out = `<span class="miss">"${it}" hör inte hit. ${MISS[it] || ''}</span> `; note.textContent = `"${it}" hör inte hit. ${MISS[it] || ''}`; }
          else { setTimeout(() => b.classList.remove('bad'), 900); note.textContent = `Inte än – det steget kommer senare. Vad måste hända som steg ${k + 1}?`; }
        }
      };
      box.append(b);
    }
  } };
}

// drag a card to a bin (or tap the bin); bins: { key: [title, small] }
function sortTask(text, s, bins, bin, why) {
  const keys = Object.keys(bins);
  return { text, retry: () => sortTask(text, s, bins, bin, why),
    show(stage, { answer }) {
      stage.insertAdjacentHTML('beforeend', `<div class="sortstage"><div class="dragcard" tabindex="0">${s}</div></div><div class="bins ${keys.length === 2 ? 'two' : 'three'}">${keys.map((k) => `<button class="bin" type="button" data-bin="${k}"><b>${bins[k][0]}</b>${bins[k][1] ? `<small>${bins[k][1]}</small>` : ''}</button>`).join('')}</div>`);
      const card = stage.querySelector('.dragcard'); const all = [...stage.querySelectorAll('.bin')]; let done = false;
      const choose = (k) => {
        if (done) return; done = true; const ok = k === bin;
        all.forEach((b) => { b.disabled = true; if (b.dataset.bin === bin) b.classList.add('right'); else if (b.dataset.bin === k) b.classList.add('wrong'); });
        card.classList.add('gone'); card.style.transform = '';
        answer(ok, `${why}${ok ? '' : ` Rätt svar: ${bins[bin][0]}.`}`);
      };
      all.forEach((b) => { b.onclick = () => choose(b.dataset.bin); });
      let sx = 0; let sy = 0; let hot = null;
      const under = (ev) => { card.style.visibility = 'hidden'; const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.bin'); card.style.visibility = ''; return el; };
      card.addEventListener('pointerdown', (ev) => { if (done) return; card.setPointerCapture(ev.pointerId); sx = ev.clientX; sy = ev.clientY; card.classList.add('dragging'); });
      card.addEventListener('pointermove', (ev) => {
        if (!card.hasPointerCapture(ev.pointerId)) return; card.style.transform = `translate(${ev.clientX - sx}px, ${ev.clientY - sy}px) rotate(-2deg)`;
        const b = under(ev); if (b !== hot) { hot?.classList.remove('hot'); hot = b; hot?.classList.add('hot'); }
      });
      const drop = (ev) => { if (!card.classList.contains('dragging')) return; card.classList.remove('dragging'); hot?.classList.remove('hot'); const b = under(ev); hot = null;
        if (b && stage.contains(b)) choose(b.dataset.bin); else card.style.transform = ''; };
      card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', () => { card.classList.remove('dragging'); card.style.transform = ''; });
    } };
}

// a card that is not scored: explore a model, or a question to discuss
function freeTask(text, build, label = 'Jag har provat – vidare') {
  return { text, free: true, show(stage, { skip }) { build?.(stage); button(stage, label, 'secondary reveal').onclick = skip; } };
}

// ================= Station 1: the greenhouse effect =================
const LEVELS = [ // name, temperature, molecules shown, width of the heat going straight out, width of the heat sent back, thermometer
  ['Inga växthusgaser', 'ca −18 °C', 0, 22, 0, 0.12],
  ['Som före industrialiseringen (ca 1850)', 'ca 14 °C', 9, 13, 10, 0.6],
  ['Som i dag', 'ca 15 °C – drygt 1 °C varmare än 1850', 13, 10, 13, 0.66],
  ['Mer än i dag', 'varmare än i dag – hur mycket beror på hur mycket mer vi släpper ut', 20, 7, 17, 0.8],
];
const MOLS = [[40, 150], [150, 128], [250, 236], [330, 140], [470, 120], [560, 150], [90, 250], [210, 196], [370, 250], [520, 248],
  [130, 140], [300, 210], [430, 236], [580, 210], [30, 200], [180, 250], [260, 120], [400, 196], [490, 205], [560, 120]];
function wave(x1, y1, x2, y2, amp = 9, waves = 5) {
  const dx = x2 - x1; const dy = y2 - y1; const len = Math.hypot(dx, dy); const nx = -dy / len; const ny = dx / len; const pts = [];
  for (let k = 0; k <= 60; k++) { const t = k / 60; const o = Math.sin(t * waves * 2 * Math.PI) * amp * Math.min(1, (1 - t) * 6); pts.push(`${(x1 + dx * t + nx * o).toFixed(1)} ${(y1 + dy * t + ny * o).toFixed(1)}`); }
  return 'M' + pts.join('L');
}
function head(x1, y1, x2, y2, s = 22) { // an arrow head at (x2, y2) pointing from (x1, y1)
  const a = Math.atan2(y2 - y1, x2 - x1); const p = (r, d) => `${(x2 + Math.cos(a + d) * r).toFixed(1)} ${(y2 + Math.sin(a + d) * r).toFixed(1)}`;
  return `M${p(s * 0.3, 0)}L${p(s, 2.6)}L${p(s, -2.6)}Z`;
}
const ARROWS = { // key, the path, the head, the tag's position, what it is
  A: ['M80 82L188 262', head(80, 82, 192, 278), [104, 196], 'solljus som når marken och värmer den'],
  B: ['M84 64L250 140L318 38', head(250, 140, 324, 26), [324, 96], 'solljus som studsar direkt tillbaka ut i rymden (moln, snö, is)'],
  C: [wave(410, 276, 438, 40), head(436, 60, 440, 22), [370, 172], 'värmestrålning från marken som går rakt ut i rymden'],
  D: [wave(498, 150, 512, 260, 8, 4), head(511, 250, 513, 278), [468, 226], 'värmestrålning som växthusgaserna skickar tillbaka mot marken'],
};
function greenhouse(stage, { level = 2, onArrow, tags = true } = {}) {
  const wrap = document.createElement('div'); wrap.className = 'model'; stage.append(wrap);
  const arrow = (k, color, wavy) => { const [d, h, [tx, ty]] = ARROWS[k];
    return `<g class="arrow" data-k="${k}" ${onArrow ? `role="button" tabindex="0" aria-label="Pil ${k}"` : ''}><path class="hit" d="${d}"/><path class="line" d="${d}" stroke="${color}" stroke-width="10" fill="none" stroke-linecap="round" ${wavy ? '' : ''}/><path class="hd" d="${h}" fill="${color}"/>${tags ? `<g class="tag"><circle cx="${tx}" cy="${ty}" r="19"/><text x="${tx}" y="${ty + 8}" text-anchor="middle">${k}</text></g>` : ''}</g>`; };
  wrap.innerHTML = `<svg viewBox="0 0 600 400" role="img" aria-label="Modell av växthuseffekten: solljus in, värmestrålning ut">
    <defs><linearGradient id="atm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe5f2"/><stop offset="1" stop-color="#eaf4f8"/></linearGradient></defs>
    <rect width="600" height="400" fill="#18294a"/>
    <circle cx="140" cy="30" r="2" fill="#fff"/><circle cx="210" cy="64" r="1.6" fill="#fff"/><circle cx="520" cy="40" r="2" fill="#fff"/><circle cx="380" cy="70" r="1.5" fill="#fff"/>
    <rect y="108" width="600" height="172" fill="url(#atm)"/>
    <g class="mols"></g>
    <g fill="#fff"><ellipse cx="236" cy="146" rx="34" ry="14"/><ellipse cx="262" cy="138" rx="26" ry="16"/><ellipse cx="214" cy="140" rx="18" ry="11"/></g>
    <path d="M0 280H600V400H0Z" fill="#5c9a5f"/><path d="M0 330C120 318 220 344 330 332S520 318 600 330V400H0Z" fill="#4a7f4d"/>
    <circle cx="48" cy="48" r="32" fill="#f2b632"/>
    ${arrow('A', '#f2b632')}${arrow('B', '#f2b632')}${arrow('C', '#d2462e', true)}${arrow('D', '#d2462e', true)}
    <g class="thermo"><rect x="556" y="150" width="22" height="200" rx="11" fill="#fff" stroke="#15302c" stroke-width="3"/><circle cx="567" cy="362" r="18" fill="#d2462e" stroke="#15302c" stroke-width="3"/><rect class="fill" x="561" width="12" rx="6" fill="#d2462e"/></g>
  </svg>`;
  const svg = wrap.querySelector('svg'); const mols = svg.querySelector('.mols'); const fill = svg.querySelector('.thermo .fill');
  const C = svg.querySelector('[data-k="C"]'); const D = svg.querySelector('[data-k="D"]');
  function set(l) {
    const [, , n, out, back, th] = LEVELS[l];
    mols.innerHTML = MOLS.slice(0, n).map(([x, y]) => `<g><circle cx="${x - 7}" cy="${y}" r="5" fill="#c94a3a"/><circle cx="${x}" cy="${y}" r="6" fill="#3a3f45"/><circle cx="${x + 7}" cy="${y}" r="5" fill="#c94a3a"/></g>`).join('');
    C.querySelector('.line').setAttribute('stroke-width', out); C.querySelector('.hd').setAttribute('transform', `translate(440 22) scale(${0.6 + out / 30}) translate(-440 -22)`);
    D.querySelector('.line').setAttribute('stroke-width', Math.max(back, 0.1)); D.style.opacity = back ? 1 : 0.15;
    D.querySelector('.hd').setAttribute('transform', `translate(513 278) scale(${0.6 + back / 30}) translate(-513 -278)`);
    const h = 190 * th; fill.setAttribute('y', 352 - h); fill.setAttribute('height', h + 4);
  }
  if (onArrow) svg.querySelectorAll('.arrow').forEach((g) => {
    g.addEventListener('click', () => onArrow(g.dataset.k, g));
    g.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onArrow(g.dataset.k, g); } });
  });
  set(level);
  wrap.insertAdjacentHTML('afterend', '<p class="cap">Gul, rak pil = solljus (mest synligt ljus). Röd, vågig pil = värmestrålning (infraröd). Prickarna i luften = växthusgaser.</p>');
  return { set, svg };
}
function levelSlider(stage, start, onMove) {
  stage.insertAdjacentHTML('beforeend', `<div class="slider"><label for="gh-level">Växthusgaser i luften</label>
    <input id="gh-level" type="range" min="0" max="3" step="1" value="${start}" aria-valuetext="${LEVELS[start][0]}">
    <div class="ticks" aria-hidden="true"><span>Inga</span><span>1850</span><span>I dag</span><span>Mer</span></div></div><p class="readout"></p>`);
  const input = stage.querySelector('#gh-level'); const out = stage.querySelector('.readout');
  const show = () => { const l = Number(input.value); input.setAttribute('aria-valuetext', LEVELS[l][0]); out.innerHTML = `<b>${LEVELS[l][0]}.</b> Jordens medeltemperatur: <b>${LEVELS[l][1]}</b>`; onMove?.(l); };
  input.addEventListener('input', show); show();
  return input;
}
const GASES = [
  ['Koldioxid (CO₂)', 'ja', 'Koldioxid tar upp värmestrålning. Halten har ökat med ungefär hälften sedan 1850, mest genom att vi eldar kol, olja och fossilgas.'],
  ['Metan (CH₄)', 'ja', 'Metan är en stark växthusgas. Den kommer bland annat från kor som idisslar, risodlingar, soptippar och läckor från gasutvinning.'],
  ['Vattenånga (H₂O)', 'ja', 'Vattenånga är en växthusgas. Varmare luft kan hålla mer vattenånga, så den förstärker uppvärmningen.'],
  ['Lustgas (N₂O)', 'ja', 'Lustgas är en växthusgas som bland annat bildas när kvävegödsel används i jordbruket.'],
  ['Kväve (N₂)', 'nej', 'Kväve är ungefär 78 % av luften, men tar inte upp värmestrålning. Det är ingen växthusgas.'],
  ['Syre (O₂)', 'nej', 'Syre är ungefär 21 % av luften, men tar inte upp värmestrålning. Det är ingen växthusgas.'],
  ['Argon (Ar)', 'nej', 'Argon är en ädelgas, knappt 1 % av luften, och ingen växthusgas.'],
];
const GAS_BINS = { ja: ['Växthusgas', 'tar upp värmestrålning'], nej: ['Inte växthusgas', 'släpper igenom den'] };
const GH_IDEAS = [ // question, right, three wrong, why
  ['Vad gör växthusgaserna i atmosfären?', 'Tar upp värmestrålning från marken och skickar en del tillbaka', 'Stoppar solljuset från att nå marken', 'Gör hål i ozonlagret', 'Lyser själva som en liten sol', 'Solljuset går mest rakt igenom luften. Det är värmestrålningen från den uppvärmda marken som växthusgaserna tar upp och delvis skickar tillbaka.'],
  ['Är växthuseffekten något dåligt?', 'Nej, den naturliga behövs – problemet är att vi förstärker den', 'Ja, den borde inte finnas alls', 'Ja, den finns bara på grund av människor', 'Nej, den påverkar inte temperaturen', 'Utan växthuseffekten vore jordens medeltemperatur ungefär −18 °C. När vi släpper ut mer växthusgaser blir den starkare än den naturliga.'],
  ['Vilken sorts strålning kommer mest från solen?', 'Synligt ljus (kortvågig strålning)', 'Infraröd värmestrålning från marken', 'Radiovågor', 'Ljudvågor', 'Solen är så het att den strålar mest synligt ljus. Den mycket svalare marken strålar i stället infraröd värmestrålning.'],
  ['Varför strålar marken värmestrålning och inte synligt ljus som solen?', 'Den är mycket kallare än solen', 'Den är mörk', 'Den är gjord av sten', 'Den reflekterar månljuset', 'Hur ett föremål strålar beror på temperaturen. Solens yta är ungefär 5 500 °C, marken bara några tiotals grader.'],
  ['Ungefär hur stor del av solljuset studsar direkt tillbaka ut i rymden?', 'Ungefär 30 %', 'Ungefär 1 %', 'Ungefär 70 %', 'Allt', 'Moln, snö, is och ljusa ytor reflekterar ungefär 30 % av solljuset. Resten tas upp av luft, hav och mark.'],
  ['Vilken gas står för den största delen av den förstärkta växthuseffekten?', 'Koldioxid', 'Syre', 'Kväve', 'Helium', 'Koldioxid från kol, olja och fossilgas står för den största delen. Metan och lustgas bidrar också.'],
  ['Vattenånga är en växthusgas. Varför pratar man ändå mest om koldioxid?', 'Vattenångan följer temperaturen – koldioxiden styrs av våra utsläpp', 'Vattenånga är ingen riktig växthusgas', 'Det finns ingen vattenånga i luften', 'Koldioxid är giftig att andas', 'Vattenånga stannar bara några dagar i luften, och varmare luft håller mer. Den förstärker alltså en uppvärmning men startar den inte.'],
];
function startVaxthus() {
  const explore = freeTask('<b>Utforska först.</b> Dra reglaget från "Inga" till "Mer". Titta på de röda pilarna och termometern.', (stage) => {
    const m = greenhouse(stage, { level: 0, tags: false }); levelSlider(stage, 0, (l) => m.set(l));
  });
  const predict = { text: '<b>Förutsäg:</b> Om luften får ännu mer växthusgaser än i dag – vad händer med värmestrålningen som går rakt ut i rymden (pil C)?', retry: () => predict,
    show(stage, { answer }) {
      const m = greenhouse(stage, { level: 2 });
      const opts = ['Mindre av den kommer ut – mer stannar kvar', 'Mer av den kommer ut', 'Ingenting ändras', 'Den blir till solljus'];
      const box = document.createElement('div'); box.className = 'choices'; stage.append(box);
      for (const a of shuffle(opts)) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = a; b.dataset.right = a === opts[0] ? '1' : '';
        b.onclick = () => { if (box.dataset.done) return; box.dataset.done = '1'; const ok = a === opts[0];
          for (const c of box.children) { c.disabled = true; if (c.dataset.right) c.classList.add('right'); } if (!ok) b.classList.add('wrong');
          m.set(3);
          answer(ok, (ok ? '' : missed(a)) + 'Se modellen: pil C blir smalare och pil D bredare. Fler växthusgaser tar upp mer av värmestrålningen och skickar en del tillbaka – därför blir det varmare vid marken.'); };
        box.append(b);
      }
    } };
  const arrowTask = (k) => ({ text: `Tryck på pilen som visar <b>${ARROWS[k][3]}</b>.`, retry: () => arrowTask(k),
    show(stage, { answer }) {
      let done = false;
      greenhouse(stage, { level: 2, onArrow(c, g) {
        if (done) return; done = true; const ok = c === k;
        stage.querySelector(`.arrow[data-k="${k}"]`).classList.add('right'); if (!ok) g.classList.add('wrong');
        const why = { A: 'Pil A är solljuset som tränger genom luften och värmer marken.', B: 'Pil B är solljus som moln, snö och is reflekterar direkt – ungefär 30 % av allt solljus.',
          C: 'Pil C är värmestrålning från den uppvärmda marken som slipper ut i rymden. Den är vågig och röd: infraröd strålning.', D: 'Pil D går nedåt från luften: växthusgaserna har tagit upp värmestrålning och skickar en del tillbaka mot marken.' }[k];
        answer(ok, ok ? why : `Du tryckte på pil ${c}: ${ARROWS[c][3]}. ${why}`);
      } });
    } });
  const target = (l) => ({ text: `Ställ reglaget som det är <b>${['utan några växthusgaser alls', 'före industrialiseringen, runt 1850', 'i dag'][l]}</b> och tryck Kolla.`, retry: () => target(l),
    show(stage, { answer }) {
      const m = greenhouse(stage, { level: 3, tags: false }); const input = levelSlider(stage, 3, (v) => m.set(v));
      const b = button(stage, 'Kolla');
      b.onclick = () => { b.disabled = true; input.disabled = true; const you = Number(input.value); const ok = you === l;
        const why = ['Utan växthuseffekten skulle jorden vara ungefär −18 °C i medeltal – fruset. Den naturliga växthuseffekten gör att vi har ungefär 14–15 °C.',
          'Före industrialiseringen fanns ungefär 280 ppm koldioxid i luften. Jordens medeltemperatur var ungefär 14 °C.',
          'I dag finns över 420 ppm koldioxid i luften, ungefär hälften mer än 1850. Jorden har blivit drygt 1 °C varmare.'][l];
        answer(ok, ok ? why : `Du valde "${LEVELS[you][0].toLowerCase()}". ${why}`); };
    } });
  const gas = ([s, bin, why]) => sortTask('Är det en växthusgas? Dra kortet till rätt låda – eller tryck på lådan.', s, GAS_BINS, bin, why);
  const idea = (r) => pickTask(r[0], r.slice(1, 5), r[5], { retry: () => idea(r) });
  round('vaxthus', [explore, predict, ...shuffle(['A', 'B', 'C', 'D']).slice(0, 2).map(arrowTask), target(pick1([0, 1, 2])), gas(pick1(GASES)), idea(pick1(GH_IDEAS))]);
}

// ================= Station 2: the carbon cycle =================
const CO2 = [[1850, 285], [1870, 289], [1890, 294], [1910, 300], [1930, 307], [1950, 311], [1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 370], [2010, 390], [2015, 401], [2020, 414], [2024, 425]];
const co2At = (y) => { for (let k = 1; k < CO2.length; k++) { const [y0, v0] = CO2[k - 1]; const [y1, v1] = CO2[k]; if (y <= y1) return v0 + (v1 - v0) * (y - y0) / (y1 - y0); } return CO2[CO2.length - 1][1]; };
function co2Chart(stage, { draggable = false, start = 1900 } = {}) {
  const X = (y) => 70 + (y - 1850) / 175 * 505; const Y = (p) => 290 - (p - 260) / 180 * 265;
  const grid = [280, 320, 360, 400, 440].map((p) => `<path d="M70 ${Y(p)}H575" stroke="#d5e3e0" stroke-width="2"/><text x="62" y="${Y(p) + 7}" class="ax" text-anchor="end">${p}</text>`).join('');
  const years = [1850, 1900, 1950, 2000].map((y) => `<path d="M${X(y)} 290v8" stroke="#4a5f5b" stroke-width="2"/><text x="${X(y)}" y="322" class="ax" text-anchor="middle">${y}</text>`).join('');
  const line = CO2.map(([y, p]) => `${X(y).toFixed(1)} ${Y(p).toFixed(1)}`).join('L');
  const wrap = document.createElement('div'); wrap.className = 'model chart'; stage.append(wrap);
  wrap.innerHTML = `<svg viewBox="0 0 600 330" ${draggable ? 'role="slider" tabindex="0" aria-label="År" aria-valuemin="1850" aria-valuemax="2024"' : 'role="img" aria-label="Koldioxidhalten i luften 1850–2024"'}>
    <rect width="600" height="330" fill="#fff"/>${grid}<path d="M70 290H575" stroke="#4a5f5b" stroke-width="2"/>${years}
    <text x="76" y="24" class="ax">ppm koldioxid</text>
    <path d="M${X(1958)} 30V290" stroke="#9fb7b2" stroke-width="2" stroke-dasharray="6 6"/><text x="${X(1958) - 6}" y="282" class="ax" text-anchor="end" style="font-size:16px">isborrkärnor</text><text x="${X(1958) + 6}" y="282" class="ax" style="font-size:16px">mätningar</text>
    <path d="M${line}" stroke="#1d5e63" stroke-width="6" fill="none" stroke-linejoin="round"/>
    <g class="cursor" ${draggable ? '' : 'style="display:none"'}><path class="v" d="M0 30V290" stroke="#b8481f" stroke-width="4"/><circle class="c" r="10" fill="#b8481f" stroke="#fff" stroke-width="3"/></g>
    <g class="marks"></g>
  </svg>`;
  wrap.insertAdjacentHTML('afterend', `${draggable ? '<p class="readout"></p>' : ''}<p class="cap">Koldioxid i luften, i miljondelar (ppm). Före 1958 luftbubblor i isborrkärnor, sedan mätningar på Mauna Loa, Hawaii. Avrundat.</p>`);
  const svg = wrap.querySelector('svg'); const cur = svg.querySelector('.cursor'); const out = stage.querySelector('.readout');
  let year = start; let locked = !draggable;
  const set = (y) => { year = Math.round(Math.max(1850, Math.min(2024, y))); const p = co2At(year);
    cur.querySelector('.v').setAttribute('transform', `translate(${X(year)} 0)`); const c = cur.querySelector('.c'); c.setAttribute('cx', X(year)); c.setAttribute('cy', Y(p));
    svg.setAttribute('aria-valuenow', year); if (out) out.innerHTML = `År <b>${year}</b>: ungefär <b>${year < 1958 ? Math.round(p / 5) * 5 : Math.round(p)} ppm</b>`; };
  if (draggable) {
    set(start);
    const at = (ev) => set(1850 + (svgPoint(svg, ev).x - 70) / 505 * 175);
    svg.addEventListener('pointerdown', (ev) => { if (locked) return; svg.setPointerCapture(ev.pointerId); at(ev); });
    svg.addEventListener('pointermove', (ev) => { if (!locked && svg.hasPointerCapture(ev.pointerId)) at(ev); });
    svg.addEventListener('keydown', (ev) => { if (locked) return; const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[ev.key]; if (d) { ev.preventDefault(); set(year + d); } });
  }
  return { get: () => year, lock() { locked = true; svg.classList.add('locked'); },
    mark(y, text) { const p = co2At(y); svg.querySelector('.marks').insertAdjacentHTML('beforeend', `<circle cx="${X(y)}" cy="${Y(p)}" r="9" fill="#1f8a6f" stroke="#fff" stroke-width="3"/><text x="${Math.min(X(y), 470)}" y="${Y(p) - 18}" class="lbl" text-anchor="end">✔ ${text}</text>`); } };
}
const CO2_TARGETS = [ // ppm, the year, tolerance, text
  [350, 1988, 4, 'Halten passerade 350 ppm i slutet av 1980-talet.'],
  [400, 2015, 3, 'Årsmedlet på Mauna Loa passerade 400 ppm runt 2015.'],
  [385, 2008, 4, 'Ungefär 100 ppm mer än 1850 (285 ppm) nåddes runt 2008. De första 100 åren ökade halten bara med drygt 25 ppm.'],
];
const CYCLE = [ // statement, bin, why
  ['En bil kör på bensin.', 'ut', 'Bensin är fossilt kol. När den brinner bildas koldioxid som går ut i luften.'],
  ['Du andas – dina celler gör cellandning.', 'ut', 'Cellandning bryter ner socker med syre och ger koldioxid som du andas ut. Kolet kom nyss från växter, så det är en del av det snabba kretsloppet.'],
  ['En skog brinner.', 'ut', 'När trä brinner blir kolet i det koldioxid igen.'],
  ['Svampar och bakterier bryter ner döda löv.', 'ut', 'Nedbrytarna gör cellandning och släpper ut koldioxid när de bryter ner dött material.'],
  ['Ett kolkraftverk gör el.', 'ut', 'Stenkol är kol som legat lagrat i miljontals år. Förbränningen släpper ut mycket koldioxid.'],
  ['En myr dikas ut och torkar.', 'ut', 'I en blöt myr bryts döda växter ner mycket långsamt (torv). När myren torkar kommer syre åt, torven bryts ner och koldioxid släpps ut.'],
  ['En ung skog växer.', 'in', 'Träden gör fotosyntes: de tar upp koldioxid ur luften och bygger in kolet i ved och blad.'],
  ['Alger och plankton i havet gör fotosyntes.', 'in', 'Små alger i havet tar upp koldioxid precis som växter på land.'],
  ['Havsvattnet löser koldioxid från luften.', 'in', 'Haven har tagit upp ungefär en fjärdedel av våra utsläpp. Det bromsar uppvärmningen men gör havet surare.'],
  ['Gräset på en äng växer under sommaren.', 'in', 'Gräs gör fotosyntes och tar upp koldioxid när det växer.'],
];
const CYCLE_BINS = { ut: ['Till luften', 'koldioxid släpps ut'], in: ['Från luften', 'koldioxid tas upp'] };
const FOSSIL = ['Växter och plankton tar upp koldioxid genom fotosyntes', 'De dör och begravs under lera och sand', 'Tryck och värme omvandlar dem under miljontals år', 'Det har blivit olja – fossilt kol i berggrunden', 'Vi pumpar upp oljan och förbränner bensinen', 'Kolet hamnar i luften som koldioxid igen'];
const CO2_IDEAS = [
  ['Mätningarna på Mauna Loa går lite upp och ner varje år. Varför?', 'Växterna på norra halvklotet tar upp koldioxid på sommaren och släpper ut på vintern', 'Vulkanen får utbrott varje vinter', 'Mätarna fryser på vintern', 'Fler kör bil på sommaren', 'Det mesta av landet och växtligheten finns på norra halvklotet. Kurvan "andas" med årstiderna – men varje år hamnar den högre.'],
  ['Varför ökar koldioxiden när vi eldar olja, men inte när en skog växer upp och sedan förmultnar?', 'Oljans kol har legat borta från kretsloppet i miljontals år', 'Olja innehåller mer syre än trä', 'Skogar gör inte cellandning', 'Det gör ingen skillnad alls', 'Kolet i en skog togs ur luften nyss – det snabba kretsloppet. Fossilt kol tillför kol som inte funnits i luften på miljontals år.'],
];
function startKol() {
  const chain = orderTask('Hur kom kolet i bensinen dit – och vart tar det vägen? Tryck stegen i rätt ordning. Ett kort hör inte hit.', FOSSIL,
    'Kolet i olja, kol och fossilgas togs en gång ur luften av växter och plankton. Det låg lagrat i miljontals år. När vi förbränner det på några årtionden kommer det tillbaka till luften – mycket snabbare än naturen hinner ta upp det.',
    { distractor: 'Kolet försvinner när bensinen brinner' });
  chain.retry = () => orderTask('En gång till – kolets väg från luften till bensinen och tillbaka:', FOSSIL, 'Fotosyntes → begravs → tryck och värme → olja → förbränning → koldioxid i luften. Kol försvinner aldrig, det byter bara form.');
  const drag = ([ppm, yr, tol, txt]) => ({ text: `Dra markören i diagrammet till det år då koldioxidhalten först nådde <b>${ppm} ppm</b>. Tryck sedan Kolla.`, retry: () => drag([ppm, yr, tol, txt]),
    show(stage, { answer }) {
      const ch = co2Chart(stage, { draggable: true, start: 1880 }); const b = button(stage, 'Kolla');
      b.onclick = () => { b.disabled = true; ch.lock(); const you = ch.get(); const ok = Math.abs(you - yr) <= tol; ch.mark(yr, `${ppm} ppm ≈ ${yr}`);
        answer(ok, ok ? `${txt} Du valde ${you}.` : `Du valde ${you} – då var halten ungefär ${Math.round(co2At(you))} ppm. ${txt} Följ den vågräta linjen för ${ppm} ppm tills den möter kurvan.`); };
    } });
  const pct = { text: 'Före industrialiseringen, runt 1850, var halten ungefär 285 ppm. I dag är den över 420 ppm. Ungefär hur mycket har den ökat?', retry: () => pct,
    show(stage, ctx) {
      co2Chart(stage); pickTask('', ['Ungefär 50 %', 'Ungefär 5 %', 'Ungefär 150 %', 'Ungefär 500 %'],
        '425 − 285 = 140 ppm. 140 av 285 är ungefär hälften, alltså ungefär 50 % mer. Så höga halter har inte funnits på hundratusentals år – det visar luftbubblor i isen.').show(stage, ctx);
    } };
  const cyc = ([s, bin, why]) => sortTask('Går kolet <b>till</b> luften eller tas det upp <b>från</b> luften? Dra kortet – eller tryck på lådan.', s, CYCLE_BINS, bin, why);
  const idea = (r) => pickTask(r[0], r.slice(1, 5), r[5], { retry: () => idea(r) });
  const ins = shuffle(CYCLE.filter((c) => c[1] === 'in')); const outs = shuffle(CYCLE.filter((c) => c[1] === 'ut'));
  const third = Math.random() < 0.5 ? pct : idea(pick1(CO2_IDEAS));
  round('kol', [chain, drag(pick1(CO2_TARGETS)), third, ...shuffle([ins[0], outs[0], pick1([ins[1], outs[1]])]).map(cyc)]);
}

// ================= Station 3: weather or climate =================
const WX = [
  ['I morgon blir det 25 grader och sol i Malmö.', 'vader', 'En prognos för en dag på en plats är väder.'],
  ['Det snöade i Kiruna i går.', 'vader', 'Vad som hände en viss dag är väder.'],
  ['En storm drar in över västkusten i helgen.', 'vader', 'En storm under några dagar är väder.'],
  ['Det regnade 40 mm på en timme i Göteborg.', 'vader', 'Ett skyfall en viss dag är väder – även om klimatförändringar kan göra skyfall vanligare.'],
  ['Förra vintern var ovanligt kall i Umeå.', 'vader', 'En enda vinter är väder. Klimatet är medelvärdet under många år.'],
  ['Det blåste så mycket i dag att skolutflykten ställdes in.', 'vader', 'Vinden i dag är väder.'],
  ['I Kiruna är januari i genomsnitt mycket kallare än i Malmö.', 'klimat', 'Ett genomsnitt för en månad över många år är klimat.'],
  ['Sahara får nästan inget regn under ett vanligt år.', 'klimat', 'Hur det brukar vara år efter år är klimat. Sahara har ett ökenklimat.'],
  ['Medeltemperaturen i Sverige är högre i dag än för 100 år sedan.', 'klimat', 'En förändring i medeltemperaturen över lång tid är en klimatförändring.'],
  ['Regnskogen nära ekvatorn är varm och fuktig året runt.', 'klimat', 'Det typiska vädret år efter år är klimat.'],
  ['I Medelhavsområdet är somrarna oftast torra och varma.', 'klimat', '"Oftast" och "brukar" är tecken på klimat – ett mönster över många år.'],
  ['Antalet dagar med snö i Skåne har minskat sedan 1960-talet.', 'klimat', 'En trend över flera årtionden är klimat.'],
];
const WX_BINS = { vader: ['Väder', 'en dag, en vecka, en säsong'], klimat: ['Klimat', 'genomsnitt över många år'] };
const WX_IDEAS = [
  ['Hur lång tid brukar man använda för att beskriva ett klimat?', 'Ungefär 30 år', 'En dag', 'Ett år', 'En månad', 'Klimat är vädret i genomsnitt över lång tid. Meteorologer använder ofta 30-årsperioder, till exempel 1991–2020.'],
  ['En vinter i Sverige blir ovanligt kall. Vad säger det om den globala uppvärmningen?', 'Inte mycket – ett enskilt kallt år är väder', 'Att uppvärmningen är slut', 'Att jorden blir kallare', 'Att mätningarna är fel', 'Ett år på en plats säger lite. Klimattrenden syns i medelvärden över lång tid och över hela jorden.'],
  ['Vilket påverkar klimatet på en plats?', 'Breddgrad, närhet till hav, höjd över havet och vindar', 'Bara hur många som bor där', 'Bara vilken månad det är', 'Bara vädret i går', 'Nära ekvatorn står solen högt. Havet jämnar ut temperaturen, och högt upp är det kallare.'],
  ['Varför är det varmare i Göteborg än i Kiruna under ett vanligt år?', 'Göteborg ligger längre söderut och nära havet', 'Göteborg är en större stad', 'Kiruna ligger närmare solen', 'Det regnar mer i Kiruna', 'Längre söderut står solen högre på himlen. Havet håller dessutom kvar värme in på hösten och vintern.'],
];
function cityData() {
  for (;;) {
    const t = []; for (let y = 1961; y <= 2024; y++) { const g = (Math.random() + Math.random() + Math.random() - 1.5) * 1.6; t.push(5.6 + 0.036 * (y - 1961) + g); }
    // a year that was clearly colder than the one before, between 1995 and 2020
    const cand = []; for (let y = 1995; y <= 2020; y++) if (t[y - 1961] < t[y - 1962] - 0.9) cand.push(y);
    const mean = (a, b) => t.slice(a - 1961, b - 1960).reduce((s, v) => s + v, 0) / (b - a + 1);
    const m1 = mean(1961, 1990); const m2 = mean(1991, 2020); const d = Math.round((m2 - m1) * 10) / 10;
    if (cand.length && d >= 0.7 && d <= 1.6) return { t: t.map((v) => Math.round(v * 10) / 10), m1, m2, d, cold: pick1(cand) };
  }
}
function cityChart(stage, data, { means = false, mark = null, win = false } = {}) {
  const lo = Math.floor(Math.min(...data.t)) - 1; const hi = Math.ceil(Math.max(...data.t)) + 1;
  const X = (y) => 60 + (y - 1961) / 64 * 525; const Y = (v) => 280 - (v - lo) / (hi - lo) * 240; const bw = 525 / 64 - 1.6;
  const grid = []; for (let v = lo; v <= hi; v += (hi - lo > 8 ? 2 : 1)) grid.push(`<path d="M60 ${Y(v)}H585" stroke="#e2ecea" stroke-width="2"/><text x="52" y="${Y(v) + 7}" class="ax" text-anchor="end">${v}</text>`);
  const bars = data.t.map((v, k) => `<rect x="${(X(1961 + k) + 0.8).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(280 - Y(v)).toFixed(1)}" fill="${mark === 1961 + k || mark === 1960 + k ? '#b8481f' : '#8fbcd3'}" ${mark === 1960 + k ? 'opacity=".55"' : ''}/>`).join('');
  const years = [1970, 1990, 2010].map((y) => `<text x="${X(y + 0.5)}" y="310" class="ax" text-anchor="middle">${y}</text>`).join('');
  const meanLine = (a, b, m, up) => `<path d="M${X(a)} ${Y(m)}H${X(b + 1)}" stroke="#15302c" stroke-width="5"/><text x="${(X(a) + X(b + 1)) / 2}" y="${Y(m) + (up ? -12 : 28)}" class="lbl" text-anchor="middle">${a}–${b}: ${dec(m)} °C</text>`;
  const wrap = document.createElement('div'); wrap.className = win ? 'model chart' : 'model'; stage.append(wrap);
  const winSvg = win ? '<g class="win"><rect class="w" y="34" height="246" fill="#f2b632" opacity=".28" rx="6"/><path class="m" stroke="#b8481f" stroke-width="6"/></g>' : '';
  const role = win ? 'role="slider" tabindex="0" aria-label="30-årsfönstrets första år" aria-valuemin="1961" aria-valuemax="1995"' : 'role="img" aria-label="Årsmedeltemperatur i en påhittad svensk stad 1961–2024"';
  wrap.innerHTML = `<svg viewBox="0 0 600 320" ${role}><rect width="600" height="320" fill="#fff"/>${winSvg}${grid.join('')}${bars}<path d="M60 280H585" stroke="#4a5f5b" stroke-width="2"/>${years}<text x="66" y="24" class="ax">°C, årets medeltemperatur</text><g class="means" ${means ? '' : 'style="display:none"'}>${meanLine(1961, 1990, data.m1, false)}${meanLine(1991, 2020, data.m2, true)}</g></svg>`;
  wrap.insertAdjacentHTML('afterend', `${win ? '<p class="readout"></p>' : ''}<p class="cap">Påhittade mätvärden för en stad i Sverige – de varierar från år till år som riktiga mätningar gör.</p>`);
  if (win) {
    const svg = wrap.querySelector('svg'); const out = stage.querySelector('.readout'); let a0 = 1961; let lo30 = Infinity; let hi30 = -Infinity;
    const mean = (a) => data.t.slice(a - 1961, a - 1961 + 30).reduce((s, v) => s + v, 0) / 30;
    const first = mean(1961);
    const set = (a) => { a0 = Math.round(Math.max(1961, Math.min(1995, a))); const m = mean(a0); lo30 = Math.min(lo30, m); hi30 = Math.max(hi30, m);
      const r = svg.querySelector('.win .w'); r.setAttribute('x', X(a0)); r.setAttribute('width', X(a0 + 30) - X(a0));
      svg.querySelector('.win .m').setAttribute('d', `M${X(a0)} ${Y(m)}H${X(a0 + 30)}`); svg.setAttribute('aria-valuenow', a0);
      svg.setAttribute('aria-valuetext', `${a0}–${a0 + 29}: ${dec(m)} °C`);
      out.innerHTML = `Fönstret <b>${a0}–${a0 + 29}</b>: medel <b>${dec(m)} °C</b>${a0 > 1961 ? ` – ${m >= first ? 'varmare' : 'kallare'} än 1961–1990 (${dec(first)} °C)` : ''}.<br><small>Enskilda år i diagrammet: ${dec(Math.min(...data.t))} till ${dec(Math.max(...data.t))} °C. Dina fönster hittills: ${dec(lo30)} till ${dec(hi30)} °C.</small>`; };
    const at = (ev) => set(1961 + (svgPoint(svg, ev).x - 60) / 525 * 64 - 15);
    svg.addEventListener('pointerdown', (ev) => { svg.setPointerCapture(ev.pointerId); at(ev); });
    svg.addEventListener('pointermove', (ev) => { if (svg.hasPointerCapture(ev.pointerId)) at(ev); });
    svg.addEventListener('keydown', (ev) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[ev.key]; if (d) { ev.preventDefault(); set(a0 + d); } });
    set(1961);
  }
  return { showMeans() { wrap.querySelector('.means').style.display = ''; } };
}
function startVader() {
  const data = cityData();
  const explore = freeTask('<b>Utforska först.</b> Varje stapel är ett års medeltemperatur. Det gula fönstret täcker alltid 30 år – dra det över diagrammet. Hur mycket hoppar enskilda år, och hur mycket ändras 30-årsmedlet?', (stage) => {
    cityChart(stage, data, { win: true });
  });
  explore.label = 'utforska';
  const trend = { text: '<b>Förutsäg</b> innan du ser svaret: jämför perioden 1961–1990 med 1991–2020. Hur har klimatet i staden förändrats?', retry: () => trend,
    show(stage, ctx) {
      const ch = cityChart(stage, data);
      pickTask('', ['Varmare', 'Kallare', 'Ingen skillnad – vissa år är ju kalla', 'Det går inte att säga – staplarna hoppar för mycket'],
        () => { ch.showMeans(); return `Se de svarta linjerna: medlet för 1991–2020 (${dec(data.m2)} °C) är ${dec(data.d)} °C högre än för 1961–1990 (${dec(data.m1)} °C). Enskilda år hoppar upp och ner – men medelvärdet över 30 år visar klimatet.`; }).show(stage, ctx);
    } };
  const i = data.cold - 1961; const drop = Math.round((data.t[i - 1] - data.t[i]) * 10) / 10;
  const cold = { text: `År ${data.cold} (orange stapel) var ${dec(drop)} °C kallare än året innan. Visar det att klimatet blev kallare?`, retry: () => cold,
    show(stage, ctx) {
      cityChart(stage, data, { means: true, mark: data.cold });
      pickTask('', ['Nej – ett enskilt år är väder, 30-årsmedlet steg ändå', 'Ja – klimatet blev kallare det året', 'Ja – uppvärmningen har vänt', 'Det går inte att säga något alls'],
        `Ett kallt år är väder: det varierar alltid. Klimatet är medelvärdet över ungefär 30 år, och det steg från ${dec(data.m1)} till ${dec(data.m2)} °C.`).show(stage, ctx);
    } };
  const wx = ([s, bin, why]) => sortTask('Väder eller klimat? Dra kortet till rätt låda – eller tryck på lådan.', s, WX_BINS, bin, why);
  const idea = (r) => pickTask(r[0], r.slice(1, 5), r[5], { retry: () => idea(r) });
  const v = shuffle(WX.filter((c) => c[1] === 'vader')); const k = shuffle(WX.filter((c) => c[1] === 'klimat'));
  round('vader', [explore, ...shuffle([v[0], k[0], pick1([v[1], k[1]])]).map(wx), trend, cold, idea(pick1(WX_IDEAS))]);
}

// ================= Station 4: consequences around the world =================
const CHAINS = [ // the links, a link that does not belong, why
  [['Mer växthusgaser i luften', 'Varmare luft och hav', 'Is på land smälter och varmt havsvatten utvidgas', 'Havsnivån stiger', 'Fler översvämningar vid låglänta kuster'], 'Ozonhålet växer',
    'Havet har stigit ungefär 20 cm sedan 1900, och det går allt snabbare. Det beror både på smältande glaciärer och inlandsisar och på att varmt vatten tar större plats.'],
  [['Det blir varmare i Arktis', 'Havsisen smälter', 'Mörkt hav tar upp mer solljus än vit is', 'Det blir ännu varmare'], 'Det börjar snöa mer på Sahara',
    'Det här är en förstärkande återkoppling: uppvärmningen sätter igång något som ger ännu mer uppvärmning. Arktis blir varmare mycket snabbare än jorden i genomsnitt.'],
  [['Luften blir varmare', 'Varm luft kan hålla mer vattenånga', 'Skyfallen blir kraftigare när det väl regnar', 'Gator och källare översvämmas'], 'Molnen försvinner helt',
    'För varje grad varmare kan luften hålla ungefär 7 % mer vattenånga. Därför blir kraftiga skyfall vanligare – även där det i övrigt blir torrare.'],
  [['Mer koldioxid i luften', 'Havet tar upp en del av koldioxiden', 'Havet blir surare', 'Koraller och musslor får svårare att bygga kalkskal'], 'Havet blir sötare',
    'Koldioxid som löses i vatten bildar kolsyra. Havet har blivit märkbart surare sedan 1800-talet, och kalk löses lättare i surare vatten.'],
];
const REGIONS = { arktis: ['Arktis', 'runt Nordpolen'], kust: ['Låglänta kuster', 't.ex. Bangladesh'], oar: ['Låga öar', 'i Stilla havet'], rev: ['Korallrev', 't.ex. Australien'],
  glaciar: ['Bergens glaciärer', 'Himalaya, Anderna'], medel: ['Medelhavsområdet', 'Sydeuropa'], sverige: ['Sverige', ''] };
const AVOID = { kust: ['oar'], oar: ['kust'], glaciar: ['sverige'], sverige: ['glaciar', 'arktis'], arktis: ['sverige'] };
const EFFECTS = [
  ['Havsisen runt Nordpolen är på sensommaren mycket mindre än när satellitmätningarna började 1979.', 'arktis', 'Arktis värms upp snabbare än resten av jorden, och havsisen på sensommaren har krympt kraftigt.'],
  ['Isbjörnar jagar säl från havsisen – när isen försvinner tidigt blir jakten svårare.', 'arktis', 'Isbjörnar behöver havsis att jaga från. Kortare issäsong ger mindre mat.'],
  ['Saltvatten tränger in i risfält och brunnar i ett stort, platt floddelta.', 'kust', 'I låglänta deltan som Bangladesh når högre hav och stormfloder långt in över land.'],
  ['Hela länder ligger bara några meter över havet – stigande hav hotar mark och dricksvatten.', 'oar', 'Ö-nationer som Tuvalu och Kiribati består av låga korallöar. Där är havsnivån en fråga om landets framtid.'],
  ['Varmare vatten får koraller att blekas, och många dör om värmen håller i sig.', 'rev', 'Korallblekning sker när vattnet är för varmt länge. Stora barriärrevet har drabbats flera gånger de senaste åren.'],
  ['Isen krymper, och på sikt får floderna mindre smältvatten på sommaren – vatten som hundratals miljoner människor använder.', 'glaciar', 'Glaciärerna i Himalaya och Anderna fungerar som vattentorn för stora floder. När de krymper ändras vattentillgången.'],
  ['Torka, värmeböljor och skogsbränder blir vanligare under de redan torra somrarna.', 'medel', 'Medelhavsområdet blir både varmare och torrare – ett av de områden där det märks tydligast.'],
  ['Vintrarna i söder har blivit kortare med mindre snö, och växtsäsongen har blivit längre.', 'sverige', 'I Sverige har medeltemperaturen ökat mer än i världen som helhet. Klimatet blir mildare och blötare, men skyfall och torra somrar ger också problem.'],
];
const VARLD_IDEAS = [
  ['Vilka drabbas ofta hårdast av klimatförändringarna?', 'Människor med små resurser att skydda sig – ofta i länder som släppt ut lite', 'Bara människor i rika länder', 'Ingen – det drabbar bara djur', 'Bara de som bor nära Nordpolen', 'Det är lättare att bygga vallar, byta gröda eller flytta med pengar. Därför är rättvisa en stor fråga i klimatarbetet.'],
  ['Varför stiger havsnivån när det blir varmare?', 'Is på land smälter och varmare vatten tar större plats', 'Bara för att havsisen som flyter smälter', 'För att det regnar mer', 'För att månen drar hårdare', 'Is som redan flyter höjer nästan inte havet när den smälter. Glaciärer och inlandsisar på land gör det, och varmt vatten utvidgas.'],
  ['Vad menas med en förstärkande återkoppling?', 'En förändring som sätter igång något som gör förändringen ännu större', 'Att forskare granskar varandras resultat', 'Att klimatet alltid återställer sig själv', 'En väderprognos', 'Exempel: isen smälter → mörkt hav tar upp mer solljus → ännu varmare → mer is smälter.'],
  ['Kan växter och djur flytta när det blir varmare?', 'Många flyttar norrut eller högre upp – men inte alla hinner', 'Nej, ingen art kan flytta', 'Ja, alla klarar det utan problem', 'Bara fåglar påverkas', 'Många arter har flyttat sina utbredningsområden mot polerna. Arter som inte kan flytta snabbt nog, som koraller, får det svårt. Biologisk mångfald står på spel.'],
];
const PERSPECTIVES = [ // whose view, and a question with no single right answer
  ['En familj i ett floddelta i Bangladesh, en skidort i Alperna och en bonde i Skåne.', 'Vem av dem märker klimatförändringarna först – och hur? Vem har lättast att skydda sig, och varför?'],
  ['Ö-nationer som Tuvalu och Kiribati har släppt ut mycket lite växthusgaser, men stigande hav hotar hela länderna.', 'Vad är rättvist att länder med stora utsläpp gör? Ge ett skäl för ditt svar.'],
  ['Renskötare i norra Sverige berättar att regn på snö kan frysa till ett hårt islager, så att renarna inte kommer åt laven under snön.', 'Hur kan en förändring i klimatet påverka ett helt sätt att leva? Vilka fler exempel kan ni komma på?'],
  ['Två elever läser samma nyhet om en värmebölja. Den ena säger: "Det är klimatförändringarna." Den andra: "Det har alltid funnits varma somrar."', 'Vem har rätt – eller har båda delvis rätt? Vad skulle ni vilja veta för att avgöra det?'],
];
function startVarld() {
  const [links, extra, why] = pick1(CHAINS);
  const chain = orderTask('Bygg kedjan från orsak till konsekvens: tryck stegen i rätt ordning. Ett kort hör inte hit.', links, why, { distractor: extra });
  chain.retry = () => orderTask('En gång till – samma kedja i rätt ordning:', links, links.join(' → ') + '.');
  const region = ([s, key, why]) => {
    const others = shuffle(Object.keys(REGIONS).filter((k) => k !== key && !(AVOID[key] || []).includes(k))).slice(0, 2);
    const bins = Object.fromEntries(shuffle([key, ...others]).map((k) => [k, REGIONS[k]]));
    return sortTask('Var i världen händer det här? Dra kortet till rätt plats – eller tryck på den.', s, bins, key, why);
  };
  const idea = (r) => pickTask(r[0], r.slice(1, 5), r[5], { retry: () => idea(r) });
  const eff = shuffle(EFFECTS).filter((e, k, a) => a.findIndex((f) => f[1] === e[1]) === k).slice(0, 4);
  const [who, q] = pick1(PERSPECTIVES);
  const talk = freeTask('<b>Olika perspektiv.</b> Diskutera med en kompis eller klassen – det finns inget enda rätt svar:', (stage) => stage.insertAdjacentHTML('beforeend', `<p class="discuss">${who}<br><b>${q}</b></p>`), 'Vi har pratat – visa resultatet');
  talk.label = 'diskutera';
  round('varld', [chain, ...eff.map(region), idea(pick1(VARLD_IDEAS)), talk]);
}

// ================= Station 5: what makes a difference =================
const COMPARE = [ // lower, icon, higher, icon, why
  ['Tåg Stockholm–Göteborg', '🚆', 'Flyg Stockholm–Göteborg', '✈️', 'Tågen i Sverige går på el som nästan helt kommer från vatten-, kärn- och vindkraft. Flyget bränner fotogen – utsläppen per resenär blir många gånger större.'],
  ['En bönburgare', '🌱', 'En nötköttsburgare', '🍔', 'Kor rapar ut metan när de idisslar och äter mycket foder. Nötkött har bland de största utsläppen per kilo av all mat; baljväxter har bland de minsta.'],
  ['Kyckling till middag', '🍗', 'Nötkött till middag', '🥩', 'Kycklingar idisslar inte och växer på mindre foder, så utsläppen per kilo är mycket lägre än för nötkött.'],
  ['Cykla 3 km till skolan', '🚲', 'Bli skjutsad i en bensinbil', '🚗', 'Cykeln drivs av dina muskler. Bensinbilen släpper ut koldioxid för varje kilometer.'],
  ['Använda samma mobil ett år till', '📱', 'Köpa en ny mobil', '📦', 'Det mesta av en mobils klimatpåverkan uppstår när den tillverkas. Ju längre den används, desto mindre blir utsläppen per år.'],
  ['Köpa jackan second hand', '♻️', 'Köpa en helt ny jacka', '🧥', 'En ny jacka kräver nytt material, tillverkning och transport. Den begagnade är redan gjord.'],
  ['Äta upp maten', '🍽️', 'Slänga maten som blev över', '🗑️', 'Mat som slängs har redan gett utsläpp när den odlades, förädlades och transporterades – i onödan.'],
  ['En elbil som laddas med svensk el', '🔌', 'En likadan bensinbil', '⛽', 'Batteriet ger utsläpp när det tillverkas, men med svensk el blir elbilens utsläpp under hela livet lägre än bensinbilens.'],
];
const WHO = [
  ['Ta tåget i stället för flyget på semestern.', 'jag'], ['Laga cykeln i stället för att köpa en ny.', 'jag'], ['Äta vegetariskt några dagar i veckan.', 'jag'],
  ['Bygga cykelbanor och bättre kollektivtrafik.', 'land'], ['Ha en skatt på koldioxid – Sverige har haft en sedan 1991.', 'land'], ['Bygga ut vindkraft och elnät.', 'land'],
  ['Parisavtalet 2015: nästan alla världens länder enas om att hålla uppvärmningen väl under 2 °C.', 'varld'], ['FN:s klimatmöte, där världens länder förhandlar varje år.', 'varld'], ['EU:s gemensamma regler för hur mycket nya bilar får släppa ut.', 'varld'],
];
const WHO_BINS = { jag: ['Du själv', 'egna val'], land: ['Kommun eller land', 'beslut i samhället'], varld: ['Länder tillsammans', 'avtal mellan länder'] };
const WHO_WHY = { jag: 'Det här är ett val en person eller familj kan göra själv.', land: 'Det här bestäms av politiker i en kommun eller i riksdagen och regeringen.', varld: 'Det här kräver att många länder kommer överens.' };
const GORA_IDEAS = [
  ['Ozonhålet – är det orsaken till den globala uppvärmningen?', 'Nej, det är två olika problem', 'Ja, värmen kommer in genom hålet', 'Ja, kyla läcker ut genom hålet', 'Ozonlagret finns inte på riktigt', 'Ozonlagret skyddar mot UV-strålning. Gaserna som skadade det förbjöds i Montrealprotokollet 1987, och ozonlagret håller på att återhämta sig – ett exempel på att länder kan lösa ett globalt miljöproblem tillsammans.'],
  ['Varifrån kommer det mesta av Sveriges el?', 'Vattenkraft, kärnkraft och vindkraft', 'Kolkraftverk', 'Oljekraftverk', 'Solceller på hustak', 'Sveriges el är nästan helt fossilfri. Därför ger ett eltåg eller en elbil i Sverige låga utsläpp när de körs.'],
  ['Vad är förnybar energi?', 'Energi från källor som inte tar slut, som sol, vind och vatten', 'Energi från olja som hittats nyligen', 'All energi som är billig', 'Energi från stenkol', 'Kol, olja och fossilgas tar slut och släpper ut kol som legat lagrat i miljontals år.'],
  ['Vad lovade länderna i Parisavtalet 2015?', 'Att hålla uppvärmningen väl under 2 °C och sträva mot 1,5 °C', 'Att sluta använda all energi', 'Att bara rika länder ska minska', 'Att plantera ett träd per person', 'Varje land lämnar in egna planer för att minska utsläppen och ska skärpa dem efter hand.'],
];
const DISCUSS = [
  'Vad är lättast för dig att ändra – och vad måste bestämmas av politiker eller företag? Varför?',
  'Är det rättvist att länder som släppt ut minst ofta drabbas mest? Vad borde rika länder göra?',
  'Vad skulle göra det enklare för en familj att välja tåg, cykel eller vegetariskt? Ge ett exempel.',
  'Vilket val i den här stationen förvånade dig mest – och varför?',
];
function compareTask([lo, li, hi, hiIcon, why]) {
  return { text: 'Vilket av de två ger <b>minst</b> utsläpp av växthusgaser? Tryck på det.', retry: () => compareTask([lo, li, hi, hiIcon, why]),
    show(stage, { answer }) {
      const box = document.createElement('div'); box.className = 'vs'; stage.append(box);
      for (const [t, ic, ok] of shuffle([[lo, li, true], [hi, hiIcon, false]])) {
        const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span class="big" aria-hidden="true">${ic}</span><span>${t}</span>`; b.dataset.right = ok ? '1' : '';
        b.onclick = () => { if (box.dataset.done) return; box.dataset.done = '1';
          for (const c of box.children) { c.disabled = true; c.classList.add(c.dataset.right ? 'right' : 'wrong'); }
          answer(ok, why); };
        box.append(b);
      }
    } };
}
function startGora() {
  const who = ([s, bin]) => sortTask('Vem kan göra det här? Dra kortet till rätt låda – eller tryck på lådan.', s, WHO_BINS, bin, WHO_WHY[bin]);
  const idea = (r) => pickTask(r[0], r.slice(1, 5), r[5], { retry: () => idea(r) });
  const talk = freeTask(`<b>Diskutera</b> med en kompis eller klassen – det finns inget rätt svar:`, (stage) => stage.insertAdjacentHTML('beforeend', `<p class="discuss">${pick1(DISCUSS)}</p>`), 'Vi har pratat – visa resultatet');
  talk.label = 'diskutera';
  const levels = shuffle(['jag', 'land', 'varld']).slice(0, 2).map((k) => pick1(WHO.filter((w) => w[1] === k)));
  round('gora', [...shuffle(COMPARE).slice(0, 3).map(compareTask), ...levels.map(who), idea(pick1(GORA_IDEAS)), talk]);
}

// ================= The final quiz =================
const BANK = [ // question, right, three wrong, why
  ['Vad är skillnaden mellan väder och klimat?', 'Väder är hur det är nu, klimat är genomsnittet över många år', 'Det är samma sak', 'Klimat gäller bara temperaturen', 'Väder gäller bara regn', 'Ett vanligt mått på klimat är medelvärdet under 30 år.'],
  ['Utan växthuseffekten – ungefär vilken medeltemperatur skulle jorden ha?', 'Ungefär −18 °C', 'Ungefär 0 °C', 'Ungefär 15 °C', 'Ungefär 40 °C', 'Den naturliga växthuseffekten höjer medeltemperaturen till ungefär 14–15 °C.'],
  ['Vilken av de här är en växthusgas?', 'Metan', 'Kväve', 'Syre', 'Argon', 'Metan kommer bland annat från idisslande djur, risodlingar, soptippar och läckor vid gasutvinning.'],
  ['Hur mycket koldioxid fanns i luften före industrialiseringen?', 'Ungefär 280 ppm', 'Ungefär 28 ppm', 'Ungefär 420 ppm', 'Ungefär 2 800 ppm', 'I dag är halten över 420 ppm – ungefär hälften mer.'],
  ['Vad gör en växt med koldioxid?', 'Tar upp den i fotosyntesen och bygger socker', 'Andas ut den på dagen i stället för syre', 'Gör om den till metan', 'Ingenting', 'Fotosyntes: koldioxid + vatten + ljusenergi → socker + syre.'],
  ['Vad bildas när du förbränner ved, bensin eller fett i kroppen?', 'Koldioxid och vatten', 'Syre och kväve', 'Bara aska', 'Ozon', 'Både förbränning och cellandning gör om kolföreningar till koldioxid och vatten och frigör energi.'],
  ['Varför kallas kol, olja och fossilgas för fossila bränslen?', 'De bildades av växter och djur för miljontals år sedan', 'De innehåller dinosaurieben', 'De finns bara i museer', 'De tar aldrig slut', 'Kolet har legat lagrat i berggrunden i miljontals år – det är därför det ökar halten i luften när vi eldar det.'],
  ['Ungefär hur mycket varmare har jorden blivit sedan slutet av 1800-talet?', 'Drygt 1 °C', 'Ungefär 0,01 °C', 'Ungefär 10 °C', 'Inte alls', 'Det låter lite, men det är ett medelvärde för hela jorden, och över land och i Arktis är ökningen större.'],
  ['Varför blir Arktis varmare snabbare än resten av jorden?', 'Is och snö smälter, och mörkare mark och hav tar upp mer solljus', 'Arktis ligger närmare solen', 'Det finns fler bilar i Arktis', 'Ozonhålet ligger där', 'Det kallas en förstärkande återkoppling.'],
  ['Vilket stämmer om havsisen som flyter i Arktis?', 'Den höjer nästan inte havsnivån när den smälter', 'Den höjer havet flera meter när den smälter', 'Den finns inte', 'Den består av sötvatten från floder', 'Is som redan flyter tränger undan lika mycket vatten som den själv blir. Det är isen på land som höjer havet.'],
  ['Vad händer med korallrev när havet blir för varmt för länge?', 'Korallerna bleks och kan dö', 'De växer snabbare', 'De blir röda', 'Ingenting', 'Koraller lever ihop med små alger som ger dem färg och näring. I för varmt vatten stöter korallen bort algerna.'],
  ['Vad kallas det när havet blir surare av koldioxid?', 'Havsförsurning', 'Övergödning', 'Ozonnedbrytning', 'Erosion', 'Koldioxid + vatten bildar kolsyra. Det gör det svårare för djur att bygga kalkskal.'],
  ['Vilket transportsätt ger minst utsläpp per person mellan Stockholm och Göteborg?', 'Tåg', 'Flyg', 'Bil med en person', 'Alla är lika', 'Svenska tåg går på el som nästan helt är fossilfri.'],
  ['Vilket av de här livsmedlen har störst klimatpåverkan per kilo?', 'Nötkött', 'Bönor', 'Potatis', 'Havregryn', 'Nötkreatur idisslar och rapar ut metan, och de behöver mycket foder och mark.'],
  ['Vad betyder "förnybar energi"?', 'Energi från källor som inte tar slut, som sol, vind och vatten', 'Energi som är gratis', 'Energi från ny olja', 'Energi från kärnkraft och kol', 'Vind, sol, vattenkraft och bioenergi förnyas hela tiden.'],
  ['Vad kom länderna överens om i Parisavtalet 2015?', 'Att hålla uppvärmningen väl under 2 °C', 'Att förbjuda alla bilar', 'Att stoppa all handel', 'Att bara Europa ska minska utsläppen', 'Länderna ska också sträva efter att stanna vid 1,5 °C.'],
  ['Varför är det svårt att sluta släppa ut koldioxid snabbt?', 'Mycket av energin i världen kommer fortfarande från fossila bränslen', 'Koldioxid behövs för att andas', 'Ingen vet var utsläppen kommer ifrån', 'Det går inte att göra el på annat sätt', 'Transporter, industri och el bygger fortfarande till stor del på kol, olja och fossilgas – det tar tid att bygga om.'],
  ['Vilket påstående är ett exempel på klimat?', 'Det brukar vara torrt i Sahara', 'Det regnar i Lund i dag', 'Det blåser storm i helgen', 'Det var 30 grader i går', '"Brukar" beskriver ett mönster över lång tid – klimat.'],
  ['Hur länge stannar ett tillskott av koldioxid i luften?', 'En stor del stannar i hundratals år eller längre', 'Några dagar', 'Ungefär en vecka', 'Den försvinner på natten', 'Därför räknas utsläppen ihop över tid: det är den sammanlagda mängden som styr uppvärmningen.'],
  ['Vad tar upp ungefär en fjärdedel av människans koldioxidutsläpp?', 'Haven', 'Ozonlagret', 'Molnen', 'Månen', 'Haven bromsar uppvärmningen, men blir surare av det.'],
  ['Varför kan kraftiga skyfall bli vanligare när det blir varmare?', 'Varm luft kan hålla mer vattenånga', 'Molnen sjunker', 'Havet blir saltare', 'Solen lyser mindre', 'Ungefär 7 % mer vattenånga per grad – mer vatten som kan falla på en gång.'],
  ['Vilket är ett exempel på ett beslut på samhällsnivå?', 'En skatt på koldioxid', 'Att du cyklar till skolan', 'Att du äter upp maten', 'Att du lagar dina skor', 'Sverige har haft koldioxidskatt sedan 1991. Den gör det dyrare att släppa ut.'],
  ['Kan ett enda kallt år bevisa att klimatet inte blir varmare?', 'Nej – klimat är genomsnittet över många år', 'Ja, ett kallt år räcker', 'Ja, om det är i Sverige', 'Ja, om det snöar i maj', 'Vädret varierar alltid. Trenden syns i 30-årsmedel och i mätningar över hela jorden.'],
  ['Hur vet forskare hur mycket koldioxid luften innehöll för tusentals år sedan?', 'De mäter luftbubblor som stängts in i gammal is', 'De gissar', 'De läser gamla tidningar', 'De mäter i dag och räknar baklänges', 'Inlandsisen på Antarktis och Grönland har stängt in luft från hundratusentals år.'],
  ['Vad är en ekosystemtjänst kopplad till klimatet?', 'Skogar och hav tar upp koldioxid ur luften', 'Fåglar flyger söderut', 'Vinden blåser', 'Stenar ligger stilla', 'Naturen gör saker vi har nytta av gratis – som att lagra kol och rena vatten. Det är en anledning att skydda den biologiska mångfalden.'],
];
const COMBO = [ // questions that need two stations at once
  ['Isen i Arktis smälter. Vilken kedja stämmer?', 'Mindre vit is → mer solljus tas upp av mörkt hav → ännu varmare', 'Mindre is → mer solljus studsar ut i rymden → svalare', 'Mindre is → ozonhålet växer → varmare', 'Mindre is → havet blir sötare → kallare', 'Is reflekterar mycket solljus, mörkt hav tar upp det. Det är en förstärkande återkoppling – strålningsbalansen och följderna hänger ihop.'],
  ['Samma år som koldioxidhalten når ett nytt rekord blir vintern ovanligt kall i Sverige. Hur hänger det ihop?', 'Det motsäger inget – ett år på en plats är väder, koldioxiden påverkar klimatet över lång tid', 'Koldioxid gör vintrarna kallare', 'Rekordet måste vara fel', 'Kylan tar bort koldioxiden', 'Klimat är medelvärden över ungefär 30 år och över hela jorden. Ett kallt år kan alltid hända.'],
  ['Mer koldioxid i luften gör både jorden varmare och havet surare. Varför?', 'Koldioxid tar upp värmestrålning i luften och bildar kolsyra när den löses i havet', 'Koldioxid gör hål i ozonlagret', 'Koldioxid stoppar solljuset', 'Varmt vatten är alltid surt', 'Samma gas, två följder: i luften förstärker den växthuseffekten, i havet blir den kolsyra.'],
  ['Varför ger ett tåg på svensk el mindre utsläpp än ett flyg?', 'Elen kommer mest från vatten-, kärn- och vindkraft, så inget fossilt kol förbränns', 'Tåg går långsammare', 'Tåget har fler fönster', 'Flyget flyger ovanför växthusgaserna', 'Flygbränsle är fossilt kol som legat lagrat i miljontals år. Svensk el är nästan helt fossilfri.'],
];
function startQuiz() {
  const one = (r) => pickTask(r[0], r.slice(1, 5), r[5], { retry: () => one(r) });
  round('quiz', [...shuffle(BANK).slice(0, 6), ...shuffle(COMBO).slice(0, 2)].map(one));
}
showKlar();
