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
// 投稿の中身: 1タイプの結果 / 2人の相性
const post = (a, b) => {
  const dir = b ? `love/${D.pairId(a, b)}` : `t/${a}`, hash = b ? `love-${D.pairId(a, b)}` : a;
  const url = !C.site ? location.href.split('#')[0] : C.site.includes('claude.ai') ? `${C.site}#${hash}` : `${C.site}/${dir}/`;
  const text = b ? D.pairText(a, b) : D.shareText(a);
  return { url, text, img: b ? `${R}ogp/love/${D.pairId(a, b)}.jpg` : `${R}card/${a}.jpg`, file: `16type-${b ? D.pairId(a, b) : a}.jpg`,
    href: `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` };
};
const postBtn = (P, label) => `<a class="btn x" data-post href="${P.href}" target="_blank" rel="noopener">${xIcon}<span>${label}をポストする</span></a><p class="hint">リンクに${label}の画像が表示されます。</p>`;
const loveTo = k => `#love${k ? '-' + k : ''}`;
const duo = (a, b, title) => { const p = D.pair(a, b); return `<a class="duo" href="${loveTo(`${a}-${b}`)}"><span class="${D.types[a].q}">${img(a)}</span><span class="${D.types[b].q}">${img(b)}</span><p>${title}<b>${p.score}%</b></p></a>`; };
const heart = '<svg class="heart" viewBox="-100 -90 200 180" aria-hidden="true"><path d="M0 82C-120 10-92-82-36-82-14-82 0-62 0-52 0-62 14-82 36-82 92-82 120 10 0 82z" fill="#e5301a" stroke="#fff" stroke-width="12" stroke-linejoin="round"/></svg>';
const map = (me, href = k => '#' + k, badge = () => '') => `<nav class="map" aria-label="16タイプ">${D.map.map((k, i) => { const t = D.types[k]; return `<a href="${href(k)}" class="${t.q}${(i + (i >> 2)) % 2 ? ' alt' : ''}${k === me ? ' me' : ''}">${img(k)}<span>${t.name}</span>${badge(k)}</a>`; }).join('')}</nav>`;

function top() {
  document.title = D.title;
  const T = (y, s, t) => `<text x="540" y="${y}" font-size="${s}">${t}</text>`;
  app.innerHTML = `<section class="top">
<div class="pair">${img('gashorin')}${img('cosmorin')}</div>
<div><h1 aria-label="${D.title}"><svg viewBox="0 0 1080 480" aria-hidden="true"><g font-family="Dela" text-anchor="middle" fill="#17102e" stroke="#fff" stroke-width="44" stroke-linejoin="round" paint-order="stroke">${T(140, 150, '16type')}${T(290, 126, 'シンギュラリティ')}${T(448, 150, '診断')}</g></svg></h1>
<div class="go"><a class="btn" href="#quiz">診断スタート</a><br><p>AI時代、きみは何リン？ ${D.questions.length}問・約1分</p></div></div>
<div class="pair">${img('nukumorin')}${img('nesoberin')}</div></section>
<div class="head"><h2>まずは4タイプ</h2><p>「AIが社会を変えると思うか」と「自分を進化させつづけたいか」で分かれます。</p></div>
<div class="four">${['gasho', 'cosmo', 'nukumo', 'nesobe'].map(q => `<a href="#${D.quads[q].rep}" class="${q}">${img(D.quads[q].rep)}<h3>${D.quads[q].name}</h3><p>${D.quads[q].line}</p></a>`).join('')}</div>
<div class="head"><h2>さらに16タイプ</h2><p>「資本」と「時間の自由」で、4つずつに分かれます。</p></div>${map()}
<a class="lovead" href="${loveTo(mine && mine.type)}"><span>${img('gyusararin')}${heart}${img('nukumorin')}</span><h2>リンリン相性診断</h2><p>大局観の差で、恋はどうなる？</p><i class="btn ink">相性を見る</i></a>
<div class="cta"><h2>きみは何リン？</h2><a class="btn ink" href="#quiz">診断スタート</a></div>`;
}

