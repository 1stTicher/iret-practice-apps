/* English at sea: shared engine (Dec 2026). No login, no server, no external libraries.
   Sea.page() draws header and footer · Sea.quiz() asks one question at a time · Sea.speak() listens, records or lets you type. */
(function () {
  'use strict';
  var LOGO = new URL('logo.png', document.currentScript.src).href;
  var HOME = new URL('../', document.currentScript.src).href;
  var ICON = {
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.4a8 8 0 0 1 0 11.2"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M8.5 21h7"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>'
  };

  /* ---------- small helpers ---------- */
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { if (attrs[k] === false || attrs[k] == null) continue; if (k === 'on') { for (var ev in attrs.on) e.addEventListener(ev, attrs.on[ev]); } else e.setAttribute(k, attrs[k] === true ? '' : attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('sea:' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('sea:' + k, JSON.stringify(v)); } catch (e) { /* private mode: the page still works */ } }
  };

  /* ---------- sound: one player for the whole page ---------- */
  var player = new Audio(), playing = null;
  player.preload = 'auto';
  function stopSound() { if (playing) playing.classList.remove('on'); playing = null; try { player.pause(); } catch (e) { } if (window.speechSynthesis) speechSynthesis.cancel(); }
  function play(src, btn, text) {
    var same = playing && playing === btn;
    stopSound();
    if (same) return;
    playing = btn || null; if (btn) btn.classList.add('on');
    var done = function () { if (btn) btn.classList.remove('on'); if (playing === btn) playing = null; };
    player.onended = done;
    player.onerror = function () { done(); if (text) speakText(text); };
    player.src = src;
    var p = player.play();
    if (p && p.catch) p.catch(function (e) { done(); if (e && e.name !== 'AbortError' && e.name !== 'NotAllowedError' && text) speakText(text); });
  }
  function speakText(t) { if (!window.speechSynthesis) return; var u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  function sayBtn(src, text, big, label) {
    var b = el('button', { type: 'button', 'class': 'say' + (big ? ' big' : ''), 'aria-label': label || ('Listen: ' + text) }, ICON.sound);
    b.addEventListener('click', function (e) { e.stopPropagation(); play(src, b, text); });
    return b;
  }

  /* ---------- page frame ---------- */
  function page(o) {
    document.title = o.title + ' · English at sea';
    var top = el('header', { 'class': 'top' });
    top.appendChild(el('div', { 'class': 'wrap' }, '<p class="kicker">' + o.kicker + '</p><h1>' + o.title + '</h1><p class="lead">' + o.lead + '</p>'));
    var main = el('main', { id: 'main' });
    var foot = el('footer', { 'class': 'foot' });
    foot.appendChild(el('div', { 'class': 'wrap' }, '<div>' + (o.home === false ? '' : '<p><a href="' + HOME + '">All the activities</a></p>') + '<p>Irvin Romo English Teacher</p></div><img src="' + LOGO + '" alt="Irvin Romo English Teacher" width="112" height="43">'));
    document.body.appendChild(top); document.body.appendChild(main); document.body.appendChild(foot);
    return main;
  }
  function wrap(narrow) { return el('div', { 'class': 'wrap' + (narrow ? ' narrow' : '') }); }
  function toTop(node) { var y = node.getBoundingClientRect().top + window.pageYOffset - 70; window.scrollTo(0, Math.max(0, y)); }

  function busy(on) { document.body.classList.toggle('busy', on); }
  function counter(name, n, leave) {
    var d = el('div', { 'class': 'count' });
    if (leave) { var b = el('button', { type: 'button', 'class': 'link' }, 'Leave'); b.addEventListener('click', leave); d.appendChild(b); }
    d.appendChild(el('strong', {}, esc(name))); d.appendChild(el('span', {}, n)); return d;
  }

  /* ---------- list of rounds ---------- */
  function rounds(host, key, list, open) {
    host.innerHTML = '';
    var box = el('div', { 'class': 'rounds' });
    list.forEach(function (r, i) {
      var best = store.get(key + ':' + r.id);
      var b = el('button', { type: 'button', 'class': 'round' + (best ? ' done' : '') }, '<span class="n">' + (i + 1) + '</span><span><b>' + r.name + '</b><span class="d">' + r.desc + '</span></span><span class="best">' + (best ? (best.t ? best.s + ' / ' + best.t : 'Done') : '') + '</span>');
      b.addEventListener('click', function () { stopSound(); open(i); });
      box.appendChild(b);
    });
    host.appendChild(box);
    return box;
  }

  /* ---------- quiz ----------
     item: {ctx?, bubble?:{who,text,audio}, audio?, listen?:true, view?:node-maker, q?, opts:[...], a, why?, after?, pics?:true}
           {build:'full sentence.', trap:'word', ctx?, bubble?, why?}
           {self:true, view, front, back:{html,audio,text}} */
  function quiz(host, o) {
    var queue = o.items.map(function (it) { return { it: it, first: true }; }), total = queue.length, done = 0, good = 0, missed = [];
    function frame() {
      host.innerHTML = '';
      var w = wrap(true); w.classList.add('quiz'); busy(true);
      w.appendChild(counter(o.name, Math.min(done + 1, total) + ' of ' + total, o.back && function () { busy(false); stopSound(); o.back(); }));
      w.appendChild(el('div', { 'class': 'bar' }, '<i style="width:' + (done / total * 100) + '%"></i>'));
      host.appendChild(w); return w;
    }
    function next() {
      stopSound();
      if (!queue.length) return finish();
      var cur = queue.shift(), it = cur.it, w = frame(), ask = el('div', { 'class': 'ask' });
      if (it.view) ask.appendChild(it.view());
      if (it.bubble) ask.appendChild(bubble(it.bubble));
      if (it.ctx) ask.appendChild(el('p', { 'class': 'ctx' }, it.ctx));
      if (it.listen) { var c = el('div', { 'class': 'center' }); var sb = sayBtn(it.audio, it.text || '', true, 'Listen'); c.appendChild(sb); ask.appendChild(c); setTimeout(function () { play(it.audio, sb, it.text); }, 250); }
      if (it.q) ask.appendChild(el('p', { 'class': 'q' }, it.q.replace('___', '<span class="gap">&nbsp;</span>')));
      w.appendChild(ask);
      if (it.build) build(w, cur); else if (it.self) selfCheck(w, cur); else choose(w, cur);
      toTop(w);
    }
    function settle(cur, ok) {
      if (ok) { done++; if (cur.first) good++; } else { if (cur.first) missed.push(cur.it); queue.push({ it: cur.it, first: false }); }
      var bar = host.querySelector('.bar i'); if (bar) bar.style.width = (done / total * 100) + '%';
    }
    function feedback(w, ok, it, extra) {
      var f = el('div', { 'class': 'fb' + (ok ? ' good' : ''), role: 'status' });
      f.appendChild(el('b', { 'class': 't' }, ok ? 'Right!' : 'Not yet.'));
      if (extra) f.appendChild(el('p', {}, extra));
      if (it.why) f.appendChild(el('p', {}, it.why));
      if (it.after) { var r = el('div', { 'class': 'row' }); r.appendChild(sayBtn(it.after.audio, it.after.text)); r.appendChild(el('span', {}, it.after.text)); f.appendChild(r); }
      var b = el('button', { type: 'button', 'class': 'btn main wide' }, queue.length ? 'Next' : 'See my result');
      b.addEventListener('click', next); f.appendChild(b); w.appendChild(f);
      f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function choose(w, cur) {
      var it = cur.it, box = el('div', { 'class': 'opts' + (it.pics ? ' pics' : '') + (it.opts.length === 2 ? ' two' : '') });
      shuffle(it.opts).forEach(function (op) {
        var key = it.pics ? op.id : op;
        var b = el('button', { type: 'button', 'class': 'opt', 'data-k': key, 'aria-label': it.pics ? 'Picture' : false });
        if (it.pics) b.appendChild(op.view()); else b.innerHTML = op;
        b.addEventListener('click', function () {
          var ok = key === it.a;
          [].forEach.call(box.children, function (x) { x.disabled = true; if (x.getAttribute('data-k') === it.a) x.classList.add('right'); });
          if (!ok) b.classList.add('wrong');
          settle(cur, ok);
          var g = w.querySelector('.gap'); if (g) g.textContent = it.a;
          feedback(w, ok, it, ok ? '' : (it.pics ? '' : 'The answer is <strong>' + it.a + '</strong>' + (/[.?!]$/.test(it.a) ? '' : '.')));
        });
        box.appendChild(b);
      });
      w.appendChild(box);
    }
    function build(w, cur) {
      var it = cur.it, end = /[.?!]$/.exec(it.build)[0], words = it.build.slice(0, -1).split(' '), first = words[0];
      var bank = shuffle(words.map(function (x, i) { return i === 0 && x !== 'I' ? x.charAt(0).toLowerCase() + x.slice(1) : x; }).concat(it.trap ? [it.trap] : []));
      var line = el('div', { 'class': 'line', 'aria-live': 'polite' }), tiles = el('div', { 'class': 'tiles' }), pick = [];
      var row = el('div', { 'class': 'row' }), check = el('button', { type: 'button', 'class': 'btn main', disabled: true }, 'Check'), clear = el('button', { type: 'button', 'class': 'link' }, 'Start again');
      function draw() {
        line.innerHTML = '';
        pick.forEach(function (k, i) { var t = el('button', { type: 'button', 'class': 'tile' }, i === 0 ? bank[k].charAt(0).toUpperCase() + bank[k].slice(1) : bank[k]); t.addEventListener('click', function () { pick.splice(i, 1); draw(); }); line.appendChild(t); });
        [].forEach.call(tiles.children, function (t, k) { t.disabled = pick.indexOf(k) > -1; });
        check.disabled = pick.length < words.length;
      }
      bank.forEach(function (x, k) { var t = el('button', { type: 'button', 'class': 'tile' }, x); t.addEventListener('click', function () { pick.push(k); draw(); }); tiles.appendChild(t); });
      clear.addEventListener('click', function () { pick = []; draw(); });
      check.addEventListener('click', function () {
        var got = pick.map(function (k) { return bank[k]; }).join(' ').toLowerCase(), ok = got === words.join(' ').toLowerCase();
        row.remove(); tiles.remove(); [].forEach.call(line.children, function (t) { t.disabled = true; t.style.visibility = 'visible'; });
        line.style.borderColor = ok ? '#2D6A4F' : '#722F37';
        settle(cur, ok); feedback(w, ok, it, ok ? '' : '<strong>' + it.build + '</strong>');
      });
      row.appendChild(check); row.appendChild(clear);
      if (it.trap) w.appendChild(el('p', { 'class': 'small' }, 'Tap the words in order. One word is extra.'));
      w.appendChild(line); w.appendChild(tiles); w.appendChild(row);
    }
    function selfCheck(w, cur) {
      var it = cur.it, show = el('button', { type: 'button', 'class': 'btn main wide' }, 'Show me the word');
      show.addEventListener('click', function () {
        show.remove();
        var box = el('div', { 'class': 'model' }); var sb = sayBtn(it.back.audio, it.back.text); box.appendChild(sb); box.appendChild(el('div', {}, it.back.html)); w.appendChild(box); play(it.back.audio, sb, it.back.text);
        var r = el('div', { 'class': 'opts two' });
        [['I said it right', true], ['I need to practice it', false]].forEach(function (x) { var b = el('button', { type: 'button', 'class': 'btn' + (x[1] ? ' main' : '') }, x[0]); b.addEventListener('click', function () { settle(cur, x[1]); next(); }); r.appendChild(b); });
        w.appendChild(r);
      });
      w.appendChild(show);
    }
    function finish() {
      if (o.key) { var b = store.get(o.key); if (!b || good >= b.s) store.set(o.key, { s: good, t: total }); }
      busy(false); host.innerHTML = ''; var w = wrap(true), s = el('div', { 'class': 'score' });
      s.innerHTML = '<p class="big">' + good + ' / ' + total + '</p><p class="ctx">' + (good === total ? 'All right the first time.' : good >= total * 0.7 ? 'Good work. Practice the ones you missed once more.' : 'Keep going. Do it again and it gets easier.') + '</p>';
      w.appendChild(s);
      var g = el('div', { 'class': 'rounds' });
      if (missed.length) g.appendChild(btn('Practice the ' + (missed.length === 1 ? 'one' : missed.length) + ' I missed', function () { quiz(host, { name: o.name, items: missed, next: o.next, back: o.back, backLabel: o.backLabel }); }, true));
      if (o.next) g.appendChild(btn(o.next.label, o.next.go, !missed.length));
      if (o.back) g.appendChild(btn(o.backLabel || 'Back to the rounds', o.back));
      w.appendChild(g); host.appendChild(w); toTop(w);
    }
    next();
  }
  function btn(label, go, main) { var b = el(typeof go === 'string' ? 'a' : 'button', typeof go === 'string' ? { href: go, 'class': 'btn wide' + (main ? ' main' : '') } : { type: 'button', 'class': 'btn wide' + (main ? ' main' : '') }, label); if (typeof go !== 'string') b.addEventListener('click', go); return b; }
  function bubble(b) {
    var d = el('div', { 'class': 'bubble' }), p = el('p', {}, '<span class="who">' + b.who + '</span>');
    if (b.audio) d.appendChild(sayBtn(b.audio, b.text, false, 'Listen'));
    if (b.hide) { var t = el('button', { type: 'button', 'class': 'link' }, 'Show the words'); t.style.padding = '0'; t.addEventListener('click', function () { t.replaceWith(document.createTextNode('“' + b.text + '”')); }); p.appendChild(t); }
    else p.appendChild(document.createTextNode('“' + b.text + '”'));
    d.appendChild(p); return d;
  }

  /* ---------- speaking ---------- */
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  var canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var inApp = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|WhatsApp|; wv\)/i.test(navigator.userAgent);
  var mode = Rec && !inApp ? 'voice' : canRecord ? 'record' : 'type';
  function browserNote() {
    if (!inApp) return null;
    var n = el('div', { 'class': 'note' }, '<p><strong>Open this page in Chrome or Safari to use your microphone.</strong> You are inside Messenger or WhatsApp now. Copy the link and paste it in your browser.</p>');
    var b = el('button', { type: 'button', 'class': 'btn' }, 'Copy the link');
    b.addEventListener('click', function () { var t = location.href; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Copied'; }, function () { prompt('Copy this link:', t); }); });
    n.appendChild(b); return n;
  }
  var NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fifteen: 15, twenty: 20, thirty: 30, 'five hundred': 500, 'two hundred': 200, 'seventy two': 72, 'seventy-two': 72, sixteen: 16 };
  function norm(t) {
    t = ' ' + t.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:"“”()]/g, ' ') + ' ';
    t = t.replace(/\b(must|might|should|could|would|shouldn't|couldn't)'ve\b/g, '$1 have').replace(/\b(must|might|should|could|shouldn't) (of|a)\b/g, '$1 have').replace(/\bcubic metres\b/g, 'cubic meters').replace(/\bmetres\b/g, 'meters');
    t = t.replace(/\b(\w+)n't\b/g, function (m) { return m; }).replace(/\bdid not\b/g, "didn't").replace(/\bdo not\b/g, "don't").replace(/\bcould not\b/g, "couldn't").replace(/\bwas not\b/g, "wasn't").replace(/\bshould not\b/g, "shouldn't").replace(/\bhad not\b/g, "hadn't").replace(/\bwere not\b/g, "weren't");
    Object.keys(NUM).sort(function (a, b) { return b.length - a.length; }).forEach(function (w) { t = t.replace(new RegExp('\\b' + w + '\\b', 'g'), NUM[w]); });
    return t.replace(/\s+/g, ' ');
  }
  var PART = { went: 'gone', wrote: 'written', broke: 'broken', took: 'taken', forgot: 'forgotten', did: 'done', was: 'been', were: 'been', came: 'come', saw: 'seen', gave: 'given', go: 'gone', write: 'written', 'break': 'broken', take: 'taken', forget: 'forgotten', 'do': 'done', be: 'been', leave: 'left', send: 'sent', change: 'changed', check: 'checked', open: 'opened', close: 'closed', make: 'made', call: 'called', pump: 'pumped' };
  var RULES = [
    [/\bwe run out\b/, function () { return 'In the past: we <strong>ran</strong> out of…'; }],
    [/\b(must|might|should|shouldn't|could|couldn't) have (went|wrote|broke|took|forgot|did|was|were|came|saw|gave|go|write|break|take|forget|do|be|leave|send|change|check|open|close|make|call|pump)\b/, function (m) { return 'After <strong>have</strong>, use the participle: ' + m[1] + ' have <strong>' + PART[m[2]] + '</strong>.'; }],
    [/\bsaid (me|him|her|us|them)\b/, function (m) { return '<strong>told ' + m[1] + '</strong>, not “said ' + m[1] + '”.'; }],
    [/\btold that\b/, function () { return '<strong>told</strong> needs a person: told <strong>me</strong> that…'; }],
    [/\basked to (me|him|her|us|them)\b/, function (m) { return '<strong>asked ' + m[1] + '</strong>, without “to”.'; }],
    [/\basked (?:me |us |him )?(what time|where|why|when) (is|was|are|were|can|could|do|did)\b/, function () { return 'In a report, use the order of a statement: what time <strong>we could</strong> start.'; }],
    [/\b(told|asked) (me|us|him) (don't|no)\b/, function (m) { return m[1] + ' ' + m[2] + ' <strong>not to</strong> + verb.'; }],
    [/\bcall(?:ed)? to the\b/, function () { return '<strong>called the</strong> platform, without “to”.'; }],
    [/\bnear to\b/, function () { return '<strong>near the port</strong>, without “to”.'; }],
    [/\bafter that (we|they|i|he)\b/, function (m) { return '<strong>after ' + m[1] + '</strong>…, without “that”.'; }],
    [/\bin (our|the|my) last trip\b/, function (m) { return '<strong>on ' + m[1] + ' last trip</strong>.'; }],
    [/\bran out (water|fuel|food|fresh)\b/, function (m) { return 'ran out <strong>of</strong> ' + m[1] + '.'; }],
    [/\bhow many (food|water|fuel)\b/, function (m) { return 'How <strong>much</strong> ' + m[1] + ': it has no plural here.'; }],
    [/\bdidn't (went|did|had|took|came|knew|needed)\b/, function () { return 'After <strong>didn’t</strong>, use the base form: didn’t go, didn’t have.'; }],
    [/\b(we|i|they) supposed\b/, function (m) { return m[1] === 'i' ? 'I <strong>was</strong> supposed to…' : m[1] + ' <strong>were</strong> supposed to…'; }],
    [/\bmaybe\b[^.]*\bmight\b|\bmight\b[^.]*\bmaybe\b/, function () { return '<strong>maybe</strong> and <strong>might</strong> say the same thing. Use only one.'; }],
    [/\bbad weathers?\b conditions?|\ba bad weather\b/, function () { return 'We had <strong>bad weather</strong>: no “a”, no plural.'; }]
  ];
  function judge(texts, keys) {
    var best = null;
    texts.forEach(function (raw) { var t = norm(raw), hit = keys.map(function (k) { return k.re.test(t); }), n = hit.filter(Boolean).length; if (!best || n > best.n) best = { raw: raw, t: t, hit: hit, n: n }; });
    best.tips = []; RULES.forEach(function (r) { var m = r[0].exec(best.t); if (m && best.tips.length < 3) best.tips.push(r[1](m)); });
    return best;
  }

  /* mission: {id,name,desc,intro?,steps:[{bubble?,ctx?,ask,start:[...],keys:[{t,re}],model,audio}]} */
  function mission(host, m, o) {
    var i = 0, rec = null, stream = null, media = null, timer = null;
    function quit() { try { if (rec) rec.abort(); } catch (e) { } rec = null; try { if (media && media.state !== 'inactive') media.stop(); } catch (e) { } media = null; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; clearTimeout(timer); }
    function draw() {
      quit(); stopSound(); host.innerHTML = '';
      var s = m.steps[i], w = wrap(true); w.classList.add('quiz'); busy(true);
      w.appendChild(counter(m.name, (i + 1) + ' of ' + m.steps.length, function () { quit(); stopSound(); busy(false); o.back(); }));
      w.appendChild(el('div', { 'class': 'bar' }, '<i style="width:' + (i / m.steps.length * 100) + '%"></i>'));
      var note = browserNote(); if (note) w.appendChild(note);
      var ask = el('div', { 'class': 'ask' });
      if (s.ctx) ask.appendChild(el('p', { 'class': 'ctx' }, s.ctx));
      if (s.bubble) ask.appendChild(bubble(s.bubble));
      ask.appendChild(el('p', { 'class': 'q' }, s.ask));
      if (s.start) ask.appendChild(el('div', { 'class': 'start' }, s.start.map(function (x) { return '<p>' + x + '</p>'; }).join('')));
      w.appendChild(ask);
      var pad = el('div'), out = el('div'); w.appendChild(pad); w.appendChild(out); host.appendChild(w); input(pad, out, s); toTop(w);
    }
    function input(pad, out, s) {
      quit(); pad.innerHTML = ''; out.innerHTML = '';
      if (mode === 'type') {
        var ta = el('textarea', { 'aria-label': 'Write what you want to say', placeholder: 'Write what you want to say' });
        pad.appendChild(ta);
        var c = el('button', { type: 'button', 'class': 'btn main wide' }, 'Check'); c.style.marginTop = '10px';
        c.addEventListener('click', function () { if (ta.value.trim()) result(out, s, [ta.value], true); });
        pad.appendChild(c);
      } else {
        var box = el('div', { 'class': 'micbox' }), b = el('button', { type: 'button', 'class': 'mic', 'aria-label': 'Tap and speak' }, ICON.mic), st = el('p', { 'class': 'state', role: 'status' }, 'Tap and speak');
        box.appendChild(b); box.appendChild(st); pad.appendChild(box);
        b.addEventListener('click', function () { mode === 'voice' ? listen(b, st, out, s, pad) : record(b, st, out, s, pad); });
      }
      var alt = el('div', { 'class': 'row' }); alt.style.justifyContent = 'center';
      [['voice', 'Speak and check my words', Rec && !inApp], ['record', 'Record and listen to myself', canRecord], ['type', 'Write it instead', true]].forEach(function (x) {
        if (x[0] === mode || !x[2]) return; var l = el('button', { type: 'button', 'class': 'link' }, x[1]); l.addEventListener('click', function () { mode = x[0]; input(pad, out, s); }); alt.appendChild(l);
      });
      pad.appendChild(alt);
    }
    function live(b, on) { b.classList.toggle('live', on); b.innerHTML = on ? ICON.stop : ICON.mic; b.setAttribute('aria-label', on ? 'Stop' : 'Tap and speak'); }
    /* this phone can't listen (blocked microphone, no network, no speech service, or it never answers): go on with the recorder or by writing */
    function plan2(pad, out, s, blocked) {
      quit(); mode = canRecord && !blocked ? 'record' : 'type'; input(pad, out, s);
      pad.insertBefore(el('div', { 'class': 'note' }, mode === 'record' ? '<p>This phone can’t check your words right now. Record yourself, listen, and compare with the example.</p>' : '<p>The microphone is blocked. You can write it here, or allow the microphone for this page in your browser and open it again.</p>'), pad.firstChild);
    }
    function listen(b, st, out, s, pad) {
      if (rec) { try { rec.stop(); } catch (e) { } var was = rec; clearTimeout(timer); timer = setTimeout(function () { if (rec === was) plan2(pad, out, s); }, 3000); return; }
      stopSound(); out.innerHTML = '';
      var finals = [], inter = '', over = false, alive = false, r = rec = new Rec();
      var close = function () { over = true; clearTimeout(timer); live(b, false); rec = null; };
      r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
      r.onaudiostart = r.onspeechstart = function () { alive = true; };
      r.onresult = function (e) {
        alive = true; inter = '';
        for (var k = e.resultIndex; k < e.results.length; k++) { var x = e.results[k]; if (x.isFinal) { var a = []; for (var j = 0; j < x.length; j++) a.push(x[j].transcript); finals.push(a); } else inter += x[0].transcript; }
        st.textContent = inter || (finals.length ? finals[finals.length - 1][0] : 'Listening…');
      };
      r.onerror = function (e) {
        if (over) return; close();
        if (e.error === 'no-speech') st.textContent = 'I didn’t hear you. Tap and try again.';
        else if (e.error === 'aborted') st.textContent = 'Tap and speak';
        else plan2(pad, out, s, e.error === 'not-allowed' || e.error === 'audio-capture');
      };
      r.onend = function () {
        if (over) return; close();
        if (!finals.length && inter) finals.push([inter]);
        if (!finals.length) { st.textContent = 'I didn’t hear you. Tap and try again.'; return; }
        st.textContent = 'Tap to say it again';
        result(out, s, finals.length === 1 ? finals[0] : [finals.map(function (a) { return a[0]; }).join(' ')], false);
      };
      timer = setTimeout(function () { if (!over && !alive) { over = true; plan2(pad, out, s); } }, 5000);
      try { r.start(); live(b, true); st.textContent = 'Listening… speak now'; } catch (e) { over = true; plan2(pad, out, s); }
    }
    function record(b, st, out, s, pad) {
      if (media) { media.stop(); return; }
      stopSound(); out.innerHTML = '';
      recordOnce(b, st, live, function (blob) { media = null; showRecording(out, s, blob); st.textContent = 'Tap to record again'; }, function () { plan2(pad, out, s, true); }, function (mr, str) { media = mr; stream = str; });
    }
    function showRecording(out, s, blob) {
      out.innerHTML = '';
      out.appendChild(el('audio', { controls: true, src: URL.createObjectURL(blob) }));
      if (s.keys && s.keys.length) out.appendChild(el('p', {}, 'Listen to yourself. Did you say this?'));
      if (s.keys && s.keys.length) out.appendChild(el('ul', { 'class': 'keys' }, s.keys.map(function (k) { return '<li>' + k.t + '</li>'; }).join('')));
      ending(out, s);
    }
    function result(out, s, texts, typed) {
      out.innerHTML = '';
      var j = judge(texts, s.keys), all = j.n === s.keys.length;
      out.appendChild(el('div', { 'class': 'heard' }, '<span class="small">' + (typed ? 'You wrote' : 'I heard') + '</span><br>' + esc(j.raw)));
      out.appendChild(el('ul', { 'class': 'keys' }, s.keys.map(function (k, n) { return '<li class="' + (j.hit[n] ? 'ok' : '') + '">' + k.t + '</li>'; }).join('')));
      j.tips.forEach(function (t) { out.appendChild(el('div', { 'class': 'tip' }, t)); });
      out.appendChild(el('p', { 'class': 'state' }, all && !j.tips.length ? 'Clear and correct.' : j.tips.length ? 'Say it again with that change.' : 'Good try. Say it again with the missing part.'));
      ending(out, s);
    }
    function ending(out, s) {
      var box = el('div', { 'class': 'model' }); box.appendChild(sayBtn(s.audio, s.model)); box.appendChild(el('p', {}, '<span class="small">A good way to say it</span><br>' + s.model)); out.appendChild(box);
      out.appendChild(btn(i < m.steps.length - 1 ? 'Next' : 'Finish', function () { if (i < m.steps.length - 1) { i++; draw(); } else end(); }, true));
      out.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function end() {
      quit(); stopSound(); busy(false); if (o.key) store.set(o.key, { s: 1 });
      host.innerHTML = ''; var w = wrap(true); w.appendChild(el('div', { 'class': 'score' }, '<p class="big">Done</p><p class="ctx">' + (m.bye || 'Now say everything again without reading.') + '</p>'));
      var g = el('div', { 'class': 'rounds' }); g.appendChild(btn('Do it again', function () { i = 0; draw(); }, true)); if (o.back) g.appendChild(btn('Back to the missions', o.back)); w.appendChild(g); host.appendChild(w); toTop(w);
    }
    draw();
    return quit;
  }

  /* one recording: returns the file through ok() */
  function mime() { var l = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'], k; for (k = 0; k < l.length; k++) if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(l[k])) return l[k]; return ''; }
  function recordOnce(b, st, live, ok, fail, keep, max) {
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (str) {
      var type = mime(), mr = type ? new MediaRecorder(str, { mimeType: type }) : new MediaRecorder(str), parts = [], t0 = Date.now(), tick;
      keep(mr, str); live(b, true);
      var show = function () { var s = Math.floor((Date.now() - t0) / 1000); st.textContent = 'Recording ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) + ' · tap to stop'; if (s >= (max || 90) && mr.state !== 'inactive') mr.stop(); };
      show(); tick = setInterval(show, 500);
      mr.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
      mr.onstop = function () { clearInterval(tick); str.getTracks().forEach(function (t) { t.stop(); }); live(b, false); ok(new Blob(parts, { type: (mr.mimeType || type || 'audio/mp4').split(';')[0] })); };
      mr.start();
    }).catch(fail);
  }

  /* a page with several short rounds: {key,kicker,title,lead,note?,rounds:[{id,name,desc,items}],then:{label,href}} */
  function course(o) {
    var main = page(o), host = el('div'); main.appendChild(host);
    function list() {
      busy(false); host.innerHTML = ''; var w = wrap(true), b = el('div');
      w.appendChild(el('h2', {}, 'Choose a round')); if (o.note) w.appendChild(el('div', { 'class': 'tip' }, o.note));
      w.appendChild(b); rounds(b, o.key, o.rounds, start);
      if (o.then) w.appendChild(btn(o.then.label, o.then.href, true));
      host.appendChild(w);
    }
    function start(i) {
      var r = o.rounds[i], n = o.rounds[i + 1];
      quiz(host, { name: r.name, key: o.key + ':' + r.id, items: r.fixed ? r.items : shuffle(r.items), next: n ? { label: 'Next round: ' + n.name, go: function () { start(i + 1); } } : o.then ? { label: o.then.label, go: function () { location.href = o.then.href; } } : null, back: list });
    }
    list();
  }

  window.Sea = { course: course, busy: busy, page: page, wrap: wrap, el: el, esc: esc, shuffle: shuffle, store: store, play: play, stop: stopSound, sayBtn: sayBtn, rounds: rounds, quiz: quiz, mission: mission, btn: btn, bubble: bubble, icon: ICON, toTop: toTop, recordOnce: recordOnce, canRecord: canRecord, inApp: inApp, browserNote: browserNote, judge: judge };
})();
