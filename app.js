// UI logic for the Python compiler page. Needs cc.js (the compiler) loaded first.
const $ = id => document.getElementById(id), code = $('code'), out = $('out'), hlc = $('hlc');
const EX = {
"Hello World": "print(\"Hello, World!\")\n",
"Read input (input())": "# input() reads from the console below; the program pauses until you type.\nname = input(\"Your name: \")\na, b = map(int, input(\"Two numbers: \").split())\nprint(f\"Hello, {name}! {a} + {b} = {a + b}\")\n",
"Classes & inheritance": "class Animal:\n    def __init__(self, name, sound):\n        self.name = name\n        self.sound = sound\n\n    def speak(self):\n        return f\"{self.name} says {self.sound}\"\n\n    def __str__(self):\n        return f\"Animal({self.name})\"\n\n\nclass Dog(Animal):\n    def __init__(self, name):\n        super().__init__(name, \"woof\")\n        self.tricks = []\n\n    def learn(self, trick):\n        self.tricks.append(trick)\n        return self\n\n\nclass Vec:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n\n    def __add__(self, o):\n        return Vec(self.x + o.x, self.y + o.y)\n\n    def __eq__(self, o):\n        return self.x == o.x and self.y == o.y\n\n    def __repr__(self):\n        return f\"Vec({self.x}, {self.y})\"\n\n\nd = Dog(\"Rex\").learn(\"sit\").learn(\"roll\")\nprint(d.speak(), d.tricks, d)\nprint(Vec(1, 2) + Vec(3, 4), Vec(1, 1) == Vec(1, 1))\n",
"Lists, dicts, collections": "words = \"the cat and the hat and the bat\".split()\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\nfor w, n in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0])):\n    print(f\"{w:<4} {n}\")\n\nnums = [5, 3, 8, 1, 9, 2]\nprint(sorted(nums), sum(nums), max(nums), min(nums))\nprint([n * n for n in nums if n % 2 == 1])\nprint({n: n % 3 for n in nums[:3]}, {n % 3 for n in nums})\nprint(nums[1:4], nums[::-1], nums[-2:])\na, *rest = nums\nprint(a, rest)\nfor i, (x, y) in enumerate(zip(\"abc\", [1, 2, 3])):\n    print(i, x, y)\nfrom collections import Counter, defaultdict, deque\nprint(Counter(\"mississippi\").most_common(2))\ng = defaultdict(list)\nfor w in words:\n    g[len(w)].append(w)\nprint(dict(g))\nq = deque([1, 2, 3]); q.appendleft(0); q.pop()\nprint(q)\n",
"Generators, closures, exceptions": "def fib():\n    a, b = 0, 1\n    while True:\n        yield a\n        a, b = b, a + b\n\ndef take(n, it):\n    out = []\n    for x in it:\n        if len(out) == n:\n            break\n        out.append(x)\n    return out\n\ndef make_counter():\n    n = 0\n    def inc():\n        nonlocal n\n        n += 1\n        return n\n    return inc\n\ndef total(*args, **kw):\n    return sum(args) + sum(kw.values())\n\ndef safe_div(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError as e:\n        print(\"error:\", e)\n        return None\n    finally:\n        print(\"done\")\n\nprint(take(10, fib()))\nc = make_counter(); c(); print(c(), c())\nprint(total(1, 2, 3, x=10, y=20))\nprint(safe_div(1, 0), safe_div(6, 3))\ntry:\n    int(\"abc\")\nexcept ValueError as e:\n    print(\"ValueError:\", e)\ntry:\n    raise KeyError(\"missing\")\nexcept (KeyError, IndexError) as e:\n    print(type(e).__name__, e)\nprint(round(3.14159, 2), 10 ** 20, 7 % -3, -7 // 2, abs(-2.5), divmod(17, 5))\nprint(\"%d items, %.2f avg, %s\" % (3, 2.5, \"ok\"), \"a,b\".split(\",\"), \"-\".join([\"x\", \"y\"]))\n"
};