let mine = store.get('sg16-result');
let ans = [];
const SAVE = 'sg16-quiz' + [...D.questions.join()].reduce((h, c) => (h * 31 + c.charCodeAt()) >>> 0, 7).toString(36); // 質問が変わったら、途中の回答は引きつがない
const RUN = ['nukumorin', 'nesoberin', 'gashorin', 'cosmorin'];
function quiz() {
  const saved = store.get(SAVE);
  ans = Array.isArray(saved) && saved.length < D.questions.length ? saved : [];
  ask(ans.length);
}
function ask(i, was) {
  const [, , q] = D.questions[i], pct = i / D.questions.length * 100;
  document.title = `Q${i + 1} ${D.title}`;
  app.innerHTML = `<section class="quiz"><div class="in"><div class="bar" role="progressbar" aria-label="進みぐあい" aria-valuemin="0" aria-valuemax="${D.questions.length}" aria-valuenow="${i}"><i style="width:${Math.max(pct, 4)}%"></i><img class="st" src="${R}img/${RUN[Math.floor(i / D.questions.length * 4)]}.webp" alt="" style="left:${Math.max(pct, 4)}%"></div>
<p class="n d">Q${i + 1}<small>/ ${D.questions.length}</small></p><h1>${q}</h1>
<div class="ans">${D.answers.map(([t, v]) => `<button type="button" data-v="${v}"${v === was ? ' class="on"' : ''}>${t}</button>`).join('')}</div>
<button type="button" class="back">${i ? '1つもどる' : 'トップにもどる'}</button></div></section>`;
  scrollTo(0, 0); app.focus({ preventScroll: true });
  app.querySelector('.ans').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    ans[i] = +b.dataset.v; ans.length = i + 1;
    if (ans.length < D.questions.length) { store.set(SAVE, ans); ask(i + 1); } else finish();
  };
  app.querySelector('.back').onclick = () => { if (!i) { location.hash = ''; return; } const w = ans[i - 1]; ans.length = i - 1; store.set(SAVE, ans); ask(i - 1, w); };
}
function finish() {
  const s = { pill: 0, rise: 0, cap: 0, time: 0 };
  D.questions.forEach(([a, dir], i) => { s[a] += dir * ans[i]; });
  const on = a => +(s[a] > 0), type = D.find(on('pill'), on('rise'), on('cap'), on('time'));
  store.set(SAVE, []); const max = {}; D.questions.forEach(([a]) => { max[a] = (max[a] || 0) + 3; });
  mine = { type, s, max }; store.set('sg16-result', mine);
  app.innerHTML = `<section class="wait"><img class="st" src="${R}img/cosmorin.webp" alt=""><h1>診断中…</h1></section>`;
  const im = app.querySelector('img'); let n = 0;
  const tick = setInterval(() => { im.src = `${R}img/${D.map[(n++ * 5) % 16]}.webp`; }, 110);
  setTimeout(() => { clearInterval(tick); location.hash = type; }, 1500);
}

