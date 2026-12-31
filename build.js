// public/ と src/ から dist/ を作る。Vercel / Netlify / Cloudflare Pages では公開URLを自動で読む。
// 手動で指定するとき: SITE_URL=https://example.com node build.js
const fs = require('fs'), D = require('./src/data'), E = process.env;
const raw = E.SITE_URL || E.VERCEL_PROJECT_PRODUCTION_URL || E.URL || E.CF_PAGES_URL || '';
const site = raw && (/^https?:/.test(raw) ? raw : 'https://' + raw).replace(/\/+$/, ''), artifact = E.ARTIFACT === '1', out = E.OUT || 'dist';
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync('public', out, { recursive: true });
['app.css', 'app.js', 'data.js'].forEach(f => fs.copyFileSync(`src/${f}`, `${out}/${f}`));
// 更新後に古いファイルが混ざらないよう、中身から作った版番号を付ける
const ver = artifact ? '' : '?v=' + require('crypto').createHash('sha1').update(['src/app.css', 'src/app.js', 'src/data.js', 'public/fonts/dela.woff2', 'public/fonts/seed-800.woff2'].map(f => fs.readFileSync(f, 'base64')).join()).digest('hex').slice(0, 8);
fs.writeFileSync(`${out}/app.css`, fs.readFileSync('src/app.css', 'utf8').replace(/\.woff2\)/g, `.woff2${ver})`));
const tpl = fs.readFileSync('src/index.html', 'utf8').replace(/(app\.css|app\.js|data\.js|dela\.woff2)"/g, `$1${ver}"`), esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = (dir, root, type, pair) => {
  const t = type && D.types[type], p = pair && D.pair(...pair), N = k => D.types[k].name, pic = pair ? `love/${pair.join('-')}` : type || 'top';
  const title = pair ? `${N(pair[0])}×${N(pair[1])}の相性は${p.score}%｜${D.title}` : t ? `${D.quads[t.q].name}の中の${t.name}｜${D.title}` : D.title;
  const desc = pair ? `${p.name}。きみとあの人は何%？ 大局観の差で分かる、リンリン相性診断。` : t ? `${t.line}。あなたは何リン？ ${D.questions.length}問・約1分で分かる、AI時代の16タイプ診断。` : `AI時代、きみは何リン？ ${D.questions.length}問・約1分で分かる、AI時代の16タイプ診断。`;
  const m = artifact ? `<meta name="claude:search" content="16typeシンギュラリティ診断は、${D.questions.length}問に答えるとAI時代への向き合い方が16タイプで分かる日本語の性格診断風サイト。結果をXに投稿できる。赤・青・ピンク・水色の大きな色面とキャラクターのシールが並ぶ、MBTIのような診断クイズ。">`
    : [`<meta name="description" content="${esc(desc)}">`, ...Object.entries({ 'og:type': 'website', 'og:site_name': D.title, 'og:title': title, 'og:description': desc, ...(site ? { 'og:url': `${site}/${dir}`, 'og:image': `${site}/ogp/${pic}.jpg`, 'og:image:width': '1200', 'og:image:height': '630' } : {}) }).map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`), '<meta name="twitter:card" content="summary_large_image">', ...(site ? [`<meta name="twitter:image" content="${site}/ogp/${pic}.jpg">`] : []), `<link rel="icon" href="${root}img/cosmorin.webp">`].join('\n');
  fs.mkdirSync(`${out}/${dir}`, { recursive: true });
  fs.writeFileSync(`${out}/${dir}index.html`, tpl.replace('{{TITLE}}', esc(title)).replace('{{META}}', m).replace('{{CONFIG}}', JSON.stringify({ site, root, start: pair ? `love-${pair.join('-')}` : type || '', artifact })).replaceAll('{{ROOT}}', root));
};
page('', '');
if (!artifact) { fs.writeFileSync(`${out}/.nojekyll`, ''); fs.writeFileSync(`${out}/404.html`, `<!DOCTYPE html><meta charset="utf-8"><title>${D.title}</title><meta http-equiv="refresh" content="0;url=${site || ''}/"><a href="${site || ''}/">トップへ</a>`); }
if (!artifact) Object.keys(D.types).forEach(k => page(`t/${k}/`, '../../', k)), D.pairs().forEach(x => page(`love/${x.join('-')}/`, '../../', '', x)); else fs.rmSync(`${out}/ogp`, { recursive: true });
console.log(out, site || '(公開URLなし: 画像カードはURLを指定すると付く)');