// ---------- syntax highlighting ----------
const CTL = new Set('and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while yield'.split(' '));
const TYPES = new Set('int float str bool list dict set tuple range object type Exception ValueError TypeError KeyError IndexError ZeroDivisionError'.split(' '));
const CONSTS = new Set('None True False self cls'.split(' '));
const TOKEN = /(#[^\n]*)|((?:[rRuUfF]|[rR][fF]|[fF][rR])?(?:"""[\s\S]*?(?:"""|$)|\'\'\'[\s\S]*?(?:\'\'\'|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(^[ \t]*@[A-Za-z_][\w.]*)|((?!x)x)|(\b0[xX][0-9a-fA-F_]+\b|\b0[bBoO][0-7_]+\b|\b\d[\d_]*\.?[\d_]*(?:[eE][+-]?\d+)?\b|\.\d+\b)|([A-Za-z_]\w*)|([\s\S])/gm;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function highlight(src){
  let html = '';
  TOKEN.lastIndex = 0;
  let m, afterInclude = false;
  while((m = TOKEN.exec(src)) !== null){
    const t = m[0];
    if(m[1]) html += `<span class="k-com">${esc(t)}</span>`;
    else if(m[2]) html += `<span class="k-str">${esc(t)}</span>`;
    else if(m[3]){ html += `<span class="k-pre">${esc(t)}</span>`; afterInclude = /include/.test(t); continue; }
    else if(m[4]) html += afterInclude ? `<span class="k-str">${esc(t)}</span>` : esc(t);
    else if(m[5]) html += `<span class="k-num">${esc(t)}</span>`;
    else if(m[6]){
      let cls = '';
      if(CTL.has(t)) cls = 'k-ctl';
      else if(TYPES.has(t)) cls = 'k-type';
      else if(CONSTS.has(t) || (/^[A-Z][A-Z0-9_]{2,}$/.test(t))) cls = 'k-const';
      else if(/^\s*\(/.test(src.slice(TOKEN.lastIndex, TOKEN.lastIndex + 40))) cls = 'k-fn';
      html += cls ? `<span class="${cls}">${esc(t)}</span>` : esc(t);
    } else html += esc(t);
    if(!/^\s*$/.test(t)) afterInclude = false;
  }
  return html + '\n ';
}
const SAVE_KEY = 'python-code';   // sessionStorage: survives page reloads in this tab, cleared when the tab is closed
function paint(){ hlc.innerHTML = highlight(code.value); syncScroll(); try { sessionStorage.setItem(SAVE_KEY, code.value); } catch(e){} }
function syncScroll(){ hlc.style.transform = `translate(${-code.scrollLeft}px, ${-code.scrollTop}px)`; }
code.addEventListener('input', paint);
code.addEventListener('scroll', syncScroll);
code.addEventListener('keydown', e => {
  if(e.key === 'Tab'){ e.preventDefault(); code.setRangeText('    ', code.selectionStart, code.selectionEnd, 'end'); paint(); }
  else if(e.key === 'Enter' && (e.ctrlKey || e.metaKey)){ e.preventDefault(); run(); }
  else if(e.key === 'Enter' && !e.shiftKey && !e.altKey){
    const s = code.selectionStart, v = code.value, ls = v.lastIndexOf('\n', s - 1) + 1;
    let ind = /^[ \t]*/.exec(v.slice(ls, s))[0];
    if(/\{\s*$/.test(v.slice(ls, s))) ind += '    ';
    e.preventDefault(); code.setRangeText('\n' + ind, s, code.selectionEnd, 'end'); paint();
  }
});
for(const k in EX){ const o = document.createElement('option'); o.textContent = k; $('ex').appendChild(o); }
$('ex').onchange = () => { code.value = EX[$('ex').value]; code.scrollTop = 0; paint(); };
let saved = null; try { saved = sessionStorage.getItem(SAVE_KEY); } catch(e){}
code.value = saved !== null ? saved : EX["Hello World"]; paint();

// ---------- run / interactive console ----------
let sess = null, worker = null, runId = 0, workerBroken = false, pending = null, live = null;
const FALLBACK_TIMEOUT = 20000;   // only used when Web Workers are unavailable (e.g. opened from file://)
function span(cls, text){ const s = document.createElement('span'); if(cls) s.className = cls; s.textContent = text; return s; }

// --- live (streamed) output while a program is still running ---
function showLive(){
  if(!live || live.shown) return;
  live.shown = true; out.textContent = '';
  $('stop').style.display = ''; $('hint').textContent = 'Running... press Stop to cancel.';
  const buf = live.buf; live.buf = []; appendLive(buf);
}
function pushLive(chunks){ if(!live) return; if(live.shown) appendLive(chunks); else live.buf.push(...chunks); }
function appendLive(chunks){
  const near = out.scrollHeight - out.scrollTop - out.clientHeight < 40;
  for(const c of chunks){
    const dec = live.decs[c.s] || (live.decs[c.s] = new TextDecoder('utf-8'));
    const text = dec.decode(Uint8Array.from(c.t, ch => ch.charCodeAt(0)), {stream: true});
    if(!text) continue;
    if(!live.cur || live.cur.s !== c.s){
      const sp = document.createElement('span');
      if(c.s === 2) sp.className = 'e'; out.appendChild(sp); live.cur = {s: c.s, sp};
    }
    live.cur.sp.appendChild(document.createTextNode(text));   // many small nodes: appending to one huge node copies it every time
  }
  if(near) out.scrollTop = out.scrollHeight;
}
function endLive(){ if(live){ clearTimeout(live.timer); live = null; } $('stop').style.display = 'none'; }

function showPrompt(r){
    const inp = document.createElement('input');
    inp.setAttribute('aria-label', 'Program input'); inp.autocomplete = 'off'; inp.spellcheck = false;
    inp.oninput = () => { inp.style.width = Math.max(6, inp.value.length + 1) + 'ch'; };
    inp.onkeydown = e => {
      if(e.key === 'Enter'){ e.preventDefault(); submit(); }
      else if(e.ctrlKey && e.key.toLowerCase() === 'd'){ e.preventDefault(); sendEOF(); }
    };
    pending = {inp, outLen: r.outLen};
    out.appendChild(inp); inp.focus();
    $('send').style.display = ''; $('eof').style.display = '';
    $('hint').textContent = 'Waiting for input. Type it, then press Enter or Send.';
}

// --- final render (adds the echoed input lines) ---
function render(r){
  endLive();
  out.textContent = '';
  const names = {1: '', 2: 'e', 3: 'in'};
  for(const c of r.chunks) out.appendChild(span(names[c.stream], c.text));
  $('eof').style.display = 'none'; $('send').style.display = 'none'; $('hint').textContent = ''; pending = null;
  if(r.needInput) showPrompt(r);
  else {
    if(r.error) out.appendChild(span('e', '\n' + r.error + '\n'));
    out.appendChild(span('m', `\n[Program exited with code ${r.code} after ${r.ms} ms]`));
  }
  out.scrollTop = out.scrollHeight;
}

function finishStreamed(r){
  endLive(); $('hint').textContent = '';
  if(r.needInput){ showPrompt(r); return; }
  if(r.error) out.appendChild(span('e', '\n' + r.error + '\n'));
  out.appendChild(span('m', `\n[Program exited with code ${r.code} after ${r.ms} ms]`));
  out.scrollTop = out.scrollHeight;
}
// --- running: worker first, main thread as fallback ---
function makeWorker(){
  if(workerBroken) return null;
  try { return new Worker('worker.js'); } catch(e){ workerBroken = true; return null; }
}
(function probe(){
  const w = makeWorker(); if(!w) return;
  const t = setTimeout(() => { workerBroken = true; w.terminate(); }, 2500);
  w.onmessage = e => { if(e.data && e.data.t === 'pong'){ clearTimeout(t); w.terminate(); } };
  w.onerror = ev => { clearTimeout(t); workerBroken = true; if(ev.preventDefault) ev.preventDefault(); };
  w.postMessage({ping: 1});
})();
const runOpts = () => ({stdin: sess.input, eof: sess.eof, marks: sess.marks, startTime: sess.t0});
function stepMain(){
  endLive(); $('hint').textContent = 'Running...';
  const id = runId;
  setTimeout(() => {
    if(id !== runId || !sess) return;
    const o = runOpts(); o.timeoutMs = sess.ticks ? FALLBACK_TIMEOUT : 0;
    render(CC.run(sess.comp, o));
  }, 20);
}
function fallBackToMain(){
  endLive(); sess.useWorker = false;
  if(!sess.ticks){ sess.comp = CC.compile(sess.src, {ticks: true}); sess.ticks = true; }
  stepMain();
}
function step(){
  const id = ++runId;
  if(worker){ worker.terminate(); worker = null; }
  endLive();
  if(sess.deep || !sess.useWorker){ stepMain(); return; }
  const w = makeWorker();
  if(!w){ fallBackToMain(); return; }
  worker = w;
  live = {buf: [], shown: false, decs: {}, cur: null, timer: setTimeout(showLive, 150)};
  w.onmessage = e => {
    if(id !== runId) return;
    const m = e.data;
    if(m.t === 'out') pushLive(m.chunks);
    else if(m.t === 'done'){
      w.terminate(); worker = null;
      if(m.r.error && /stack overflow/i.test(m.r.error) && !sess.deep){
        sess.deep = true; stepMain(); return;   // the page's own thread has a deeper JS stack than a worker
      }
      if(m.r.streamed){ showLive(); finishStreamed(m.r); return; }
      render(m.r);
    }
  };
  w.onerror = ev => { if(id !== runId) return; if(ev.preventDefault) ev.preventDefault(); w.terminate(); worker = null; workerBroken = true; fallBackToMain(); };
  w.postMessage({comp: sess.comp, opts: runOpts()});
}

// --- input handling ---
function commit(){
  if(!pending) return false;
  const v = pending.inp.value;
  sess.marks.push({pos: pending.outLen, text: v + '\n'}); sess.input += v + '\n';
  return true;
}
function submit(){ if(commit()) step(); }
function sendEOF(){
  if(!pending) return;
  if(pending.inp.value !== '') commit();   // keep text typed but not yet sent
  sess.eof = true; step();
}
$('send').onclick = submit;
$('eof').onclick = sendEOF;
$('stop').onclick = () => {
  runId++; if(worker){ worker.terminate(); worker = null; }
  if(live && !live.shown) showLive();
  endLive(); sess = null; pending = null;
  out.appendChild(span('m', '\n[Stopped]')); $('hint').textContent = '';
};
out.addEventListener('click', () => { const i = out.querySelector('input'); if(i && !getSelection().toString()) i.focus(); });

function run(){
  endLive(); runId++; if(worker){ worker.terminate(); worker = null; }
  out.textContent = ''; $('hint').textContent = 'Compiling...'; $('send').style.display = $('eof').style.display = 'none';
  setTimeout(() => {
    const useWorker = !workerBroken;
    let comp;
    try { comp = CC.compile(code.value, {ticks: !useWorker}); }
    catch(e){
      $('hint').textContent = '';
      out.appendChild(span('e', e.line !== undefined ? `File "main.py", line ${e.line}\n${/^\w*(Error|Exception): /.test(e.message) ? e.message : 'SyntaxError: ' + e.message}\n` : 'Compiler error: ' + e.message + '\n'));
      return;
    }
    sess = {comp, src: code.value, ticks: !useWorker, useWorker, input: '', eof: false, marks: [], t0: Date.now(), deep: false};
    step();
  }, 15);
}
$('run').onclick = run;

// ---------- download / open ----------
function download(name, text){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type: 'text/plain'})); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
$('dl-c').onclick = () => download('main.py', code.value);
$('dl-out').onclick = () => download('output.txt', [...out.childNodes].filter(n => n.nodeName !== 'INPUT').map(n => n.textContent).join(''));
$('open').onchange = e => {
  const f = e.target.files[0]; if(!f) return;
  const rd = new FileReader(); rd.onload = () => { code.value = String(rd.result); code.scrollTop = 0; paint(); }; rd.readAsText(f); e.target.value = '';
};