function result(k) {
  const t = D.types[k], q = D.quads[t.q], own = mine && mine.type === k, v = { pill: q.pill, rise: q.rise, cap: t.cap, time: t.time };
  document.title = `${q.name}の中の${t.name}｜${D.title}`;
  const bars = Object.entries(D.axes).map(([a, x]) => {
    const p = own ? Math.round(50 + Math.abs(mine.s[a]) / (mine.max ? mine.max[a] : 9) * 50) : 100;
    return `<div><p><span>${x.name}</span><b>${v[a] ? x.hi : x.lo}${own ? ` ${p}%` : ''}</b></p>${own ? `<div class="t"><i class="${v[a] ? '' : 'lo'}" style="width:${p}%;${v[a] ? 'right' : 'left'}:0"></i></div>` : ''}</div>`;
  }).join('');
  const flips = Object.keys(D.axes).map(a => {
    const w = { ...v, [a]: 1 - v[a] }, n = D.find(w.pill, w.rise, w.cap, w.time), y = D.types[n];
    return [v[a], `<a href="#${n}" class="${y.q}"><p>${v[a] ? D.axes[a].down : D.axes[a].up}</p>${img(n)}<h3>${y.name}</h3></a>`];
  }).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('');
  const P = post(k), shareBox = own && `<div class="share">${postBtn(P, '結果')}`, from = store.get('sg16-from');
  // 恋の相性: 長つづき・ときめき・いちばん大変
  const others = D.map.filter(x => x !== k).map(x => [x, D.pair(k, x)]), best = f => others.reduce((m, x) => f(x[1]) > f(m[1]) ? x : m);
  const picks = [['長つづきNo.1', best(p => p.l * 100 + p.t)], ['ときめきNo.1', best(p => p.t * 100 + p.l)], ['いちばん試練', best(p => -p.score * 100 - p.l)]];
  const loveBox = `<div class="head"><h2>恋の相性</h2><p>大局観が近いほど長つづき、遠いほどときめきます。</p></div><div class="picks">${picks.map(([l, [x, p]], i) => `<a href="${loveTo(`${k}-${x}`)}" class="${D.types[x].q}${i === 1 ? ' alt' : ''}"><p>${l}</p>${img(x)}<h3>${D.types[x].name}</h3><b>${p.score}%</b></a>`).join('')}</div><div class="more"><a class="btn" href="${loveTo(k)}">16タイプ全員との相性を見る</a></div>`;
  app.innerHTML = `<section class="res ${t.q}">${motif(t.q)}<div class="in">
<p class="you">${own ? 'あなたは<br>' : ''}<b>${q.name}</b> の中の</p><h1 class="${t.name.length > 5 ? 'l' : ''}">${t.name}</h1>
${img(k, 'st', t.name)}<div><p class="line">${t.line}</p>
${own ? `${shareBox}<div class="row"><button type="button" class="btn white" data-copy>文章をコピー</button><a class="btn white" href="${to('quiz')}">もう一回</a></div></div>` : `<div class="share"><a class="btn" href="${to('quiz')}">${mine ? 'もう一回診断する' : 'きみも診断して相性を見る'}</a></div>`}</div></div></section>
${own && D.types[from] ? duo(k, from, `さっき見た${D.types[from].name}との相性は`) : !own && mine ? duo(mine.type, k, `あなた（${D.types[mine.type].name}）との相性は`) : ''}
<section class="axes"><div class="wrap">${bars}</div></section>
<section class="about"><div class="wrap"><blockquote>「${t.quote}」</blockquote><p class="txt">${t.body}</p><h2>${t.name}あるある</h2><ul>${t.aru.map(a => `<li class="${t.q}">${a}</li>`).join('')}</ul></div></section>
${loveBox}
<div class="head"><h2>あと1つ変わると…</h2><p>タイプは一生固定じゃありません。</p></div><div class="next">${flips}</div>
<div class="head"><h2>16タイプの中の${own ? 'あなた' : t.name}</h2></div>${map(k)}
<section class="card"><h2>結果カード</h2><p>画像を長押しすると保存できます。</p><img src="${R}card/${k}.jpg" width="1080" height="1350" loading="lazy" alt="${q.name}の中の${t.name}の結果カード">
${own ? `${shareBox}</div>` : ''}</section>
<div class="cta"><h2>${own ? '友だちは何リン？' : 'きみは何リン？'}</h2><a class="btn ink" href="${to('quiz')}">${own ? 'もう一回診断する' : '診断スタート'}</a></div>`;
  wire(P, own);
}

function wire(P, share) {
  const cp = app.querySelector('[data-copy]');
  if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(P.text + P.url); cp.textContent = 'コピーしました'; } catch { cp.textContent = 'コピーできません'; } setTimeout(() => { cp.textContent = '文章をコピー'; }, 1800); };
  if (share && !C.artifact) withImage(P);
}

// Xの投稿リンクには画像を付けられないので、スマホでは共有メニューに画像と文章を渡す。
// 使えない端末では、投稿リンク＋画像カード（og:image）のままになる。
async function withImage(P) {
  if (!navigator.canShare || !matchMedia('(pointer:coarse)').matches) return;
  let data;
  try {
    const b = await (await fetch(P.img)).blob();
    data = { files: [new File([b], P.file, { type: 'image/jpeg' })], text: P.text + P.url };
    if (!navigator.canShare(data)) return;
  } catch { return; }
  app.querySelectorAll('[data-post]').forEach(a => {
    if (a.href !== P.href) return; // 読み込み中に別のページへ移った
    a.querySelector('span').textContent = '画像つきでポストする';
    a.nextElementSibling.innerHTML = `次の画面で「X」を選ぶと、画像と文章が入ります。<br><a href="${P.href}" target="_blank" rel="noopener">Xが出ないときはこちら</a>`;
    a.onclick = e => {
      e.preventDefault();
      navigator.clipboard?.writeText(data.text).catch(() => {}); // アプリ側で文章が落ちても貼り付けられるように
      navigator.share(data).catch(x => { if (x.name !== 'AbortError') location.href = a.href; });
    };
  });
}

