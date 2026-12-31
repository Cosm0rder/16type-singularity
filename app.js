{
const D = DATA, C = window.CONFIG, R = C.root, app = document.getElementById('app');
const img = (n, cls = 'st', alt = '') => `<img class="${cls}" src="${R}img/${n}.webp" alt="${alt}">`;
const to = h => R ? `${R}${h ? '#' + h : ''}` : `#${h}`;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const motif = q => `<svg viewBox="0 200 1080 1160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${D.motif[q]}</svg>`;
const xIcon = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"/></svg>';
const shareUrl = k => C.site ? (C.artifact && C.site.includes('claude.ai') ? `${C.site}#${k}` : `${C.site}/t/${k}/`) : location.href.split('#')[0];
const tweet = k => `https://x.com/intent/tweet?text=${encodeURIComponent(D.shareText(k))}&url=${encodeURIComponent(shareUrl(k))}`;
const map = me => `<nav class="map" aria-label="16タイプ">${D.map.map((k, i) => { const t = D.types[k]; return `<a href="#${k}" class="${t.q}${(i + (i >> 2)) % 2 ? ' alt' : ''}${k === me ? ' me' : ''}">${img(k)}<span>${t.name}</span></a>`; }).join('')}</nav>`;

function top() {
  document.title = D.title;
  const T = (y, s, t) => `<text x="540" y="${y}" font-size="${s}">${t}</text>`;
  app.innerHTML = `<section class="top">
<div class="pair">${img('gashorin')}${img('cosmorin')}</div>
<div><h1 aria-label="${D.title}"><svg viewBox="0 0 1080 480" aria-hidden="true"><g font-family="Dela" text-anchor="middle" fill="#17102e" stroke="#fff" stroke-width="44" stroke-linejoin="round" paint-order="stroke">${T(140, 150, '16type')}${T(290, 126, 'シンギュラリティ')}${T(448, 150, '診断')}</g></svg></h1>
<div class="go"><a class="btn" href="#quiz">診断スタート</a><br><p>AI時代、きみは何リン？ 12問・約1分</p></div></div>
<div class="pair">${img('nukumorin')}${img('nesoberin')}</div></section>
<div class="head"><h2>まずは4タイプ</h2><p>「AIが社会を変えると思うか」と「上を目指したいか」で分かれます。</p></div>
<div class="four">${['gasho', 'cosmo', 'nukumo', 'nesobe'].map(q => `<a href="#${D.quads[q].rep}" class="${q}">${img(D.quads[q].rep)}<h3>${D.quads[q].name}</h3><p>${D.quads[q].line}</p></a>`).join('')}</div>
<div class="head"><h2>さらに16タイプ</h2><p>「資本」と「時間の自由」で、4つずつに分かれます。</p></div>${map()}
<div class="cta"><h2>きみは何リン？</h2><a class="btn ink" href="#quiz">診断スタート</a></div>`;
}

let ans = [];
const RUN = ['nukumorin', 'nesoberin', 'gashorin', 'cosmorin'];
function quiz() {
  const saved = store.get('sg16-quiz');
  ans = Array.isArray(saved) && saved.length < D.questions.length ? saved : [];
  ask(ans.length);
}
function ask(i, was) {
  const [, , q] = D.questions[i], pct = i / D.questions.length * 100;
  document.title = `Q${i + 1} ${D.title}`;
  app.innerHTML = `<section class="quiz"><div class="in"><div class="bar" role="progressbar" aria-label="進みぐあい" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${i}"><i style="width:${Math.max(pct, 4)}%"></i><img class="st" src="${R}img/${RUN[Math.floor(i / 3)]}.webp" alt="" style="left:${Math.max(pct, 4)}%"></div>
<p class="n d">Q${i + 1}<small>/ ${D.questions.length}</small></p><h1>${q}</h1>
<div class="ans">${D.answers.map(([t, v]) => `<button type="button" data-v="${v}"${v === was ? ' class="on"' : ''}>${t}</button>`).join('')}</div>
<button type="button" class="back">${i ? '1つもどる' : 'トップにもどる'}</button></div></section>`;
  scrollTo(0, 0); app.focus({ preventScroll: true });
  app.querySelector('.ans').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    ans[i] = +b.dataset.v; ans.length = i + 1;
    if (ans.length < D.questions.length) { store.set('sg16-quiz', ans); ask(i + 1); } else finish();
  };
  app.querySelector('.back').onclick = () => { if (!i) { location.hash = ''; return; } const w = ans[i - 1]; ans.length = i - 1; store.set('sg16-quiz', ans); ask(i - 1, w); };
}
function finish() {
  const s = { pill: 0, rise: 0, cap: 0, time: 0 };
  D.questions.forEach(([a, dir], i) => { s[a] += dir * ans[i]; });
  const on = a => +(s[a] > 0), type = D.find(on('pill'), on('rise'), on('cap'), on('time'));
  store.set('sg16-quiz', []); mine = { type, s }; store.set('sg16-result', mine);
  app.innerHTML = `<section class="wait"><img class="st" src="${R}img/cosmorin.webp" alt=""><h1>診断中…</h1></section>`;
  const im = app.querySelector('img'); let n = 0;
  const tick = setInterval(() => { im.src = `${R}img/${D.map[(n++ * 5) % 16]}.webp`; }, 110);
  setTimeout(() => { clearInterval(tick); location.hash = type; }, 1500);
}

