/* English at sea: weekly vocabulary page. The page sets the data and calls Vocab({week,title,lead,words,credits}).
   word: {id,en,ipa,es,sen,use?,opts:[2 wrong words],ring:[cx,cy,rx,ry,rot],spot:[cx,cy,rx,ry,rot],avoid?:[ids],img?} */
window.Vocab = function (W) {
  'use strict';
  var el = Sea.el, key = 'vocab' + W.week, by = {}, map = !!document.getElementById('deck'); /* the drawing is optional */
  W.words.forEach(function (w, i) { w.n = i + 1; by[w.id] = w; });
  var img = function (w) { return 'img/' + (w.img || w.id + '.webp'); }, snd = function (w) { return 'audio/' + w.id + '.mp3'; }, sndS = function (w) { return 'audio/' + w.id + '-s.mp3'; };
  function oval(s) { var t = 'cx="' + s[0] + '" cy="' + s[1] + '" rx="' + s[2] + '" ry="' + s[3] + '" transform="rotate(' + (s[4] || 0) + ' ' + s[0] + ' ' + s[1] + ')" fill="none"'; return function (a, b) { return '<ellipse ' + t + ' stroke="#FFFAF0" stroke-width="' + a + '"/><ellipse ' + t + ' stroke="#722F37" stroke-width="' + b + '"/>'; }; }
  function photo(w, lazy) {
    var v = el('div', { 'class': 'view' }, '<img src="' + img(w) + '" alt="" width="720" height="540"' + (lazy ? ' loading="lazy"' : '') + '>');
    if (w.ring) v.insertAdjacentHTML('beforeend', '<svg class="ov" viewBox="0 0 400 300" aria-hidden="true">' + oval(w.ring)(9, 5) + '</svg>');
    return v;
  }
  function crop(w) { var s = w.spot, W0 = Math.min(1000, Math.max(330, 3 * Math.max(s[2], s[3] * 4 / 3))), H0 = W0 * 0.75; return [Math.max(0, Math.min(1000 - W0, s[0] - W0 / 2)), Math.max(0, Math.min(800 - H0, s[1] - H0 / 2)), W0, H0]; }
  function drawing(w) { var c = crop(w), k = c[2] / 400; return el('div', { 'class': 'view' }, '<svg viewBox="' + c.map(function (x) { return x.toFixed(1); }).join(' ') + '" aria-hidden="true"><use href="#deck"/>' + oval(w.spot)(9 * k, 5 * k) + '</svg>'); }

  var main = Sea.page({ kicker: 'Vocabulary · Week ' + W.week, title: W.title, lead: W.lead });
  var tabs = el('div', { 'class': 'tabs' }), tw = Sea.wrap(), host = el('div'), T = {};
  [['words', 'The words'], ['practice', 'Practice']].forEach(function (x) { var b = el('button', { type: 'button', 'class': 'tab', role: 'tab' }, x[1]); b.addEventListener('click', function () { go(x[0]); }); T[x[0]] = b; tw.appendChild(b); });
  tabs.appendChild(tw); main.appendChild(tabs); main.appendChild(host);
  function go(t) { Sea.stop(); for (var k in T) T[k].setAttribute('aria-selected', k === t); host.innerHTML = ''; (t === 'words' ? words : practice)(); if (window.pageYOffset > main.offsetTop) window.scrollTo(0, main.offsetTop); }

  function words() {
    var w = Sea.wrap();
    if (map) {
    w.appendChild(el('h2', {}, 'Find them on the deck'));
    w.appendChild(el('p', { 'class': 'small' }, 'Tap a number to go to the word.'));
    var d = el('div', { 'class': 'deck' }, '<svg viewBox="0 0 1000 800" role="img" aria-label="Drawing of a supply vessel deck with 20 numbered parts"><use href="#deck"/>' + document.getElementById('marks').innerHTML + '</svg>');
    d.addEventListener('click', function (e) { var g = e.target.closest('.mk'); if (g) jump(W.words[g.getAttribute('data-n') - 1]); });
    w.appendChild(d);
    }
    w.appendChild(el('h2', {}, 'The ' + W.words.length + ' words'));
    var c = el('div', { 'class': 'cards' });
    W.words.forEach(function (x) { c.appendChild(card(x)); });
    w.appendChild(c);
    w.appendChild(Sea.btn('Practice them now', function () { go('practice'); }, true));
    w.appendChild(el('details', { 'class': 'cred' }, '<summary>Sources and photo credits</summary><p>' + W.sources + '</p><ul>' + W.credits.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'));
    host.appendChild(w);
  }
  function card(x) {
    var a = el('article', { 'class': 'card', id: 'w-' + x.id }), pic = photo(x, true), onPhoto = true;
    a.appendChild(pic);
    var h = el('div', { 'class': 'head' }); h.appendChild(Sea.sayBtn(snd(x), x.en)); h.appendChild(el('div', {}, '<p class="en">' + x.en + '</p><p class="ipa">/' + x.ipa + '/</p>')); h.appendChild(el('span', { 'class': 'num', 'aria-hidden': 'true' }, x.n)); a.appendChild(h);
    a.appendChild(el('p', { 'class': 'es', lang: 'es' }, x.es));
    var s = el('div', { 'class': 'sen' }); s.appendChild(Sea.sayBtn(sndS(x), x.sen)); s.appendChild(el('p', {}, x.sen.replace(x.use || x.en, '<strong>' + (x.use || x.en) + '</strong>'))); a.appendChild(s);
    var t = el('button', { type: 'button', 'class': 'link' }, 'Show me on the deck');
    t.addEventListener('click', function () { onPhoto = !onPhoto; var v = onPhoto ? photo(x) : drawing(x); pic.replaceWith(v); pic = v; t.textContent = onPhoto ? 'Show me on the deck' : 'Show me the photo'; });
    if (map) a.appendChild(t); return a;
  }
  function jump(x) { var n = document.getElementById('w-' + x.id); if (!n) return; n.scrollIntoView({ block: 'start', behavior: 'smooth' }); n.classList.add('flash'); setTimeout(function () { n.classList.remove('flash'); }, 1600); }

  /* ten words per round; the next time, the other ten */
  function ten(r) { var seen = Sea.store.get(key + ':seen:' + r) || [], left = W.words.filter(function (w) { return seen.indexOf(w.id) < 0; }); if (left.length < 5) { seen = []; left = W.words.slice(); } var p = Sea.shuffle(left).slice(0, 10); Sea.store.set(key + ':seen:' + r, seen.concat(p.map(function (w) { return w.id; }))); return p; }
  function others(w, n) { var no = (w.avoid || []).concat(w.id); return Sea.shuffle(W.words.filter(function (x) { return no.indexOf(x.id) < 0 && (x.avoid || []).indexOf(w.id) < 0; })).slice(0, n); }
  var R = [
    { id: 'see', name: 'See it', desc: 'Look at the picture and choose the word.', make: function (w, i) { return { view: function () { return map && i % 3 === 2 ? drawing(w) : photo(w); }, q: 'What is it?', opts: [w.en].concat(others(w, 2).map(function (x) { return x.en; })), a: w.en, why: w.es, after: { audio: snd(w), text: w.en } }; } },
    { id: 'hear', name: 'Hear it', desc: 'Listen and choose the picture.', make: function (w) { return { listen: true, audio: snd(w), text: w.en, q: 'Which one is it?', pics: true, a: w.id, opts: [w].concat(others(w, 3)).map(function (x) { return { id: x.id, view: function () { return photo(x); } }; }), why: '<strong>' + w.en + '</strong> · ' + w.es, after: { audio: sndS(w), text: w.sen } }; } },
    { id: 'use', name: 'Use it', desc: 'Complete a sentence from your work.', make: function (w) { var u = w.use || w.en; return { q: w.sen.replace(u, '___'), opts: [u].concat(w.opts), a: u, why: w.es, after: { audio: sndS(w), text: w.sen } }; } },
    { id: 'say', name: 'Say it', desc: 'Look at the picture and say the word aloud.', make: function (w) { return { self: true, view: function () { return photo(w); }, q: 'How do you say it in English?', back: { audio: snd(w), text: w.en, html: '<p><strong>' + w.en + '</strong> /' + w.ipa + '/<br>' + w.sen + '</p>' } }; } }
  ];
  function practice() {
    var w = Sea.wrap(true);
    w.appendChild(el('h2', {}, 'Four short rounds'));
    w.appendChild(el('p', { 'class': 'small' }, 'Ten words each time. Do a round again to get the other ten.'));
    var b = el('div'); w.appendChild(b); host.appendChild(w);
    Sea.rounds(b, key, R, start);
  }
  function start(i) {
    var r = R[i]; tabs.hidden = true;
    var back = function () { tabs.hidden = false; go('practice'); };
    Sea.quiz(host, { name: r.name, key: key + ':' + r.id, items: ten(r.id).map(r.make), next: i < R.length - 1 ? { label: 'Next round: ' + R[i + 1].name, go: function () { start(i + 1); } } : null, back: back });
  }
  go(location.hash === '#practice' ? 'practice' : 'words');
};