// リンリン相性診断: #love → #love-自分 → #love-自分-相手
const pct = a => k => `<b class="pc">${D.pair(a, k).score}%</b>`;
function lovePick(a) {
  document.title = `リンリン相性診断｜${D.title}`;
  app.innerHTML = a ? `<section class="pick ${D.types[a].q}">${img(a)}<div><h1>${D.types[a].name}と<br>相性がいいのは？</h1><p>気になる相手をタップ</p></div></section>${map(a, k => loveTo(`${a}-${k}`), pct(a))}
<div class="more"><a class="btn" href="${loveTo()}">自分のタイプを変える</a></div>`
    : `<div class="head big"><h1>リンリン相性診断</h1><p>まず、自分のタイプをタップしてください。</p></div>${map(mine && mine.type, k => loveTo(k))}
<div class="cta"><h2>タイプが分からない？</h2><a class="btn ink" href="${to('quiz')}">先に診断する（約1分）</a></div>`;
}
function love(a, b) {
  const A = D.types[a], B = D.types[b], p = D.pair(a, b), P = post(a, b);
  document.title = `${A.name}×${B.name}の相性は${p.score}%｜${D.title}`;
  const side = (k, t) => `<a href="#${k}" class="${t.q}">${img(k)}<h2>${t.name}</h2></a>`;
  const meter = (n, v, c) => `<div><p><span>${n}</span><b>${v}%</b></p><div class="t"><i class="${c}" style="width:${v}%;left:0"></i></div></div>`;
  const box = (h, t, c = '') => `<div class="${c}"><h3>${h}</h3><p>${t}</p></div>`;
  app.innerHTML = `<section class="vs">${side(a, A)}${side(b, B)}${heart}</section>
<section class="score"><h1><small>2人の相性は</small>${p.score}<span>%</span></h1><h2>${p.name}</h2><p>${p.verdict}</p><div class="share">${postBtn(P, '相性')}<div class="row"><button type="button" class="btn white" data-copy>文章をコピー</button><a class="btn white" href="${loveTo(a)}">ほかの相手</a></div></div></section>
<section class="axes three"><div class="wrap">${meter('大局観の近さ', p.near, 'lo')}${meter('ときめき', p.t, 'hot')}${meter('長つづき', p.l, '')}</div></section>
<section class="about"><div class="wrap"><h2>大局観の差：${p.gap}</h2><p class="txt">${p.view}</p><h2>恋をすると</h2><p class="txt">${p.love}</p>
<div class="two">${box('けんかの種', p.fight, 'ng')}${box('うまくいくコツ', p.tip, 'ok')}</div>
<div class="two sub">${box('お金', p.cap)}${box('会う時間', p.time)}${box('友だちなら', p.friend)}${box('仕事仲間なら', p.work)}</div></div></section>
<div class="head"><h2>${A.name}と16タイプの相性</h2></div>${map(b, k => loveTo(`${a}-${k}`), pct(a))}
<div class="cta"><h2>${mine ? '友だちとも調べる' : 'きみは何リン？'}</h2><a class="btn ink" href="${mine ? loveTo(mine.type) : to('quiz')}">${mine ? '自分の相性を見る' : '診断スタート（約1分）'}</a><p>相性は、4つの軸の差から計算したお遊びです。</p></div>`;
  wire(P, true);
}

function route() {
  const h = location.hash.slice(1) || C.start || '', [l, a, b] = h.split('-');
  if (h === 'quiz') { if (R) { location.href = to('quiz'); return; } quiz(); } else if (D.types[h]) result(h);
  else if (l === 'love') { if (D.types[a] && D.types[b]) love(a, b); else lovePick(D.types[a] && a); } else top();
  scrollTo(0, 0);
}
document.getElementById('foot').innerHTML = `${D.noteUrl ? `<a href="${D.noteUrl}">くわしい解説を読む</a><br>` : ''}<a href="${R || '#'}">トップ</a><a href="#love">リンリン相性診断</a><br>回答は送信されません。この端末の中だけで診断します。<br>MBTI®とは無関係の、遊びの独自診断です。`;
// 友だちの結果リンクから来た人には、診断のあとにその友だちとの相性を出す
const land = location.hash.slice(1) || C.start;
if (D.types[land] && !(mine && mine.type === land)) store.set('sg16-from', land);
addEventListener('hashchange', route);
route();
}