let mine = store.get('sg16-result');
function result(k) {
  const t = D.types[k], q = D.quads[t.q], own = mine && mine.type === k, v = { pill: q.pill, rise: q.rise, cap: t.cap, time: t.time };
  document.title = `${q.name}の中の${t.name}｜${D.title}`;
  const bars = Object.entries(D.axes).map(([a, x]) => {
    const p = own ? Math.round(50 + Math.abs(mine.s[a]) / 9 * 50) : 100;
    return `<div><p><span>${x.name}</span><b>${v[a] ? x.hi : x.lo}${own ? ` ${p}%` : ''}</b></p>${own ? `<div class="t"><i class="${v[a] ? '' : 'lo'}" style="width:${p}%;${v[a] ? 'right' : 'left'}:0"></i></div>` : ''}</div>`;
  }).join('');
  const flips = Object.keys(D.axes).map(a => {
    const w = { ...v, [a]: 1 - v[a] }, n = D.find(w.pill, w.rise, w.cap, w.time), y = D.types[n];
    return [v[a], `<a href="#${n}" class="${y.q}"><p>${v[a] ? D.axes[a].down : D.axes[a].up}</p>${img(n)}<h3>${y.name}</h3></a>`];
  }).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
  const shareBox = own && `<div class="share"><a class="btn x" data-post href="${tweet(k)}" target="_blank" rel="noopener">${xIcon}<span>結果をポストする</span></a><p class="hint">リンクに結果の画像が表示されます。</p>`;
  app.innerHTML = `<section class="res ${t.q}">${motif(t.q)}<div class="in">
<p class="you">${own ? 'あなたは<br>' : ''}<b>${q.name}</b> の中の</p><h1 class="${t.name.length > 5 ? 'l' : ''}">${t.name}</h1>
${img(k, 'st', t.name)}<div><p class="line">${t.line}</p>
${own ? `${shareBox}<div class="row"><button type="button" class="btn white" data-copy>文章をコピー</button><a class="btn white" href="${to('quiz')}">もう一回</a></div></div>` : `<div class="share"><a class="btn" href="${to('quiz')}">きみも診断する（約1分）</a></div>`}</div></div></section>
<section class="axes"><div class="wrap">${bars}</div></section>
<section class="about"><div class="wrap"><blockquote>「${t.quote}」</blockquote><p class="txt">${t.body}</p><h2>${t.name}あるある</h2><ul>${t.aru.map(a => `<li class="${t.q}">${a}</li>`).join('')}</ul></div></section>
<div class="head"><h2>あと1つ変わると…</h2><p>タイプは一生固定じゃありません。</p></div><div class="next">${flips}</div>
<div class="head"><h2>16タイプの中の${own ? 'あなた' : t.name}</h2></div>${map(k)}
<section class="card"><h2>結果カード</h2><p>画像を長押しすると保存できます。</p><img src="${R}card/${k}.jpg" width="1080" height="1350" loading="lazy" alt="${q.name}の中の${t.name}の結果カード">
${own ? `${shareBox}</div>` : ''}</section>
<div class="cta"><h2>${own ? '友だちは何リン？' : 'きみは何リン？'}</h2><a class="btn ink" href="${to('quiz')}">${own ? 'もう一回診断する' : '診断スタート'}</a></div>`;
  const cp = app.querySelector('[data-copy]');
  if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(D.shareText(k) + shareUrl(k)); cp.textContent = 'コピーしました'; } catch { cp.textContent = 'コピーできません'; } setTimeout(() => { cp.textContent = '文章をコピー'; }, 1800); };
  if (own && !C.artifact) withImage(k);
}

// Xの投稿リンクには画像を付けられないので、スマホでは共有メニューに画像と文章を渡す。
// 使えない端末では、投稿リンク＋画像カード（og:image）のままになる。
async function withImage(k) {
  if (!navigator.canShare || !matchMedia('(pointer:coarse)').matches) return;
  let data;
  try {
    const b = await (await fetch(`${R}card/${k}.jpg`)).blob();
    data = { files: [new File([b], `16type-${k}.jpg`, { type: 'image/jpeg' })], text: D.shareText(k) + shareUrl(k) };
    if (!navigator.canShare(data)) return;
  } catch { return; }
  app.querySelectorAll('[data-post]').forEach(a => {
    a.querySelector('span').textContent = '画像つきでポストする';
    a.nextElementSibling.innerHTML = `次の画面で「X」を選ぶと、画像と文章が入ります。<br><a href="${tweet(k)}" target="_blank" rel="noopener">Xが出ないときはこちら</a>`;
    a.onclick = e => {
      e.preventDefault();
      navigator.clipboard?.writeText(data.text).catch(() => {}); // アプリ側で文章が落ちても貼り付けられるように
      navigator.share(data).catch(x => { if (x.name !== 'AbortError') location.href = a.href; });
    };
  });
}

function route() {
  const h = location.hash.slice(1) || C.type || '';
  if (h === 'quiz') { if (R) { location.href = to('quiz'); return; } quiz(); } else if (D.types[h]) result(h); else top();
  scrollTo(0, 0);
}
document.getElementById('foot').innerHTML = `${D.noteUrl ? `<a href="${D.noteUrl}">くわしい解説を読む</a><br>` : ''}<a href="${R || '#'}">トップ</a><br>回答は送信されません。この端末の中だけで診断します。<br>MBTI®とは無関係の、遊びの独自診断です。`;
addEventListener('hashchange', route);
route();
}
