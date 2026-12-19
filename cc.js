// Python-to-JavaScript compiler + runtime. Standalone: lexer, parser, code generator and runtime in one file.
const CC = (function(){
class CError extends Error { constructor(m, line){ super(m); this.line = line || 0; this.isCE = true; } }
const EXC = {Exception: null, SystemException: 'Exception', ArgumentException: 'SystemException', ArgumentNullException: 'ArgumentException', ArgumentOutOfRangeException: 'ArgumentException', InvalidOperationException: 'SystemException', NotImplementedException: 'SystemException', NotSupportedException: 'SystemException', FormatException: 'SystemException', DivideByZeroException: 'ArithmeticException', ArithmeticException: 'SystemException', OverflowException: 'ArithmeticException', IndexOutOfRangeException: 'SystemException', KeyNotFoundException: 'SystemException', NullReferenceException: 'SystemException', InvalidCastException: 'SystemException', StackOverflowException: 'SystemException', OutOfMemoryException: 'SystemException', ObjectDisposedException: 'InvalidOperationException', TimeoutException: 'SystemException', IOException: 'SystemException', FileNotFoundException: 'IOException', DirectoryNotFoundException: 'IOException', UnauthorizedAccessException: 'SystemException', RankException: 'SystemException', ApplicationException: 'Exception', AggregateException: 'Exception', OperationCanceledException: 'SystemException', EndOfStreamException: 'IOException', ArrayTypeMismatchException: 'SystemException', TaskCanceledException: 'OperationCanceledException', NotFiniteNumberException: 'ArithmeticException', InsufficientMemoryException: 'OutOfMemoryException', PlatformNotSupportedException: 'NotSupportedException'};
const isArr = t => t.length > 2 && t.endsWith(']');
class NeedInput {}
class ExitSignal { constructor(code){ this.code = code; } }
class Fault { constructor(m, c){ this.message = m; this.code = c; this.fault = true; } }
function createRuntime(o){
  const stdinText = o.stdin || '', eofFlag = !!o.eof, timeoutMs = o.timeoutMs || 0;
  let deadline = Date.now() + timeoutMs, suppress = false, inPos = 0;
  const chunks = []; let outTotal = 0, pend = [], lastFlush = 0, dropped = false;
  const MAX_OUT = o.maxOutput || 400 * 1024;
  const toBytes = s => /^[\x00-\x7f]*$/.test(s) ? s : unescape(encodeURIComponent(s));
  function write(stream, s){
    if(suppress || !s) return;
    s = toBytes(s); let over = false;
    if(outTotal + s.length > MAX_OUT){ s = s.slice(0, Math.max(0, MAX_OUT - outTotal)); over = true; }
    outTotal += s.length;
    if(!dropped){ const last = chunks[chunks.length - 1]; if(last && last.s === stream) last.t += s; else chunks.push({s: stream, t: s}); if(o.onOutput && outTotal > 2e6){ dropped = true; chunks.length = 0; } }
    if(o.onOutput){ const pl = pend[pend.length - 1]; if(pl && pl.s === stream) pl.t += s; else pend.push({s: stream, t: s}); const now = Date.now(); if(now - lastFlush > 50){ lastFlush = now; o.onOutput(pend); pend = []; } }
    if(over){ if(o.onOutput && pend.length){ o.onOutput(pend); pend = []; } throw new Fault('Output limit reached (400 KB). The program was stopped.', 1); }
  }
  const L = {};
  L.$w = s => write(1, s); L.$we = s => write(2, s);
  // ---------- base object ----------
  let hid = 0;
  class $Obj { ToString(){ return this.constructor.$n || 'Object'; } Equals(x){ return this === x; } GetHashCode(){ return this.$h || (this.$h = ++hid * 2654435 | 0); } GetType(){ return $typeof(this.constructor.$n || 'Object', this.constructor); } }
  L.$Obj = $Obj;
  class $Type { constructor(n, f, c){ this.Name = n; this.FullName = f; this.$c = c; } ToString(){ return this.FullName; } GetHashCode(){ return $hash(this.FullName); } Equals(x){ return x instanceof $Type && x.FullName === this.FullName; } }
  const PN = {int: 'Int32', long: 'Int64', short: 'Int16', byte: 'Byte', sbyte: 'SByte', uint: 'UInt32', ulong: 'UInt64', ushort: 'UInt16', double: 'Double', float: 'Single', decimal: 'Decimal', bool: 'Boolean', char: 'Char', string: 'String', object: 'Object'};
  const $typeof = (t, c) => { const b = t.replace(/\?$/, ''); if(PN[b]) return new $Type(PN[b], 'System.' + PN[b]); const m = /^([A-Za-z_]\w*)</.exec(b); if(m) return new $Type(m[1] + '`1', 'System.Collections.Generic.' + m[1] + '`1[' + b.slice(m[1].length + 1, -1) + ']'); if(c && c.$full) return new $Type(c.$n, c.$full); return new $Type(b, b, c); };
  L.$typeof = $typeof;
  L.$gettype = v => { if(v == null) throw mkEx('NullReferenceException'); if(typeof v === 'string') return $typeof('string'); if(typeof v === 'number') return $typeof(Number.isInteger(v) ? 'int' : 'double'); if(typeof v === 'bigint') return $typeof('long'); if(typeof v === 'boolean') return $typeof('bool'); if(Array.isArray(v)) return new $Type('Object[]', 'System.Object[]'); return v.GetType(); };
  // ---------- exceptions ----------
  const EXCT = {};
  class Exception extends $Obj {
    constructor(...a){ super(); if(a.length) this.$init(...a); }
    $init(m, i){ if(m instanceof Exception){ i = m; m = undefined; } this.$m = m; this.InnerException = i || null; }
    $cException_0(){ return this; } $cException_1(m){ this.$init(m); return this; } $cException_2(m, i){ this.$init(m, i); return this; }
    get Message(){ return this.$m != null ? this.$m : `Exception of type '${this.constructor.$full || this.constructor.$n}' was thrown.`; } set Message(v){ this.$m = v; }
    get StackTrace(){ return null; } get Source(){ return 'Program'; } get HResult(){ return -2146233088; } get Data(){ return this.$d || (this.$d = new $Dict()); }
    GetBaseException(){ let e = this; while(e.InnerException) e = e.InnerException; return e; }
    ToString(){ return (this.constructor.$full || this.constructor.$n) + ': ' + this.Message + (this.InnerException ? ' ---> ' + this.InnerException.ToString() : ''); }
  }
  Exception.$n = 'Exception'; Exception.$full = 'System.Exception'; Exception.$ifs = new Set(); EXCT.Exception = Exception; L.Exception = Exception;
  const EXN = typeof EXC !== 'undefined' ? EXC : {};
  const NSX = {KeyNotFoundException: 'System.Collections.Generic.', IOException: 'System.IO.', FileNotFoundException: 'System.IO.', DirectoryNotFoundException: 'System.IO.', EndOfStreamException: 'System.IO.', SwitchExpressionException: 'System.Runtime.CompilerServices.'};
  EXN.SwitchExpressionException = 'InvalidOperationException';
  const mk = n => { if(EXCT[n]) return EXCT[n]; const P = mk(EXN[n] || 'Exception'); const C = {[n]: class extends P {}}[n]; C.$n = n; C.$full = (NSX[n] || 'System.') + n; EXCT[n] = C; L[n] = C; return C; };
  for(const n in EXN) if(n !== 'Exception') mk(n);
  const pm = (p, m) => m + ' (Parameter \'' + p + '\')';
  EXCT.ArgumentException.prototype.$init = function(m, p){ if(m instanceof Exception) return Exception.prototype.$init.call(this, m, p); this.$m = m == null ? 'Value does not fall within the expected range.' : p && typeof p === 'string' ? pm(p, m) : m; this.InnerException = p instanceof Exception ? p : null; };
  EXCT.ArgumentNullException.prototype.$init = function(p, m){ this.$m = m ? pm(p, m) : p ? pm(p, 'Value cannot be null.') : 'Value cannot be null.'; };
  EXCT.ArgumentOutOfRangeException.prototype.$init = function(p, m){ this.$m = m ? pm(p, m) : p ? pm(p, 'Specified argument was out of the range of valid values.') : 'Specified argument was out of the range of valid values.'; };
  const mkEx = (n, m) => { const e = new EXCT[n](); if(m !== undefined) e.$m = m; return e; };
  L.$mkEx = mkEx;
  L.$exw = e => {
    if(e instanceof Exception) return e;
    if(e instanceof NeedInput || e instanceof ExitSignal || e instanceof Fault) throw e;
    if(e instanceof RangeError){ if(/call stack/i.test(e.message)) throw e; return mkEx('OutOfMemoryException', 'Array dimensions exceeded supported range.'); }
    if(e instanceof TypeError) return mkEx('NullReferenceException', 'Object reference not set to an instance of an object.');
    if(e instanceof Error) return mkEx('Exception', e.message);
    return e;
  };
  L.$throwx = e => { if(e == null) throw mkEx('NullReferenceException', 'Object reference not set to an instance of an object.'); throw e; };
  L.$swfail = v => { throw mkEx('SwitchExpressionException', 'Non-exhaustive switch expression failed to match its input.'); };
  L.$dispose = x => { if(x != null && x.Dispose) x.Dispose(); };
  // ---------- numbers ----------
  const DBZ = () => mkEx('DivideByZeroException', 'Attempted to divide by zero.');
  L.$idiv = (a, b) => { if(b === 0) throw DBZ(); return (a / b) | 0; };
  L.$imod = (a, b) => { if(b === 0) throw DBZ(); return a % b | 0; };
  L.$udiv = (a, b) => { if(b === 0) throw DBZ(); return Math.floor(a / b) >>> 0; };
  L.$umod = (a, b) => { if(b === 0) throw DBZ(); return (a % b) >>> 0; };
  L.$ldiv = (a, b) => { if(b === 0n) throw DBZ(); return BigInt.asIntN(64, a / b); };
  L.$lmod = (a, b) => { if(b === 0n) throw DBZ(); return a % b; };
  L.$dm = x => typeof x === 'number' && isFinite(x) ? +x.toPrecision(15) : x;
  L.$d2i = x => x !== x ? -2147483648 : x >= 2147483647 ? 2147483647 : x <= -2147483648 ? -2147483648 : Math.trunc(x);
  L.$d2ui = x => x !== x || x <= 0 ? 0 : x >= 4294967295 ? 4294967295 : Math.trunc(x);
  L.$d2l = x => x !== x ? -9223372036854775808n : x >= 9223372036854775807 ? 9223372036854775807n : x <= -9223372036854775808 ? -9223372036854775808n : BigInt(Math.trunc(x));
  L.$d2ul = x => x !== x || x <= 0 ? 0n : x >= 18446744073709551615 ? 18446744073709551615n : BigInt(Math.trunc(x));
  L.$nn = (v, f) => v == null ? null : f(v);
  L.$nv = v => { if(v == null) throw mkEx('InvalidOperationException', 'Nullable object must have a value.'); return v; };
  L.$dflt = (v, d) => v === undefined ? d : v;
  let kk = 0; const chk = () => { if(timeoutMs && Date.now() > deadline) throw new Fault('Time limit exceeded (' + Math.round(timeoutMs / 1000) + ' seconds). The program was stopped.', 1); };
  L.$tick = () => { if(!(++kk & 1048575)) chk(); };
  // ---------- ref / misc ----------
  L.$R = (g, s) => ({get v(){ return g(); }, set v(x){ s(x); }});
  class $Anon extends $Obj { ToString(){ return '{ ' + Object.keys(this).map(k => k + ' = ' + str(this[k])).join(', ') + ' }'; } Equals(x){ return x instanceof $Anon && Object.keys(this).every(k => $eq(this[k], x[k])); } GetHashCode(){ return hashAll(Object.keys(this).map(k => this[k])); } }
  L.$anon = ob => Object.assign(new $Anon(), ob);
  const NF = n => n === 'int' ? 'Int32' : PN[n] || n;
  const tn = v => v === null ? 'null' : typeof v === 'string' ? 'System.String' : typeof v === 'number' ? (Number.isInteger(v) ? 'System.Int32' : 'System.Double') : typeof v === 'bigint' ? 'System.Int64' : typeof v === 'boolean' ? 'System.Boolean' : v.constructor && (v.constructor.$full || v.constructor.$n) || 'System.Object';
  L.$unbox = (v, t) => {
    if(v == null) throw mkEx('NullReferenceException', 'Object reference not set to an instance of an object.');
    const ok = t === 'string' ? typeof v === 'string' : t === 'char' ? typeof v === 'string' : t === 'bool' ? typeof v === 'boolean' : (t === 'long' || t === 'ulong') ? typeof v === 'bigint' : typeof v === 'number';
    if(!ok) throw mkEx('InvalidCastException', `Unable to cast object of type '${tn(v)}' to type 'System.${NF(t)}'.`);
    return v;
  };
  L.$cast = (v, C) => { if(v == null || v instanceof C) return v; throw mkEx('InvalidCastException', `Unable to cast object of type '${tn(v)}' to type '${C.$full || C.$n}'.`); };
  const BI = {IEnumerable: v => Array.isArray(v) || typeof v === 'string' || (v && (v.$arr || v[Symbol.iterator])), IList: Array.isArray, ICollection: v => Array.isArray(v) || (v && v.$arr), IComparable: v => typeof v !== 'object' || (v && v.CompareTo), IDisposable: v => v && v.Dispose, IEquatable: v => v != null, IFormattable: v => typeof v === 'number', IDictionary: v => v instanceof $Dict, ICloneable: v => Array.isArray(v) || typeof v === 'string'};
  const isI = (v, n) => { if(v == null) return false; const c = v.constructor; if(c && c.$ifs){ const ci = (cl) => { while(cl && cl !== Object){ if(cl.$ifs && cl.$ifs.has(n)) return true; cl = Object.getPrototypeOf(cl); } return false; }; if(ci(c)) return true; } return !!(BI[n] && BI[n](v)); };
  L.$isI = isI;
  L.$castI = (v, n) => { if(v == null || isI(v, n)) return v; throw mkEx('InvalidCastException', `Unable to cast object of type '${tn(v)}' to type '${n}'.`); };
  L.$enum = (name, items, flags) => {
    const E = Object.assign({$name: name, $items: items, $flags: !!flags}, items);
    E.$n = v => { for(const k in items) if(items[k] === v) return k; if(flags && v){ const ps = []; let r = v; for(const k in items){ const iv = items[k]; if(iv && (r & iv) === iv){ ps.push(k); r &= ~iv; } } if(ps.length && !r) return ps.reverse().join(', '); } return String(v); };
    return E;
  };
  // ---------- equality / hash / compare / string conversion ----------
  const coll = new Intl.Collator('en');
  const cmp = (a, b) => {
    if(a === b) return 0; if(a == null) return -1; if(b == null) return 1;
    if(typeof a === 'string') return typeof b === 'string' ? Math.sign(coll.compare(a, b)) || (a < b ? -1 : a > b ? 1 : 0) : 0;
    if(typeof a === 'number' || typeof a === 'bigint' || typeof a === 'boolean') return a < b ? -1 : a > b ? 1 : 0;
    if(Array.isArray(a)){ for(let i = 0; i < a.length; i++){ const c = cmp(a[i], b[i]); if(c) return c; } return 0; }
    if(a.CompareTo) return a.CompareTo(b);
    throw mkEx('InvalidOperationException', 'Failed to compare two elements in the array.');
  };
  L.$cmp = cmp;
  const ocmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  const eq = (a, b) => { if(a === b) return true; if(a == null || b == null) return false; if(typeof a !== 'object') return typeof a === 'number' && a !== a && b !== b; if(Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => eq(x, b[i])); return !!a.Equals(b); };
  L.$eq = eq;
  const strHash = s => { let h = 5381; for(let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return h; };
  const hash = v => { if(v == null) return 0; if(typeof v === 'string') return strHash(v); if(typeof v === 'number') return Number.isInteger(v) && Math.abs(v) < 2147483648 ? v | 0 : strHash(String(v)); if(typeof v === 'bigint') return Number(BigInt.asIntN(32, v ^ (v >> 32n))); if(typeof v === 'boolean') return v ? 1 : 0; if(Array.isArray(v)) return hashAll(v); return v.GetHashCode(); };
  const hashAll = a => { let h = 17; for(const x of a) h = (Math.imul(h, 31) + hash(x)) | 0; return h; };
  L.$hash = hash; L.$hashAll = hashAll;
  const dstr = x => {
    if(x !== x) return 'NaN'; if(x === Infinity) return 'Infinity'; if(x === -Infinity) return '-Infinity'; if(x === 0) return Object.is(x, -0) ? '-0' : '0';
    let ex = x.toExponential(), [m, e] = ex.split('e'); let digs = m.replace('-', '').replace('.', '');
    if(digs.length > 9 && Math.fround(x) === x){ for(let p = 1; p <= 9; p++){ const s = x.toExponential(p - 1); if(Math.fround(+s) === x){ [m, e] = s.split('e'); digs = m.replace('-', '').replace('.', ''); break; } } }
    digs = digs.replace(/0+$/, '') || '0'; const E = +e, neg = x < 0 ? '-' : '';
    if(E >= 15 || E < -5){ return neg + digs[0] + (digs.length > 1 ? '.' + digs.slice(1) : '') + 'E' + (E < 0 ? '-' : '+') + String(Math.abs(E)).padStart(2, '0'); }
    if(E < 0) return neg + '0.' + '0'.repeat(-E - 1) + digs;
    if(digs.length <= E + 1) return neg + digs + '0'.repeat(E + 1 - digs.length);
    return neg + digs.slice(0, E + 1) + '.' + digs.slice(E + 1);
  };
  L.$dstr = dstr;
  const str = v => {
    if(v == null) return ''; if(typeof v === 'string') return v; if(typeof v === 'number') return Number.isInteger(v) ? String(v) : dstr(v); if(typeof v === 'bigint') return String(v);
    if(typeof v === 'boolean') return v ? 'True' : 'False';
    if(Array.isArray(v)) return '(' + v.map(str).join(', ') + ')';
    if(typeof v === 'function') return 'System.Func';
    return v.ToString();
  };
  L.$str = str; L.$ss = s => s == null ? '' : s;
  // ---------- formatting ----------
  const group = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const fixed = (x, p) => { if(Math.abs(x) >= 1e21) return BigInt(Math.round(x)).toString() + (p ? '.' + '0'.repeat(p) : ''); return x.toFixed(Math.min(p, 100)); };
  function expo(x, p, ch, minDig){ let s = x.toExponential(p); let [m, e] = s.split('e'); const sg = e[0] === '-' ? '-' : '+'; e = e.replace(/^[+-]/, '').padStart(minDig, '0'); return m + ch + sg + e; }
  function custom(x, f){
    const secs = f.split(';'); let sec = secs[0];
    if(x < 0 && secs.length > 1){ sec = secs[1]; x = -x; } else if(x === 0 && secs.length > 2) sec = secs[2];
    let neg = x < 0 || Object.is(x, -0) && false; if(neg) x = -x;
    let pct = 0; for(const c of sec) if(c === '%') pct++; x = x * Math.pow(100, pct / 1 === 0 ? 0 : 1) ; if(!pct) x = Math.abs(x);
    // tokenise
    let i = 0, pre = '', intP = '', decP = '', post = '', seenDot = false, seenDig = false, comma = false, scale = 0, trailC = 0, expo_ = null; const lit = [];
    const toks = [];
    while(i < sec.length){ const c = sec[i];
      if(c === "'" || c === '"'){ const j = sec.indexOf(c, i + 1); toks.push({l: sec.slice(i + 1, j < 0 ? sec.length : j)}); i = j < 0 ? sec.length : j + 1; continue; }
      if(c === '\\'){ toks.push({l: sec[i + 1] || ''}); i += 2; continue; }
      if((c === 'E' || c === 'e') && /^[Ee][+-]?0+/.test(sec.slice(i))){ const m = /^[Ee]([+-]?)(0+)/.exec(sec.slice(i)); expo_ = {ch: c, plus: m[1], n: m[2].length}; toks.push({e: 1}); i += m[0].length; continue; }
      toks.push(c === '0' || c === '#' || c === '.' || c === ',' ? {d: c} : {l: c}); i++; }
    // locate digit region
    let first = toks.findIndex(t => t.d === '0' || t.d === '#' || t.d === '.'), last = -1; toks.forEach((t, k) => { if(t.d === '0' || t.d === '#' || t.d === '.') last = k; });
    if(first < 0){ return toks.map(t => t.l || '').join('') ; }
    const head = toks.slice(0, first).map(t => t.l !== undefined ? t.l : t.d === ',' ? '' : '').join(''), core = toks.slice(first, last + 1), tail = toks.slice(last + 1);
    const tailS = tail.map(t => t.e ? '\u0001' : t.l !== undefined ? t.l : '').join('');
    const dotAt = core.findIndex(t => t.d === '.'); const ip = dotAt < 0 ? core : core.slice(0, dotAt), dp = dotAt < 0 ? [] : core.slice(dotAt + 1);
    let grp = false, sc = 0; { const ds = ip.filter(t => t.d !== undefined); let lastDig = -1; ds.forEach((t, k) => { if(t.d !== ',') lastDig = k; }); ds.forEach((t, k) => { if(t.d === ','){ if(k > lastDig) sc++; else grp = true; } }); }
    x = x / Math.pow(1000, sc); const ipd = ip.filter(t => t.d === '0' || t.d === '#'), dpd = dp.filter(t => t.d === '0' || t.d === '#');
    let ex = 0; if(expo_ && x !== 0){ ex = Math.floor(Math.log10(x)) - (ipd.length - 1); x = x / Math.pow(10, ex); if(+x.toFixed(dpd.length) >= Math.pow(10, ipd.length)){ x /= 10; ex++; } }
    let s = fixed(x, dpd.length); let [is, ds] = s.split('.'); ds = ds || '';
    let minI = ipd.filter(t => t.d === '0').length; is = is.replace(/^0+/, ''); is = is.padStart(minI, '0');
    let dd = ds.split(''); while(dd.length && dpd[dd.length - 1] && dpd[dd.length - 1].d === '#' && dd[dd.length - 1] === '0') dd.pop();
    // place integer digits into ip pattern (extra digits go leftmost)
    let out = '', k = is.length, nd = ipd.length; let digitsLeft = is.length; let pos = 0;
    const ipOut = []; let di = 0; const ipDigits = is.split(''); let extra = Math.max(0, ipDigits.length - nd);
    let intStr = ''; for(let q = 0; q < ip.length; q++){ const t = ip[q]; if(t.d === '0' || t.d === '#'){ if(di === 0 && extra > 0){ intStr += ipDigits.slice(0, extra + 1).join(''); di = extra + 1; } else { const idx = di; di++; const rem = nd - (ipd.indexOf(t)); intStr += ''; } } }
    // simpler: digits right-aligned, with '#' positions dropped when no digit
    const total = Math.max(ipDigits.length, 0); let digs = ipDigits.slice(); let res = []; let remaining = digs.length;
    for(let q = ipd.length - 1, di2 = digs.length - 1; q >= 0 || di2 >= 0; q--, di2--){ if(di2 >= 0) res.unshift(digs[di2]); else if(ipd[q] && ipd[q].d === '0') res.unshift('0'); }
    let ints = res.join(''); if(grp) ints = group(ints);
    let body = ints + (dd.length || (dp.length && dp.some(t => t.d === '0')) ? (dd.length ? '.' + dd.join('') : '') : '');
    if(dp.length && !dd.length && dpd.some(t => t.d === '0')) body = ints;
    // literals inside the core are rare; ignore
    let r = head + body + tailS;
    if(expo_){ r = r.replace('\u0001', expo_.ch + (ex < 0 ? '-' : expo_.plus === '+' ? '+' : '') + String(Math.abs(ex)).padStart(expo_.n, '0')); }
    if(pct) r = r.replace(/%/g, '') + ''.padEnd(0), r = head + body + tailS.replace(/%/g, '') + '%'.repeat(pct);
    const isZero = !/[1-9]/.test(body);
    return (x0neg(neg, isZero)) + r;
  }
  const x0neg = (n, z) => n && !z ? '-' : '';
  function fmtv(v, f){
    if(v == null) return '';
    if(f === undefined || f === '' || f === null) return str(v);
    if(typeof v === 'string') return v;
    if(typeof v === 'boolean') return v ? 'True' : 'False';
    if(typeof v === 'number' || typeof v === 'bigint'){
      const big = typeof v === 'bigint'; const m = /^([A-Za-z])(\d{0,2})$/.exec(f);
      if(m){
        const c = m[1], uc = c.toUpperCase(); const has = m[2] !== ''; const p = has ? +m[2] : null; const x = big ? v : v; const nx = Number(v); const neg = nx < 0 || Object.is(nx, -0) && false;
        const sgn = neg ? '-' : ''; const ax = big ? (v < 0n ? -v : v) : Math.abs(nx);
        if(!big && !isFinite(nx)) return dstr(nx);
        switch(uc){
          case 'F': return sgn + fixed(Number(ax), p === null ? 2 : p) .replace(/^-/, '') + '' ;
          case 'N': { const s = fixed(Number(ax), p === null ? 2 : p); const [a, b] = s.split('.'); return sgn + group(a) + (b ? '.' + b : ''); }
          case 'D': { let s = String(ax); if(p !== null) s = s.padStart(p, '0'); return sgn + s; }
          case 'X': { let s = (big ? BigInt.asUintN(64, v) : (nx < 0 ? nx >>> 0 : nx)).toString(16); if(p !== null) s = s.padStart(p, '0'); return c === 'x' ? s : s.toUpperCase(); }
          case 'B': { let s = (big ? BigInt.asUintN(64, v) : (nx < 0 ? nx >>> 0 : nx)).toString(2); if(p !== null) s = s.padStart(p, '0'); return s; }
          case 'E': return (neg ? '-' : '') + expo(Number(ax), p === null ? 6 : p, c, 3);
          case 'P': { const s = fixed(Number(ax) * 100, p === null ? 2 : p); const [a, b] = s.split('.'); return sgn + group(a) + (b ? '.' + b : '') + '%'; }
          case 'C': { const s = fixed(Number(ax), p === null ? 2 : p); const [a, b] = s.split('.'); return (neg ? '-' : '') + '$' + group(a) + (b ? '.' + b : ''); }
          case 'G': case 'R': { if(big || Number.isInteger(nx) && p === null) return String(v); if(p === null) return dstr(nx); let s = nx.toPrecision(p || 15); if(s.includes('e')){ s = expo(nx, (p || 15) - 1, 'E', 2).replace(/\.?0+E/, 'E'); } else if(s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s; }
        }
      }
      return custom(Number(v), f);
    }
    if(v.ToString && v.ToString.length >= 0 && typeof v.ToStringF === 'function') return v.ToStringF(f);
    return str(v);
  }
  L.$fmtv = fmtv;
  L.$pad = (s, a) => a < 0 ? s.padEnd(-a) : s.padStart(a);
  const fmt = (f, args) => {
    if(f == null) throw mkEx('ArgumentNullException', "Value cannot be null. (Parameter 'format')");
    let out = '', i = 0;
    while(i < f.length){
      const c = f[i];
      if(c === '{'){ if(f[i + 1] === '{'){ out += '{'; i += 2; continue; } const j = f.indexOf('}', i); const m = j < 0 ? null : /^(\d+)(?:,(-?\d+))?(?::(.*))?$/s.exec(f.slice(i + 1, j)); if(!m) throw mkEx('FormatException', 'Input string was not in a correct format.'); const idx = +m[1]; if(idx >= args.length) throw mkEx('FormatException', 'Index (zero based) must be greater than or equal to zero and less than the size of the argument list.'); let s = fmtv(args[idx], m[3]); if(m[2]) s = +m[2] < 0 ? s.padEnd(-m[2]) : s.padStart(+m[2]); out += s; i = j + 1; continue; }
      if(c === '}'){ if(f[i + 1] === '}'){ out += '}'; i += 2; continue; } throw mkEx('FormatException', 'Input string was not in a correct format.'); }
      out += c; i++;
    }
    return out;
  };
  L.$fmt = fmt;
  // ---------- arrays / lists ----------
  const oob = () => mkEx('IndexOutOfRangeException', 'Index was outside the bounds of the array.');
  L.$ai = (a, i) => { if(i < 0 || i >= a.length) throw oob(); return a[i]; };
  L.$ast = (a, i, v) => { if(i < 0 || i >= a.length) throw oob(); return a[i] = v; };
  const lerr = () => mkEx('ArgumentOutOfRangeException', "Index was out of range. Must be non-negative and less than the size of the collection. (Parameter 'index')");
  L.$li = (a, i) => { if(i < 0 || i >= a.length) throw lerr(); return a[i]; };
  L.$lst = (a, i, v) => { if(i < 0 || i >= a.length) throw lerr(); return a[i] = v; };
  L.$sat = (s, i) => { if(i < 0 || i >= s.length) throw mkEx('IndexOutOfRangeException', 'Index was outside the bounds of the array.'); return s[i]; };
  L.$len = a => { let n = 1; while(Array.isArray(a)){ n *= a.length; a = a[0]; if(n === 0) break; } return n; };
  L.$arr = function(a, b){ if(arguments.length < 2) return Array.from(it(a)); if(a < 0) throw mkEx('OverflowException', 'Arithmetic operation resulted in an overflow.'); return new Array(a).fill(b); };
  L.$arrf = (n, mkf) => { if(n < 0) throw mkEx('OverflowException', 'Arithmetic operation resulted in an overflow.'); const r = new Array(n); for(let i = 0; i < n; i++) r[i] = mkf(); return r; };
  L.$arrN = (dims, mkf) => { const rec = d => { if(dims[d] < 0) throw mkEx('OverflowException', 'Arithmetic operation resulted in an overflow.'); const r = new Array(dims[d]); for(let i = 0; i < dims[d]; i++) r[i] = d === dims.length - 1 ? mkf() : rec(d + 1); return r; }; return rec(0); };
  L.$flat = a => { const r = []; const rec = x => { for(const y of x) Array.isArray(y) ? rec(y) : r.push(y); }; rec(a); return r; };
  L.$hat = n => ({hat: n});
  L.$rng = (o, a, b) => { const n = o.length; const rs = x => x === null ? null : x.hat !== undefined ? n - x.hat : x; let s = rs(a), e = rs(b); if(s === null) s = 0; if(e === null) e = n; if(s < 0 || e > n || s > e) throw mkEx('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values."); return typeof o === 'string' ? o.slice(s, e) : o.slice(s, e); };
  L.$dynidx = (o, i) => { if(o == null) throw mkEx('NullReferenceException'); if(o instanceof $Dict) return o.$get(i); return o[i]; };
  const num = (a, b) => typeof a === 'bigint' || typeof b === 'bigint' ? [BigInt(a), BigInt(b)] : [a, b];
  L.$dop = (op, a, b) => {
    if(op === '+' && (typeof a === 'string' || typeof b === 'string')) return str(a) + str(b);
    if(op === '==') return eq(a, b); if(op === '!=') return !eq(a, b);
    if(a == null || b == null) throw mkEx('NullReferenceException');
    [a, b] = num(a, b);
    switch(op){ case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return typeof a === 'bigint' ? a / b : Number.isInteger(a) && Number.isInteger(b) ? (b === 0 ? (() => { throw DBZ(); })() : Math.trunc(a / b)) : a / b; case '%': return a % b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; case '&': return a & b; case '|': return a | b; case '^': return a ^ b; }
    throw mkEx('NotSupportedException', 'Operator ' + op);
  };
  L.$dop1 = (op, x) => op === '-' ? -x : op === '!' ? !x : op === '~' ? ~x : +x;
  const it = x => {
    if(Array.isArray(x)) return x; if(x == null) throw mkEx('ArgumentNullException', "Value cannot be null. (Parameter 'source')");
    if(typeof x === 'string') return Array.from(x);
    if(x.$arr) return x.$arr(); if(x[Symbol.iterator]) return x;
    if(x.GetEnumerator){ const e = x.GetEnumerator(); return {*[Symbol.iterator](){ while(e.MoveNext()) yield e.Current; }}; }
    throw mkEx('InvalidOperationException', 'Object is not enumerable.');
  };
  L.$it = it;
  const toA = x => Array.isArray(x) ? x : Array.from(it(x));
  const asCmp = c => c == null ? cmp : typeof c === 'function' ? c : (a, b) => c.Compare(a, b);
  // ---------- hash keyed collections ----------
  const prim = k => k === null || k === undefined ? '\u0000N' : typeof k === 'object' ? null : k;
  const kf = k => { const p = prim(k); if(p !== null) return (typeof k === 'bigint' ? '\u0000b' : typeof k === 'boolean' ? '\u0000t' : '') + p; if(Array.isArray(k)) return '\u0000[' + k.map(x => String(kf(x)) ).join('\u0001') + ']'; return null; };
  const custom_ = k => k !== null && typeof k === 'object' && !Array.isArray(k) && k.Equals !== $Obj.prototype.Equals;
  class $KVP extends $Obj { constructor(k, v){ super(); this.Key = k; this.Value = v; } ToString(){ return '[' + str(this.Key) + ', ' + str(this.Value) + ']'; } Deconstruct(a, b){ a.v = this.Key; b.v = this.Value; } Equals(o){ return o instanceof $KVP && eq(this.Key, o.Key) && eq(this.Value, o.Value); } GetHashCode(){ return hashAll([this.Key, this.Value]); } }
  L.$KVP = $KVP;
  class KM {
    constructor(sorted, cmpf){ this.m = new Map(); this.h = new Map(); this.sorted = sorted; this.cf = asCmp(cmpf); this.cache = null; }
    find(k){ if(custom_(k)){ const b = this.h.get(k.GetHashCode()); if(b) for(const e of b) if(e.Key === k || e.Key.Equals(k)) return e; return undefined; } const id = kf(k); return this.m.get(id !== null ? id : k); }
    add(e){ const k = e.Key; this.cache = null; if(custom_(k)){ const hc = k.GetHashCode(); let b = this.h.get(hc); if(!b) this.h.set(hc, b = []); b.push(e); this.m.set(e, e); } else { const id = kf(k); this.m.set(id !== null ? id : k, e); } }
    del(e){ this.cache = null; const k = e.Key; if(custom_(k)){ const b = this.h.get(k.GetHashCode()); b.splice(b.indexOf(e), 1); this.m.delete(e); } else { const id = kf(k); this.m.delete(id !== null ? id : k); } }
    get size(){ return this.m.size; }
    ents(){ if(!this.sorted) return Array.from(this.m.values()); if(!this.cache){ const c = this.cf; this.cache = Array.from(this.m.values()).sort((a, b) => c(a.Key, b.Key)); } return this.cache; }
    clear(){ this.m.clear(); this.h.clear(); this.cache = null; }
  }
  const kmiss = k => mkEx('KeyNotFoundException', `The given key '${str(k)}' was not present in the dictionary.`);
  class $Dict extends $Obj {
    constructor(src, c, sorted){ super(); this.k = new KM(sorted, c); if(src) for(const e of it(src)) this.$set(e.Key, e.Value); }
    static from(src){ return new this(src); }
    get Count(){ return this.k.size; }
    get Keys(){ return this.k.ents().map(e => e.Key); } get Values(){ return this.k.ents().map(e => e.Value); }
    $arr(){ return this.k.ents().slice(); }
    $get(key){ const e = this.k.find(key); if(!e){ if(key == null) throw mkEx('ArgumentNullException', "Value cannot be null. (Parameter 'key')"); throw kmiss(key); } return e.Value; }
    $set(key, v){ if(key == null) throw mkEx('ArgumentNullException', "Value cannot be null. (Parameter 'key')"); const e = this.k.find(key); if(e) e.Value = v; else this.k.add(new $KVP(key, v)); return v; }
    Add(key, v){ if(key == null) throw mkEx('ArgumentNullException', "Value cannot be null. (Parameter 'key')"); if(this.k.find(key)) throw mkEx('ArgumentException', `An item with the same key has already been added. Key: ${str(key)}`); this.k.add(new $KVP(key, v)); }
    TryAdd(key, v){ if(this.k.find(key)) return false; this.k.add(new $KVP(key, v)); return true; }
    TryGetValue(key, r, d){ const e = this.k.find(key); if(e){ r.v = e.Value; return true; } r.v = d; return false; }
    ContainsKey(key){ return !!this.k.find(key); }
    ContainsValue(v){ return this.k.ents().some(e => eq(e.Value, v)); }
    Remove(key, r){ const e = this.k.find(key); if(!e) return false; if(r) r.v = e.Value; this.k.del(e); return true; }
    Clear(){ this.k.clear(); }
    GetValueOrDefault(key, d){ const e = this.k.find(key); return e ? e.Value : d; }
    EnsureCapacity(){ return 0; }
    ToString(){ return 'System.Collections.Generic.Dictionary`2'; }
  }
  L.$Dict = $Dict;
  L.$SDict = class $SDict extends $Dict { constructor(src, c){ super(src, c, true); } };
  class $Set extends $Obj {
    constructor(src, c, sorted){ super(); this.k = new KM(sorted, c); if(src) for(const x of it(src)) this.Add(x); }
    get Count(){ return this.k.size; } get Min(){ const a = this.k.ents(); return a.length ? a[0].Key : undefined; } get Max(){ const a = this.k.ents(); return a.length ? a[a.length - 1].Key : undefined; }
    $arr(){ return this.k.ents().map(e => e.Key); }
    Add(x){ if(this.k.find(x)) return false; this.k.add({Key: x}); return true; }
    Contains(x){ return !!this.k.find(x); }
    Remove(x){ const e = this.k.find(x); if(!e) return false; this.k.del(e); return true; }
    Clear(){ this.k.clear(); }
    UnionWith(o){ for(const x of toA(o)) this.Add(x); }
    IntersectWith(o){ const s = new $Set(o); for(const x of this.$arr()) if(!s.Contains(x)) this.Remove(x); }
    ExceptWith(o){ for(const x of toA(o)) this.Remove(x); }
    SymmetricExceptWith(o){ for(const x of toA(new $Set(o))) this.Contains(x) ? this.Remove(x) : this.Add(x); }
    IsSubsetOf(o){ const s = new $Set(o); return this.$arr().every(x => s.Contains(x)); }
    IsSupersetOf(o){ return toA(o).every(x => this.Contains(x)); }
    IsProperSubsetOf(o){ const s = new $Set(o); return this.IsSubsetOf(s) && s.Count > this.Count; }
    IsProperSupersetOf(o){ const s = new $Set(o); return this.IsSupersetOf(s) && this.Count > s.Count; }
    Overlaps(o){ return toA(o).some(x => this.Contains(x)); }
    SetEquals(o){ const s = new $Set(o); return s.Count === this.Count && this.IsSubsetOf(s); }
    RemoveWhere(f){ let n = 0; for(const x of this.$arr()) if(f(x)){ this.Remove(x); n++; } return n; }
    TryGetValue(x, r, d){ const e = this.k.find(x); if(e){ r.v = e.Key; return true; } r.v = d; return false; }
    GetViewBetween(a, b){ const s = new $SSet(); for(const x of this.$arr()) if(cmp(x, a) >= 0 && cmp(x, b) <= 0) s.Add(x); return s; }
    ToString(){ return 'System.Collections.Generic.HashSet`1'; }
  }
  class $SSet extends $Set { constructor(src, c){ super(src, c, true); } }
  L.$Set = $Set; L.$SSet = $SSet;
  class $Queue extends $Obj { constructor(src){ super(); this.a = src ? Array.from(it(src)) : []; this.h = 0; }
    get Count(){ return this.a.length - this.h; } $arr(){ return this.a.slice(this.h); }
    Enqueue(x){ this.a.push(x); }
    Dequeue(){ if(this.h >= this.a.length) throw mkEx('InvalidOperationException', 'Queue empty.'); const x = this.a[this.h]; this.a[this.h++] = undefined; if(this.h > 1024 && this.h * 2 > this.a.length){ this.a = this.a.slice(this.h); this.h = 0; } return x; }
    Peek(){ if(this.h >= this.a.length) throw mkEx('InvalidOperationException', 'Queue empty.'); return this.a[this.h]; }
    TryDequeue(r, d){ if(this.h >= this.a.length){ r.v = d; return false; } r.v = this.Dequeue(); return true; }
    TryPeek(r, d){ if(this.h >= this.a.length){ r.v = d; return false; } r.v = this.a[this.h]; return true; }
    Clear(){ this.a = []; this.h = 0; } Contains(x){ return this.$arr().some(y => eq(x, y)); } ToArray(){ return this.$arr(); } ToString(){ return 'System.Collections.Generic.Queue`1'; } }
  class $Stack extends $Obj { constructor(src){ super(); this.a = src ? Array.from(it(src)) : []; }
    get Count(){ return this.a.length; } $arr(){ return this.a.slice().reverse(); }
    Push(x){ this.a.push(x); } Pop(){ if(!this.a.length) throw mkEx('InvalidOperationException', 'Stack empty.'); return this.a.pop(); } Peek(){ if(!this.a.length) throw mkEx('InvalidOperationException', 'Stack empty.'); return this.a[this.a.length - 1]; }
    TryPop(r, d){ if(!this.a.length){ r.v = d; return false; } r.v = this.a.pop(); return true; } TryPeek(r, d){ if(!this.a.length){ r.v = d; return false; } r.v = this.a[this.a.length - 1]; return true; }
    Clear(){ this.a = []; } Contains(x){ return this.a.some(y => eq(x, y)); } ToArray(){ return this.$arr(); } ToString(){ return 'System.Collections.Generic.Stack`1'; } }
  L.$Queue = $Queue; L.$Stack = $Stack;
  class LNode { constructor(v){ this.Value = v; this.Next = null; this.Previous = null; this.List = null; } }
  L.$LL = class $LL extends $Obj { constructor(src){ super(); this.First = null; this.Last = null; this.n = 0; if(src) for(const x of it(src)) this.AddLast(x); }
    get Count(){ return this.n; } $arr(){ const r = []; for(let p = this.First; p; p = p.Next) r.push(p.Value); return r; }
    AddFirst(v){ const nd = v instanceof LNode ? v : new LNode(v); nd.Next = this.First; nd.Previous = null; if(this.First) this.First.Previous = nd; else this.Last = nd; this.First = nd; this.n++; return nd; }
    AddLast(v){ const nd = v instanceof LNode ? v : new LNode(v); nd.Previous = this.Last; nd.Next = null; if(this.Last) this.Last.Next = nd; else this.First = nd; this.Last = nd; this.n++; return nd; }
    $rm(nd){ if(nd.Previous) nd.Previous.Next = nd.Next; else this.First = nd.Next; if(nd.Next) nd.Next.Previous = nd.Previous; else this.Last = nd.Previous; this.n--; }
    RemoveFirst(){ if(!this.First) throw mkEx('InvalidOperationException', 'The LinkedList is empty.'); this.$rm(this.First); } RemoveLast(){ if(!this.Last) throw mkEx('InvalidOperationException', 'The LinkedList is empty.'); this.$rm(this.Last); }
    Remove(v){ const nd = v instanceof LNode ? v : this.Find(v); if(!nd) return false; this.$rm(nd); return true; }
    Find(v){ for(let p = this.First; p; p = p.Next) if(eq(p.Value, v)) return p; return null; } Contains(v){ return !!this.Find(v); } Clear(){ this.First = this.Last = null; this.n = 0; } ToString(){ return 'System.Collections.Generic.LinkedList`1'; } };
  L.$PQ = class $PQ extends $Obj { constructor(c){ super(); this.n = []; this.c = c ? asCmp(c) : cmp; }
    get Count(){ return this.n.length; } $arr(){ return this.n.map(x => x[0]); }
    Enqueue(e, p){ const n = this.n; let i = n.length; n.push(null); const nd = [e, p]; while(i > 0){ const par = (i - 1) >> 2; if(this.c(p, n[par][1]) < 0){ n[i] = n[par]; i = par; } else break; } n[i] = nd; }
    $pop(){ const n = this.n; const root = n[0]; const last = n.pop(); const sz = n.length; if(sz > 0){ let i = 0, c; while((c = (i << 2) + 1) < sz){ let mi = c, mc = n[c]; const ub = Math.min(c + 4, sz); for(let j = c + 1; j < ub; j++) if(this.c(n[j][1], mc[1]) < 0){ mc = n[j]; mi = j; } if(this.c(last[1], mc[1]) <= 0) break; n[i] = mc; i = mi; } n[i] = last; } return root; }
    Dequeue(){ if(!this.n.length) throw mkEx('InvalidOperationException', 'Queue empty.'); return this.$pop()[0]; }
    Peek(){ if(!this.n.length) throw mkEx('InvalidOperationException', 'Queue empty.'); return this.n[0][0]; }
    TryDequeue(re, rp, de, dp){ if(!this.n.length){ re.v = de; rp.v = dp; return false; } const x = this.$pop(); re.v = x[0]; rp.v = x[1]; return true; }
    TryPeek(re, rp, de, dp){ if(!this.n.length){ re.v = de; rp.v = dp; return false; } re.v = this.n[0][0]; rp.v = this.n[0][1]; return true; }
    EnqueueDequeue(e, p){ this.Enqueue(e, p); return this.Dequeue(); } Clear(){ this.n = []; } };
  // ---------- StringBuilder ----------
  L.$SB = class $SB extends $Obj { constructor(s){ super(); this.s = s || ''; }
    get Length(){ return this.s.length; } set Length(n){ this.s = n <= this.s.length ? this.s.slice(0, n) : this.s.padEnd(n, '\0'); } get Capacity(){ return Math.max(16, this.s.length); }
    Append(x, n){ if(Array.isArray(x)) x = x.join(''); this.s += typeof n === 'number' ? str(x).repeat(n) : str(x); return this; }
    AppendLine(x){ this.s += (x === undefined ? '' : str(x)) + '\n'; return this; } AppendFormat(f, ...a){ this.s += fmt(f, a.length === 1 && Array.isArray(a[0]) ? a[0] : a); return this; }
    Insert(i, x){ if(i < 0 || i > this.s.length) throw mkEx('ArgumentOutOfRangeException', "Index was out of range. Must be non-negative and less than or equal to the size of the collection. (Parameter 'index')"); this.s = this.s.slice(0, i) + str(x) + this.s.slice(i); return this; }
    Remove(i, n){ if(i < 0 || n < 0 || i + n > this.s.length) throw mkEx('ArgumentOutOfRangeException', 'Index and length must refer to a location within the string.'); this.s = this.s.slice(0, i) + this.s.slice(i + n); return this; }
    Replace(a, b){ this.s = this.s.split(a).join(b); return this; } Clear(){ this.s = ''; return this; } ToString(){ return this.s; } Equals(o){ return o instanceof L.$SB && o.s === this.s; }
    $at(i){ if(i < 0 || i >= this.s.length) throw mkEx('IndexOutOfRangeException', 'Index was outside the bounds of the array.'); return this.s[i]; } };
  // ---------- Random (.NET compatible when seeded) ----------
  L.$Rnd = class $Rnd extends $Obj { constructor(seed){ super(); if(seed === undefined || seed === null) seed = (Date.now() ^ (Math.random() * 2147483647)) | 0; const S = new Array(56).fill(0); const MB = 2147483647; let sub = seed === -2147483648 ? MB : Math.abs(seed); let mj = 161803398 - sub; S[55] = mj; let mk_ = 1; for(let i = 1; i < 55; i++){ const ii = (21 * i) % 55; S[ii] = mk_; mk_ = mj - mk_; if(mk_ < 0) mk_ += MB; mj = S[ii]; } for(let k = 1; k < 5; k++) for(let i = 1; i < 56; i++){ S[i] -= S[1 + (i + 30) % 55]; if(S[i] < 0) S[i] += MB; } this.S = S; this.a = 0; this.b = 21; }
    $s(){ const S = this.S; let a = this.a + 1, b = this.b + 1; if(a >= 56) a = 1; if(b >= 56) b = 1; let r = S[a] - S[b]; if(r === 2147483647) r--; if(r < 0) r += 2147483647; S[a] = r; this.a = a; this.b = b; return r; }
    $d(){ return this.$s() * (1.0 / 2147483647); }
    Next(a, b){ if(a === undefined) return this.$s(); if(b === undefined){ if(a < 0) throw mkEx('ArgumentOutOfRangeException', "'maxValue' must be greater than zero. (Parameter 'maxValue')"); return Math.floor(this.$d() * a); } if(a > b) throw mkEx('ArgumentOutOfRangeException', "'minValue' cannot be greater than maxValue. (Parameter 'minValue')"); return Math.floor(this.$d() * (b - a)) + a; }
    NextDouble(){ return this.$d(); } NextSingle(){ return Math.fround(this.$d()); } NextInt64(a, b){ if(a === undefined){ a = 0n; b = 9223372036854775807n; } else if(b === undefined){ b = a; a = 0n; } const r = BigInt(Math.floor(this.$d() * 4503599627370496)) * 2048n + BigInt(this.$s() & 2047); return a + r % (b - a); }
    NextBytes(arr){ for(let i = 0; i < arr.length; i++) arr[i] = this.$s() % 256; } };
  // ---------- Stopwatch, TimeSpan, DateTime ----------
  const now = () => typeof performance !== 'undefined' ? performance.now() : Date.now();
  class $TS extends $Obj { constructor(ms){ super(); this.ms = ms; }
    static make(...a){ if(a.length === 1) return new $TS(Number(a[0]) / 10000); if(a.length === 3) return new $TS(((a[0] * 60 + a[1]) * 60 + a[2]) * 1000); if(a.length === 4) return new $TS((((a[0] * 24 + a[1]) * 60 + a[2]) * 60 + a[3]) * 1000); return new $TS((((a[0] * 24 + a[1]) * 60 + a[2]) * 60 + a[3]) * 1000 + (a[4] || 0)); }
    get TotalMilliseconds(){ return this.ms; } get TotalSeconds(){ return this.ms / 1000; } get TotalMinutes(){ return this.ms / 60000; } get TotalHours(){ return this.ms / 3600000; } get TotalDays(){ return this.ms / 86400000; }
    get Milliseconds(){ return Math.trunc(this.ms % 1000); } get Seconds(){ return Math.trunc(this.ms / 1000) % 60; } get Minutes(){ return Math.trunc(this.ms / 60000) % 60; } get Hours(){ return Math.trunc(this.ms / 3600000) % 24; } get Days(){ return Math.trunc(this.ms / 86400000); } get Ticks(){ return BigInt(Math.round(this.ms * 10000)); }
    ToString(){ const a = Math.abs(this.ms), p = n => String(n).padStart(2, '0'); const d = Math.trunc(a / 86400000), h = Math.trunc(a / 3600000) % 24, m = Math.trunc(a / 60000) % 60, s = Math.trunc(a / 1000) % 60, fr = Math.round((a % 1000) * 10000); return (this.ms < 0 ? '-' : '') + (d ? d + '.' : '') + p(h) + ':' + p(m) + ':' + p(s) + (fr ? '.' + String(fr).padStart(7, '0') : ''); }
    CompareTo(o){ return ocmp(this.ms, o.ms); } Equals(o){ return o instanceof $TS && o.ms === this.ms; } GetHashCode(){ return hash(this.ms); } }
  L.$TS = $TS;
  L.$SW = class $SW extends $Obj { constructor(){ super(); this.t = 0; this.st = null; } Start(){ if(this.st === null) this.st = now(); } Stop(){ if(this.st !== null){ this.t += now() - this.st; this.st = null; } } Reset(){ this.t = 0; this.st = null; } Restart(){ this.t = 0; this.st = now(); }
    get $e(){ return this.t + (this.st !== null ? now() - this.st : 0); } get ElapsedMilliseconds(){ return BigInt(Math.floor(this.$e)); } get Elapsed(){ return new $TS(this.$e); } get ElapsedTicks(){ return BigInt(Math.floor(this.$e * 1e6)); } get IsRunning(){ return this.st !== null; } };
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  class $DT extends $Obj { constructor(y, mo, d, h, mi, s, ms){ super(); if(y === undefined) this.d = new Date(1, 0, 1); else if(mo === undefined) this.d = new Date(Number(y) / 10000 - 62135596800000); else { this.d = new Date(y, mo - 1, d, h || 0, mi || 0, s || 0, ms || 0); this.d.setFullYear(y); } }
    static $w(d){ const r = new $DT(); r.d = d; return r; } static now(){ return $DT.$w(new Date()); } static today(){ const n = new Date(); return $DT.$w(new Date(n.getFullYear(), n.getMonth(), n.getDate())); } static min(){ return new $DT(1, 1, 1); } static max(){ return new $DT(9999, 12, 31, 23, 59, 59, 999); }
    get Year(){ return this.d.getFullYear(); } get Month(){ return this.d.getMonth() + 1; } get Day(){ return this.d.getDate(); } get Hour(){ return this.d.getHours(); } get Minute(){ return this.d.getMinutes(); } get Second(){ return this.d.getSeconds(); } get Millisecond(){ return this.d.getMilliseconds(); } get DayOfWeek(){ return this.d.getDay(); }
    get DayOfYear(){ return Math.round((new Date(this.Year, this.d.getMonth(), this.Day) - new Date(this.Year, 0, 1)) / 86400000) + 1; } get Date(){ return new $DT(this.Year, this.Month, this.Day); } get Ticks(){ return BigInt(this.d.getTime() + 62135596800000) * 10000n; } get TimeOfDay(){ return new $TS(((this.Hour * 60 + this.Minute) * 60 + this.Second) * 1000 + this.Millisecond); }
    $add(f){ const r = new Date(this.d.getTime()); f(r); return $DT.$w(r); }
    AddDays(n){ return $DT.$w(new Date(this.d.getTime() + n * 86400000)); } AddHours(n){ return $DT.$w(new Date(this.d.getTime() + n * 3600000)); } AddMinutes(n){ return $DT.$w(new Date(this.d.getTime() + n * 60000)); } AddSeconds(n){ return $DT.$w(new Date(this.d.getTime() + n * 1000)); } AddMilliseconds(n){ return $DT.$w(new Date(this.d.getTime() + n)); }
    AddMonths(n){ return this.$add(r => { const day = r.getDate(); r.setDate(1); r.setMonth(r.getMonth() + n); r.setDate(Math.min(day, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate())); }); } AddYears(n){ return this.AddMonths(12 * n); }
    Subtract(o){ return o instanceof $TS ? $DT.$w(new Date(this.d.getTime() - o.ms)) : new $TS(this.d.getTime() - o.d.getTime()); } CompareTo(o){ return ocmp(this.d.getTime(), o.d.getTime()); } Equals(o){ return o instanceof $DT && +o.d === +this.d; } GetHashCode(){ return hash(this.d.getTime()); }
    ToShortDateString(){ return `${this.Month}/${this.Day}/${this.Year}`; } ToLongDateString(){ return `${DAYS[this.DayOfWeek]}, ${MON[this.d.getMonth()]} ${this.Day}, ${this.Year}`; } ToShortTimeString(){ const h = this.Hour % 12 || 12; return `${h}:${String(this.Minute).padStart(2, '0')} ${this.Hour < 12 ? 'AM' : 'PM'}`; } ToLongTimeString(){ const h = this.Hour % 12 || 12; return `${h}:${String(this.Minute).padStart(2, '0')}:${String(this.Second).padStart(2, '0')} ${this.Hour < 12 ? 'AM' : 'PM'}`; }
    ToString(f){ if(f === undefined || f === null) return this.ToShortDateString() + ' ' + this.ToLongTimeString(); const p = (n, w = 2) => String(n).padStart(w, '0'); const h12 = this.Hour % 12 || 12;
      if(f.length === 1){ if(f === 'd') return this.ToShortDateString(); if(f === 'D') return this.ToLongDateString(); if(f === 't') return this.ToShortTimeString(); if(f === 'T') return this.ToLongTimeString(); if(f === 'G') return this.ToString(); if(f === 'o' || f === 'O' || f === 's') return `${p(this.Year, 4)}-${p(this.Month)}-${p(this.Day)}T${p(this.Hour)}:${p(this.Minute)}:${p(this.Second)}` + (f === 's' ? '' : '.' + p(this.Millisecond, 3) + '0000'); }
      return f.replace(/yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d|HH|H|hh|h|mm|m|ss|s|fff|ff|f|tt|t/g, m => ({yyyy: p(this.Year, 4), yy: p(this.Year % 100), MMMM: MON[this.d.getMonth()], MMM: MON[this.d.getMonth()].slice(0, 3), MM: p(this.Month), M: this.Month, dddd: DAYS[this.DayOfWeek], ddd: DAYS[this.DayOfWeek].slice(0, 3), dd: p(this.Day), d: this.Day, HH: p(this.Hour), H: this.Hour, hh: p(h12), h: h12, mm: p(this.Minute), m: this.Minute, ss: p(this.Second), s: this.Second, fff: p(this.Millisecond, 3), ff: p(this.Millisecond, 3).slice(0, 2), f: p(this.Millisecond, 3)[0], tt: this.Hour < 12 ? 'AM' : 'PM', t: this.Hour < 12 ? 'A' : 'P'})[m]); }
    ToStringF(f){ return this.ToString(f); } }
  L.$DT = $DT;
  L.$Lazy = class $Lazy extends $Obj { constructor(f){ super(); this.f = f; this.has = false; } get Value(){ if(!this.has){ this.v = this.f(); this.has = true; } return this.v; } get IsValueCreated(){ return this.has; } };
  L.$Thread = class $Thread extends $Obj { constructor(f){ super(); this.f = f; } Start(){ if(this.f) this.f(); } Join(){} };
  class $Match extends $Obj { constructor(m){ super(); this.m = m; this.Success = !!m; this.Value = m ? m[0] : ''; this.Index = m ? m.index : 0; this.Length = this.Value.length; this.Groups = m ? Array.from(m, (g, i) => ({Value: g === undefined ? '' : g, Success: g !== undefined, Index: 0, Length: (g || '').length})) : []; } ToString(){ return this.Value; } }
  const mkRe = (p, opts, g) => new RegExp(p.replace(/\(\?<([A-Za-z_]\w*)>/g, '(?<$1>').replace(/\\A/g, '^').replace(/\\z|\\Z/g, '$'), (g ? 'g' : '') + ((opts & 1) ? 'i' : '') + ((opts & 2) ? 'm' : '') + ((opts & 16) ? 's' : ''));
  L.$Regex = class $Regex extends $Obj { constructor(p, o){ super(); this.p = p; this.o = o || 0; }
    IsMatch(s){ return mkRe(this.p, this.o).test(s); } Match(s){ return new $Match(mkRe(this.p, this.o).exec(s)); } Matches(s){ return Array.from(s.matchAll(mkRe(this.p, this.o, true)), m => new $Match(m)); }
    Replace(s, r){ return typeof r === 'function' ? s.replace(mkRe(this.p, this.o, true), (...a) => r(new $Match(Object.assign(a.slice(0, -2).filter(x => typeof x !== 'object'), {index: a[a.length - 2]})))) : s.replace(mkRe(this.p, this.o, true), r.replace(/\$\{(\w+)\}/g, '$<$1>')); } Split(s){ return s.split(mkRe(this.p, this.o)); } };
  // ---------- string methods ----------
  const ic = c => c === 1 || c === 3 || c === 5;
  const sbound = (m) => mkEx('ArgumentOutOfRangeException', m);
  const chars = a => a.length === 1 && Array.isArray(a[0]) ? a[0] : a;
  const wsRe = /[\s ]/;
  const S = {
    Substring(s, i, n){ if(i < 0 || i > s.length) throw sbound("Index and length must refer to a location within the string. (Parameter 'length')"); if(n === undefined) return s.slice(i); if(n < 0 || i + n > s.length) throw sbound("Index and length must refer to a location within the string. (Parameter 'length')"); return s.substr(i, n); },
    IndexOf(s, x, a, b, c){ let st = 0, cmpm = 0; if(typeof a === 'number') st = a; if(typeof b === 'number' && typeof c === 'number') cmpm = c; else if(typeof b === 'number' && typeof a === 'number' && b <= 5 && typeof x === 'string' && x.length > 1 && false) cmpm = b; if(typeof a === 'number' && b === undefined && false) {} if(st > s.length || st < 0) throw sbound("startIndex ('" + st + "') must be less than or equal to the string's length."); let r; if(typeof b === 'number' && c === undefined) { r = s.slice(0, Math.min(s.length, st + b)).indexOf(x, st); } else r = (ic(cmpm) ? s.toLowerCase().indexOf(x.toLowerCase(), st) : s.indexOf(x, st)); return r; },
    LastIndexOf(s, x, st){ return st === undefined ? s.lastIndexOf(x) : s.lastIndexOf(x, st); },
    IndexOfAny(s, cs, st){ cs = chars([cs]); for(let i = st || 0; i < s.length; i++) if(cs.includes(s[i])) return i; return -1; },
    Contains(s, x, c){ return ic(c) ? s.toLowerCase().includes(x.toLowerCase()) : s.includes(x); },
    StartsWith(s, x, c){ if(x === null) throw mkEx('ArgumentNullException', "Value cannot be null. (Parameter 'value')"); return ic(c) ? s.toLowerCase().startsWith(x.toLowerCase()) : s.startsWith(x); },
    EndsWith(s, x, c){ if(x === null) throw mkEx('ArgumentNullException', "Value cannot be null. (Parameter 'value')"); return ic(c) ? s.toLowerCase().endsWith(x.toLowerCase()) : s.endsWith(x); },
    ToUpper(s){ return s.toUpperCase(); }, ToLower(s){ return s.toLowerCase(); }, ToUpperInvariant(s){ return s.toUpperCase(); }, ToLowerInvariant(s){ return s.toLowerCase(); },
    Trim(s, ...c){ c = chars(c); if(!c.length) return s.trim(); let i = 0, j = s.length; while(i < j && c.includes(s[i])) i++; while(j > i && c.includes(s[j - 1])) j--; return s.slice(i, j); },
    TrimStart(s, ...c){ c = chars(c); if(!c.length) return s.trimStart(); let i = 0; while(i < s.length && c.includes(s[i])) i++; return s.slice(i); },
    TrimEnd(s, ...c){ c = chars(c); if(!c.length) return s.trimEnd(); let j = s.length; while(j > 0 && c.includes(s[j - 1])) j--; return s.slice(0, j); },
    Split(s, sep, a, b){ let cnt = Infinity, opt = 0; if(typeof a === 'number'){ if(typeof b === 'number'){ cnt = a; opt = b; } else opt = a; } let parts; const seps = sep === undefined || sep === null ? [] : Array.isArray(sep) ? sep : [sep];
      if(!seps.length || seps.every(x => x === '')){ parts = s.split(/[\s ]+/); if(parts[0] === '') parts.shift(); if(parts.length && parts[parts.length - 1] === '') parts.pop(); if(!s.length) parts = ['']; }
      else { parts = []; let cur = '', i = 0; while(i < s.length){ let hit = null; for(const x of seps) if(x !== '' && s.startsWith(x, i) && (hit === null || x.length > hit.length)) hit = x; if(hit !== null && parts.length < cnt - 1){ parts.push(cur); cur = ''; i += hit.length; } else cur += s[i++]; } parts.push(cur); }
      if(opt & 2) parts = parts.map(p => p.trim()); if(opt & 1) parts = parts.filter(p => p !== ''); return parts; },
    Replace(s, a, b){ if(a === '') throw mkEx('ArgumentException', "String cannot be of zero length. (Parameter 'oldValue')"); return s.split(a).join(b == null ? '' : b); },
    Insert(s, i, x){ if(i < 0 || i > s.length) throw sbound("Index was out of range. Must be non-negative and less than or equal to the size of the collection. (Parameter 'startIndex')"); return s.slice(0, i) + x + s.slice(i); },
    Remove(s, i, n){ if(i < 0 || i > s.length || n !== undefined && (n < 0 || i + n > s.length)) throw sbound("Index and count must refer to a location within the string. (Parameter 'count')"); return n === undefined ? s.slice(0, i) : s.slice(0, i) + s.slice(i + n); },
    PadLeft(s, n, c){ return s.padStart(n, c || ' '); }, PadRight(s, n, c){ return s.padEnd(n, c || ' '); },
    ToCharArray(s){ return Array.from(s); }, CompareTo(s, o){ return cmp(s, o); }, Equals(s, o, c){ return ic(c) ? s.toLowerCase() === (o || '').toLowerCase() : s === o; }, ToString(s){ return s; }, GetHashCode(s){ return strHash(s); }, Normalize(s){ return s.normalize(); }, Clone(s){ return s; }, GetType(s){ return $typeof('string'); }, CompareOrdinal(s, o){ return ocmp(s, o); }, EnumerateRunes(s){ return Array.from(s); },
  };
  L.$S = S;
  // ---------- array / list methods ----------
  const lim = (a, i, n) => { if(i < 0 || n < 0 || i + n > a.length) throw mkEx('ArgumentException', 'Offset and length were out of bounds for the array or count is greater than the number of elements from index to the end of the source collection.'); };
  const A = {
    Add(a, x){ a.push(x); }, AddRange(a, o){ for(const x of Array.from(it(o))) a.push(x); },
    Insert(a, i, x){ if(i < 0 || i > a.length) throw lerr(); a.splice(i, 0, x); }, InsertRange(a, i, o){ a.splice(i, 0, ...Array.from(it(o))); },
    Remove(a, x){ const i = a.findIndex(y => eq(x, y)); if(i < 0) return false; a.splice(i, 1); return true; }, RemoveAt(a, i){ if(i < 0 || i >= a.length) throw lerr(); a.splice(i, 1); },
    RemoveAll(a, f){ let n = 0; for(let i = a.length - 1; i >= 0; i--) if(f(a[i])){ a.splice(i, 1); n++; } return n; }, RemoveRange(a, i, n){ lim(a, i, n); a.splice(i, n); },
    Clear(a){ a.length = 0; }, Contains(a, x){ return a.some(y => eq(x, y)); },
    IndexOf(a, x, st){ for(let i = st || 0; i < a.length; i++) if(eq(x, a[i])) return i; return -1; }, LastIndexOf(a, x){ for(let i = a.length - 1; i >= 0; i--) if(eq(x, a[i])) return i; return -1; },
    Sort(a, x, y, z){ let c = cmp, lo = 0, hi = a.length; if(typeof x === 'number'){ lo = x; hi = x + y; c = asCmp(z); } else if(x) c = asCmp(x); const seg = a.slice(lo, hi).sort(c); for(let i = 0; i < seg.length; i++) a[lo + i] = seg[i]; },
    Reverse(a, i, n){ if(i === undefined) a.reverse(); else { const s = a.slice(i, i + n).reverse(); for(let k = 0; k < s.length; k++) a[i + k] = s[k]; } },
    Find(a, f){ for(const x of a) if(f(x)) return x; return undefined; }, FindAll(a, f){ return a.filter(f); }, FindIndex(a, f, st){ for(let i = st || 0; i < a.length; i++) if(f(a[i])) return i; return -1; },
    FindLast(a, f){ for(let i = a.length - 1; i >= 0; i--) if(f(a[i])) return a[i]; return undefined; }, FindLastIndex(a, f){ for(let i = a.length - 1; i >= 0; i--) if(f(a[i])) return i; return -1; },
    Exists(a, f){ return a.some(f); }, TrueForAll(a, f){ return a.every(f); }, ForEach(a, f){ for(const x of a.slice()) f(x); }, ToArray(a){ return a.slice(); },
    GetRange(a, i, n){ lim(a, i, n); return a.slice(i, i + n); }, CopyTo(a, d, i){ const di = Array.isArray(d) ? (i || 0) : 0; for(let k = 0; k < a.length; k++) d[di + k] = a[k]; },
    BinarySearch(a, x, c){ const f = asCmp(c); let lo = 0, hi = a.length - 1; while(lo <= hi){ const m = (lo + hi) >> 1; const r = f(a[m], x); if(r === 0) return m; if(r < 0) lo = m + 1; else hi = m - 1; } return ~lo; },
    ConvertAll(a, f){ return a.map(x => f(x)); }, AsReadOnly(a){ return a; }, ToString(a){ return 'System.Collections.Generic.List`1'; }, Equals(a, b){ return a === b; }, GetHashCode(a){ return hash(a); }, TrimExcess(){}, EnsureCapacity(){ return 0; }, GetType(a){ return $typeof('List<object>'); },
    GetLength(a, d){ for(let i = 0; i < d; i++) a = a[0]; return a.length; }, Clone(a){ return a.slice(); }, GetUpperBound(a, d){ return A.GetLength(a, d) - 1; }, GetLowerBound(){ return 0; },
  };
  L.$A = A;
  // ---------- LINQ ----------
  const empty = () => mkEx('InvalidOperationException', 'Sequence contains no elements');
  const lazy = f => ({[Symbol.iterator]: f});
  const isArr = Array.isArray;
  const sortBy = (base, keys) => { const idx = base.map((x, i) => i); const ks = keys.map(k => base.map(x => k.f(x))); idx.sort((i, j) => { for(let q = 0; q < keys.length; q++){ const c = keys[q].c(ks[q][i], ks[q][j]); if(c) return keys[q].d ? -c : c; } return i - j; }); const r = idx.map(i => base[i]); r.$base = base; r.$keys = keys; return r; };
  const grp = (k, a) => { a.Key = k; return a; };
  const Q = {
    Where(s, f){ if(isArr(s)){ if(f.length > 1) return s.filter((x, i) => f(x, i)); return s.filter(x => f(x)); } return lazy(function*(){ let i = 0; for(const x of it(s)) if(f(x, i++)) yield x; }); },
    Select(s, f){ if(isArr(s)) return f.length > 1 ? s.map((x, i) => f(x, i)) : s.map(x => f(x)); return lazy(function*(){ let i = 0; for(const x of it(s)) yield f(x, i++); }); },
    SelectMany(s, f){ if(isArr(s)){ const r = []; for(const x of s) for(const y of it(f(x))) r.push(y); return r; } return lazy(function*(){ for(const x of it(s)) yield* it(f(x)); }); },
    OrderBy(s, f, c){ return sortBy(toA(s).slice(), [{f, c: asCmp(c), d: false}]); }, OrderByDescending(s, f, c){ return sortBy(toA(s).slice(), [{f, c: asCmp(c), d: true}]); },
    ThenBy(s, f, c){ return s.$keys ? sortBy(s.$base, s.$keys.concat([{f, c: asCmp(c), d: false}])) : Q.OrderBy(s, f, c); }, ThenByDescending(s, f, c){ return s.$keys ? sortBy(s.$base, s.$keys.concat([{f, c: asCmp(c), d: true}])) : Q.OrderByDescending(s, f, c); },
    Order(s){ return Q.OrderBy(s, x => x); }, OrderDescending(s){ return Q.OrderByDescending(s, x => x); },
    GroupBy(s, kf_, ef){ const d = new $Dict(); const order = []; for(const x of toA(s)){ const k = kf_(x); let g = d.k.find(k); if(!g){ g = new $KVP(k, []); d.k.add(g); order.push(g); } g.Value.push(ef ? ef(x) : x); } return order.map(g => grp(g.Key, g.Value)); },
    ToList(s){ return Array.from(it(s)); }, ToArray(s){ return Array.from(it(s)); }, ToHashSet(s){ return new $Set(s); }, AsEnumerable(s){ return s; }, AsReadOnly(s){ return s; },
    ToDictionary(s, kf_, vf){ const d = new $Dict(); for(const x of it(s)) d.Add(kf_(x), vf ? vf(x) : x); return d; }, ToLookup(s, kf_){ const d = new $Dict(); for(const x of it(s)){ const k = kf_(x); const e = d.k.find(k); if(e) e.Value.push(x); else d.k.add(new $KVP(k, [x])); } return d; },
    Count(s, f){ let n = 0; if(!f && isArr(s)) return s.length; if(!f && s.Count !== undefined) return s.Count; for(const x of it(s)) if(!f || f(x)) n++; return n; }, LongCount(s, f){ return BigInt(Q.Count(s, f)); },
    Any(s, f){ for(const x of it(s)) if(!f || f(x)) return true; return false; }, All(s, f){ for(const x of it(s)) if(!f(x)) return false; return true; },
    First(s, f){ for(const x of it(s)) if(!f || f(x)) return x; throw f ? mkEx('InvalidOperationException', 'Sequence contains no matching element') : empty(); },
    FirstOrDefault(s, f){ for(const x of it(s)) if(!f || f(x)) return x; return undefined; },
    Last(s, f){ const a = toA(s); for(let i = a.length - 1; i >= 0; i--) if(!f || f(a[i])) return a[i]; throw f ? mkEx('InvalidOperationException', 'Sequence contains no matching element') : empty(); },
    LastOrDefault(s, f){ const a = toA(s); for(let i = a.length - 1; i >= 0; i--) if(!f || f(a[i])) return a[i]; return undefined; },
    Single(s, f){ const r = toA(s).filter(x => !f || f(x)); if(r.length === 0) throw f ? mkEx('InvalidOperationException', 'Sequence contains no matching element') : empty(); if(r.length > 1) throw mkEx('InvalidOperationException', 'Sequence contains more than one ' + (f ? 'matching ' : '') + 'element'); return r[0]; },
    SingleOrDefault(s, f){ const r = toA(s).filter(x => !f || f(x)); if(r.length > 1) throw mkEx('InvalidOperationException', 'Sequence contains more than one element'); return r[0]; },
    Contains(s, x){ for(const y of it(s)) if(eq(x, y)) return true; return false; },
    Distinct(s){ const st = new $Set(); const r = []; for(const x of it(s)) if(st.Add(x)) r.push(x); return r; }, DistinctBy(s, f){ const st = new $Set(); const r = []; for(const x of it(s)) if(st.Add(f(x))) r.push(x); return r; },
    Take(s, n){ if(isArr(s)) return s.slice(0, Math.max(0, n)); const r = []; if(n <= 0) return r; for(const x of it(s)){ r.push(x); if(r.length >= n) break; } return r; },
    Skip(s, n){ if(isArr(s)) return s.slice(Math.max(0, n)); return lazy(function*(){ let i = 0; for(const x of it(s)) if(i++ >= n) yield x; }); },
    TakeLast(s, n){ const a = toA(s); return n <= 0 ? [] : a.slice(-n); }, SkipLast(s, n){ const a = toA(s); return a.slice(0, Math.max(0, a.length - n)); },
    TakeWhile(s, f){ const r = []; for(const x of it(s)){ if(!f(x)) break; r.push(x); } return r; }, SkipWhile(s, f){ const a = toA(s); let i = 0; while(i < a.length && f(a[i])) i++; return a.slice(i); },
    Reverse(s){ return toA(s).slice().reverse(); }, Concat(a, b){ return toA(a).concat(toA(b)); }, Union(a, b){ return Q.Distinct(toA(a).concat(toA(b))); },
    Intersect(a, b){ const s = new $Set(b); return Q.Distinct(a).filter(x => s.Contains(x)); }, Except(a, b){ const s = new $Set(b); return Q.Distinct(a).filter(x => !s.Contains(x)); },
    ElementAt(s, i){ const a = toA(s); if(i < 0 || i >= a.length) throw mkEx('ArgumentOutOfRangeException', "Index was out of range. Must be non-negative and less than the size of the collection. (Parameter 'index')"); return a[i]; }, ElementAtOrDefault(s, i){ return toA(s)[i]; },
    SequenceEqual(a, b){ a = toA(a); b = toA(b); return a.length === b.length && a.every((x, i) => eq(x, b[i])); }, DefaultIfEmpty(s){ const a = toA(s); return a.length ? a : [undefined]; }, Append(s, x){ return toA(s).concat([x]); }, Prepend(s, x){ return [x].concat(toA(s)); },
    Chunk(s, n){ const a = toA(s), r = []; for(let i = 0; i < a.length; i += n) r.push(a.slice(i, i + n)); return r; },
    MinBy(s, f){ let best, bk, first = true; for(const x of it(s)){ const k = f(x); if(first || cmp(k, bk) < 0){ best = x; bk = k; first = false; } } if(first) throw empty(); return best; }, MaxBy(s, f){ let best, bk, first = true; for(const x of it(s)){ const k = f(x); if(first || cmp(k, bk) > 0){ best = x; bk = k; first = false; } } if(first) throw empty(); return best; },
    Sum(s, f, big){ let t = big ? 0n : 0; for(const x of it(s)) t += f ? f(x) : x; return t; },
    Min(s, f){ let r, first = true; for(const x of it(s)){ const v = f ? f(x) : x; if(first || cmp(v, r) < 0){ r = v; first = false; } } if(first) throw empty(); return r; },
    Max(s, f){ let r, first = true; for(const x of it(s)){ const v = f ? f(x) : x; if(first || cmp(v, r) > 0){ r = v; first = false; } } if(first) throw empty(); return r; },
    Average(s, f){ let t = 0, n = 0; for(const x of it(s)){ t += Number(f ? f(x) : x); n++; } if(!n) throw empty(); return t / n; },
    Aggregate(s, seed, f, noSeed, res){ const a = toA(s); let acc = seed, i = 0; if(noSeed){ if(!a.length) throw empty(); acc = a[0]; i = 1; } for(; i < a.length; i++) acc = f(acc, a[i]); return res ? res(acc) : acc; },
    Zip(a, b, f){ a = toA(a); b = toA(b); const n = Math.min(a.length, b.length), r = []; for(let i = 0; i < n; i++) r.push(f ? f(a[i], b[i]) : [a[i], b[i]]); return r; },
    Cast(s){ return toA(s); }, OfType(s){ return toA(s).filter(x => x != null); }, ForEach(s, f){ for(const x of toA(s)) f(x); },
    Join(o, i, ok, ik, rs){ const r = []; const ia = toA(i); for(const x of it(o)){ const k = ok(x); for(const y of ia) if(eq(k, ik(y))) r.push(rs(x, y)); } return r; },
    Index(s){ return toA(s).map((x, i) => [i, x]); }, CopyTo(){}, Exists(s, f){ return Q.Any(s, f); },
  };
  L.$Q = Q;
  // ---------- parsing ----------
  const fmtErr = s => mkEx('FormatException', `The input string '${s}' was not in a correct format.`);
  const ovf = t => mkEx('OverflowException', `Value was either too large or too small for ${t === 'int' ? 'an Int32' : t === 'uint' ? 'a UInt32' : 'a ' + NF(t)}.`);
  const RNG = {int: [-2147483648, 2147483647], uint: [0, 4294967295], short: [-32768, 32767], ushort: [0, 65535], byte: [0, 255], sbyte: [-128, 127], long: [-9223372036854775808n, 9223372036854775807n], ulong: [0n, 18446744073709551615n]};
  const parseNum = (t, s0, hex) => {
    if(s0 == null) throw mkEx('ArgumentNullException', "Value cannot be null. (Parameter 's')");
    const s = s0.trim(); const isBig = t === 'long' || t === 'ulong';
    if(t === 'double' || t === 'float' || t === 'decimal'){ if(/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)){ return t === 'float' ? Math.fround(+s) : +s; } if(/^[+-]?Infinity$/.test(s)) return s[0] === '-' ? -Infinity : Infinity; if(s === 'NaN') return NaN; throw fmtErr(s0); }
    if(!/^[+-]?\d+$/.test(s)) throw fmtErr(s0);
    const b = BigInt(s); const [lo, hi] = RNG[t]; if(b < BigInt(lo) || b > BigInt(hi)) throw ovf(t); return isBig ? b : Number(b);
  };
  const tryP = (t) => (s, r, ...rest) => { try { r.v = parseNum(t, s); return true; } catch(e){ if(e instanceof Exception){ r.v = t === 'long' || t === 'ulong' ? 0n : 0; return false; } throw e; } };
  // ---------- statics ----------
  const ST = {};
  const nmath = f => (...a) => f(...a.map(Number));
  const bankers = (x, d) => { const m = Math.pow(10, d || 0); const y = x * m; const r = Math.round(y); const v = Math.abs(y % 1) === 0.5 ? 2 * Math.round(y / 2) : r; return (d ? +(v / m).toFixed(d) : v / m) ; };
  const round = (x, a, b) => { let d = 0, mode = 0; if(typeof a === 'number'){ if(b === undefined && false) {} d = a; mode = b || 0; } if(a === undefined) {} if(b === undefined && typeof a === 'number' && a >= 100) {} if(typeof b === 'number') mode = b; if(a !== undefined && typeof a === 'number' && b === undefined) mode = 0; if(mode === 1){ const m = Math.pow(10, d); const y = Math.abs(x) * m; return Math.sign(x) * Math.floor(y + 0.5 + 1e-9 * 0) / m; } if(mode === 2) return d ? Math.trunc(x * Math.pow(10, d)) / Math.pow(10, d) : Math.trunc(x); if(mode === 3) return Math.floor(x); if(mode === 4) return Math.ceil(x); return bankers(x, d); };
  ST.Math = {Pow: Math.pow, Sqrt: Math.sqrt, Sin: Math.sin, Cos: Math.cos, Tan: Math.tan, Asin: Math.asin, Acos: Math.acos, Atan: Math.atan, Atan2: Math.atan2, Sinh: Math.sinh, Cosh: Math.cosh, Tanh: Math.tanh, Exp: Math.exp, Log: (x, b) => b === undefined ? Math.log(x) : Math.log(x) / Math.log(b), Log10: Math.log10, Log2: Math.log2, Cbrt: Math.cbrt, Asinh: Math.asinh, Acosh: Math.acosh, Atanh: Math.atanh, IEEERemainder: (a, b) => a - b * bankers(a / b, 0), FusedMultiplyAdd: (a, b, c) => a * b + c, ScaleB: (x, n) => x * Math.pow(2, n), CopySign: (x, y) => Math.abs(x) * (y < 0 || Object.is(y, -0) ? -1 : 1),
    Sign: x => { if(x !== x) throw mkEx('ArithmeticException', 'Function does not accept floating point Not-a-Number values.'); return x > 0 ? 1 : x < 0 ? -1 : (typeof x === 'bigint' ? 0 : 0); }, Floor: Math.floor, Ceiling: Math.ceil, Truncate: Math.trunc, Round: round,
    Abs: x => { if(x === -2147483648) throw mkEx('OverflowException', 'Negating the minimum value of a twos complement number is invalid.'); return x < 0 ? -x : x; }, Max: (a, b) => a !== a || b !== b ? NaN : a > b ? a : b, Min: (a, b) => a !== a || b !== b ? NaN : a < b ? a : b, Clamp: (v, lo, hi) => { if(lo > hi) throw mkEx('ArgumentException', `${lo} cannot be greater than ${hi}.`); return v < lo ? lo : v > hi ? hi : v; },
    DivRem: (a, b) => { if(b === 0 || b === 0n) throw DBZ(); return typeof a === 'bigint' ? [a / b, a % b] : [Math.trunc(a / b), a % b]; }, BigMul: (a, b) => BigInt(a) * BigInt(b), IsNaN: Number.isNaN};
  const numTypes = ['int', 'long', 'short', 'byte', 'sbyte', 'uint', 'ulong', 'ushort', 'double', 'float', 'decimal'];
  for(const t of numTypes){ ST[t] = {Parse: s => parseNum(t, s), TryParse: tryP(t), IsNaN: Number.isNaN, IsInfinity: x => x === Infinity || x === -Infinity, IsPositiveInfinity: x => x === Infinity, IsNegativeInfinity: x => x === -Infinity, IsFinite: Number.isFinite, IsEvenInteger: x => x % 2 === 0 || x % 2n === 0n, IsOddInteger: x => x % 2 !== 0, IsPositive: x => x > 0, IsNegative: x => x < 0, Max: ST.Math.Max, Min: ST.Math.Min, Abs: ST.Math.Abs, CompareTo: cmp, Equals: eq, Sign: ST.Math.Sign}; }
  ST.bool = {Parse: s => { const t = (s || '').trim().toLowerCase(); if(t === 'true') return true; if(t === 'false') return false; throw mkEx('FormatException', `String '${s}' was not recognized as a valid Boolean.`); }, TryParse(s, r){ const t = (s || '').trim().toLowerCase(); r.v = t === 'true'; return t === 'true' || t === 'false'; }};
  const cc = (s, i) => i === undefined ? s : s[i];
  const cp = f => (s, i) => f(cc(s, i));
  ST.char = {IsDigit: cp(c => /^[0-9]$/.test(c) || /^\p{Nd}$/u.test(c)), IsLetter: cp(c => /^\p{L}$/u.test(c)), IsLetterOrDigit: cp(c => /^[\p{L}\p{Nd}]$/u.test(c)), IsUpper: cp(c => /^\p{Lu}$/u.test(c)), IsLower: cp(c => /^\p{Ll}$/u.test(c)), IsWhiteSpace: cp(c => /^\s$/.test(c)), IsPunctuation: cp(c => /^\p{P}$/u.test(c)), IsSymbol: cp(c => /^\p{S}$/u.test(c)), IsControl: cp(c => /^\p{Cc}$/u.test(c)), IsNumber: cp(c => /^\p{N}$/u.test(c)), IsAscii: cp(c => c.charCodeAt(0) < 128), IsSeparator: cp(c => /^\p{Z}$/u.test(c)), IsSurrogate: cp(c => /^[\ud800-\udfff]$/.test(c)), IsAsciiDigit: cp(c => /^[0-9]$/.test(c)), IsAsciiLetter: cp(c => /^[A-Za-z]$/.test(c)), IsAsciiLetterOrDigit: cp(c => /^[A-Za-z0-9]$/.test(c)), IsAsciiLetterUpper: cp(c => /^[A-Z]$/.test(c)), IsAsciiLetterLower: cp(c => /^[a-z]$/.test(c)), IsHexDigit: cp(c => /^[0-9a-fA-F]$/.test(c)),
    ToUpper: c => c.toUpperCase(), ToLower: c => c.toLowerCase(), ToUpperInvariant: c => c.toUpperCase(), ToLowerInvariant: c => c.toLowerCase(), Parse: s => { if(s.length !== 1) throw mkEx('FormatException', 'String must be exactly one character long.'); return s; }, TryParse(s, r){ r.v = s && s.length === 1 ? s : '\0'; return !!s && s.length === 1; }, GetNumericValue: c => /^\d$/.test(c) ? +c : -1, ToString: c => c, ConvertFromUtf32: n => String.fromCodePoint(n)};
  ST.string = {IsNullOrEmpty: s => s == null || s === '', IsNullOrWhiteSpace: s => s == null || /^\s*$/.test(s), Equals: (a, b, c) => ic(c) ? (a || '').toLowerCase() === (b || '').toLowerCase() : a === b, Join: (sep, items) => toA(items).map(str).join(sep), Format: (f, ...a) => fmt(f, a), Concat: (...a) => a.map(str).join(''), Copy: s => s, Intern: s => s,
    Compare: (a, b, x) => ic(x === true ? 1 : x) ? cmp((a || '').toLowerCase(), (b || '').toLowerCase()) : cmp(a, b), CompareOrdinal: (a, b) => ocmp(a, b),
    New: (a, b, c) => { if(a === undefined) return ''; if(Array.isArray(a)) return b === undefined ? a.join('') : a.slice(b, b + c).join(''); return a.repeat(b); }, Empty: ''};
  const bi = (x) => typeof x === 'bigint' ? x : BigInt(Math.trunc(Number(x)));
  const toInt = (t) => (x, base) => { if(typeof x === 'string'){ if(base && base !== 10){ const v = parseInt(x, base); if(v !== v) throw fmtErr(x); return t === 'long' || t === 'ulong' ? BigInt(v) : v; } return parseNum(t, x); } if(x == null) return t === 'long' || t === 'ulong' ? 0n : 0; if(typeof x === 'boolean') x = x ? 1 : 0; const isBig = t === 'long' || t === 'ulong'; let b; if(typeof x === 'bigint') b = x; else { if(x !== x || !isFinite(x)) throw ovf(t); b = BigInt(bankers(x, 0)); } const [lo, hi] = RNG[t]; if(b < BigInt(lo) || b > BigInt(hi)) throw ovf(t); return isBig ? b : Number(b); };
  ST.Convert = {ToInt32: toInt('int'), ToInt64: toInt('long'), ToInt16: toInt('short'), ToByte: toInt('byte'), ToSByte: toInt('sbyte'), ToUInt32: toInt('uint'), ToUInt64: toInt('ulong'), ToUInt16: toInt('ushort'), ToDouble: x => typeof x === 'string' ? parseNum('double', x) : Number(x), ToSingle: x => Math.fround(typeof x === 'string' ? parseNum('double', x) : Number(x)), ToDecimal: x => typeof x === 'string' ? parseNum('double', x) : Number(x),
    ToBoolean: x => typeof x === 'string' ? ST.bool.Parse(x) : !!(typeof x === 'bigint' ? x !== 0n : x), ToChar: x => typeof x === 'number' ? String.fromCharCode(x) : x, ToString: (x, b) => b && typeof x === 'number' ? x.toString(b) : str(x), ToBase64String: a => btoa(String.fromCharCode(...a)), FromBase64String: s => Array.from(atob(s), c => c.charCodeAt(0))};
  ST.Array = {Copy(a, b, c, d, e){ if(d === undefined){ for(let i = 0; i < c; i++) b[i] = a[i]; } else { const t = a.slice(b, b + e); for(let i = 0; i < e; i++) c[d + i] = t[i]; } }, Fill(a, v){ a.fill(v); }, Clear(a, i, n){ const z = typeof a[0] === 'number' ? 0 : typeof a[0] === 'boolean' ? false : typeof a[0] === 'bigint' ? 0n : null; if(i === undefined){ i = 0; n = a.length; } for(let k = i; k < i + n; k++) a[k] = z; }, Resize(r, n){ const a = r.v || []; const z = typeof a[0] === 'number' ? 0 : typeof a[0] === 'boolean' ? false : typeof a[0] === 'bigint' ? 0n : null; const b = a.slice(0, n); while(b.length < n) b.push(z); r.v = b; }, Empty: () => []};
  ST.Enum = {Parse(E, s, ic_){ const t = String(s).trim(); const parts = E.$flags ? t.split(',').map(x => x.trim()) : [t]; let v = 0; for(const p of parts){ let k = Object.keys(E.$items).find(k => ic_ === true ? k.toLowerCase() === p.toLowerCase() : k === p); if(k === undefined){ if(/^-?\d+$/.test(p)){ v |= +p; continue; } throw mkEx('ArgumentException', `Requested value '${s}' was not found.`); } v |= E.$items[k]; } return E.$flags ? v : v; }, TryParse(E, s, r){ try { r.v = ST.Enum.Parse(E, s); return true; } catch(e){ r.v = 0; return false; } }, GetValues: E => Object.values(E.$items), GetNames: E => Object.keys(E.$items), IsDefined: (E, v) => typeof v === 'string' ? v in E.$items : Object.values(E.$items).includes(v), ToObject: (E, v) => v, GetName: (E, v) => { const k = Object.keys(E.$items).find(k => E.$items[k] === v); return k === undefined ? null : k; }};
  ST.Environment = {Exit(c){ suppress = true; throw new ExitSignal(c); }, FailFast(m){ throw new Fault('Fatal error. ' + m, 134); }, GetCommandLineArgs: () => ['Program'], GetEnvironmentVariable: () => null};
  ST.DateTime = {Parse(s){ const d = new Date(s); if(isNaN(d)) throw fmtErr(s); return $DT.$w(d); }, TryParse(s, r){ const d = new Date(s); if(isNaN(d)){ r.v = $DT.min(); return false; } r.v = $DT.$w(d); return true; }, DaysInMonth: (y, m) => new Date(y, m, 0).getDate(), IsLeapYear: y => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)};
  ST.TimeSpan = {FromSeconds: x => new $TS(x * 1000), FromMilliseconds: x => new $TS(x), FromMinutes: x => new $TS(x * 60000), FromHours: x => new $TS(x * 3600000), FromDays: x => new $TS(x * 86400000), FromTicks: x => new $TS(Number(x) / 10000)};
  const guid = () => { const h = n => Array.from({length: n}, () => Math.floor(Math.random() * 16).toString(16)).join(''); return h(8) + '-' + h(4) + '-4' + h(3) + '-' + '89ab'[Math.floor(Math.random() * 4)] + h(3) + '-' + h(12); };
  class $Guid extends $Obj { constructor(s){ super(); this.s = s; } ToString(){ return this.s; } Equals(o){ return o instanceof $Guid && o.s === this.s; } GetHashCode(){ return strHash(this.s); } }
  ST.Guid = {NewGuid: () => new $Guid(guid()), Parse: s => new $Guid(s), Empty: new $Guid('00000000-0000-0000-0000-000000000000')};
  ST.Task = {Delay(){}, Run: f => f(), WhenAll: a => Array.isArray(a) ? a : undefined, WhenAny: a => a[0], Yield(){}};
  ST.Thread = {Sleep(){}, CurrentThread: {ManagedThreadId: 1, Name: 'main'}};
  ST.GC = {Collect(){}, SuppressFinalize(){}, GetTotalMemory: () => 1048576n};
  ST.Stopwatch = {StartNew(){ const s = new L.$SW(); s.Start(); return s; }, GetTimestamp: () => BigInt(Math.floor(now() * 1e6))};
  ST.Enumerable = {Range: (s, c) => { if(c < 0) throw mkEx('ArgumentOutOfRangeException', "Specified argument was out of the range of valid values. (Parameter 'count')"); return Array.from({length: c}, (_, i) => s + i); }, Repeat: (x, n) => new Array(n).fill(x), Empty: () => []};
  ST.Regex = {IsMatch: (s, p, o) => new L.$Regex(p, o).IsMatch(s), Replace: (s, p, r, o) => new L.$Regex(p, o).Replace(s, r), Escape: s => s.replace(/[.*+?^${}()|[\]\\#\s]/g, '\\$&'), Match: (s, p, o) => new L.$Regex(p, o).Match(s), Matches: (s, p, o) => new L.$Regex(p, o).Matches(s), Split: (s, p) => new L.$Regex(p).Split(s)};
  const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while(b){ [a, b] = [b, a % b]; } return a; };
  ST.BigInteger = {Parse: s => { if(!/^\s*[+-]?\d+\s*$/.test(s)) throw fmtErr(s); return BigInt(s.trim()); }, Pow: (b, e) => b ** BigInt(e), Abs: x => x < 0n ? -x : x, Max: (a, b) => a > b ? a : b, Min: (a, b) => a < b ? a : b, GreatestCommonDivisor: bgcd, ModPow: (b, e, m) => { let r = 1n; b %= m; while(e > 0n){ if(e & 1n) r = r * b % m; e >>= 1n; b = b * b % m; } return r; }, Multiply: (a, b) => a * b, Add: (a, b) => a + b, Subtract: (a, b) => a - b, Divide: (a, b) => { if(b === 0n) throw DBZ(); return a / b; }, Remainder: (a, b) => a % b, Negate: a => -a, Log: x => { const s = x.toString(); return Math.log(+s.slice(0, 15)) + (s.length - Math.min(15, s.length)) * Math.LN10; }};
  ST.Interlocked = {Increment: r => ++r.v, Decrement: r => --r.v, Add: (r, n) => r.v += n, Exchange: (r, n) => { const o = r.v; r.v = n; return o; }};
  ST.Path = {Combine: (...a) => a.join('/'), GetFileName: p => p.split('/').pop(), GetExtension: p => { const m = /\.[^./]*$/.exec(p); return m ? m[0] : ''; }};
  ST.File = {Exists: () => false}; ST.Debug = {Assert(){}, WriteLine(){}, Write(){}, Print(){}, Fail(){}}; ST.Monitor = {Enter(){}, Exit(){}}; ST.Volatile = {Read: r => r.v, Write(r, v){ r.v = v; }};
  ST.Parallel = {For(a, b, f){ for(let i = a; i < b; i++) f(i); }, ForEach(s, f){ for(const x of it(s)) f(x); }, Invoke(...a){ for(const f of a) f(); }}; ST.ThreadPool = {QueueUserWorkItem(f){ f(null); }};
  ST.Marshal = {SizeOf: () => 4}; ST.Nullable = {GetUnderlyingType: () => null}; ST.Activator = {CreateInstance: () => null}; ST.Process = {GetCurrentProcess: () => ({})}; ST.Buffer = {BlockCopy(){}}; ST.BitConverter = {ToString: a => a.map(b => b.toString(16).padStart(2, '0')).join('-').toUpperCase()}; ST.Comparer = {};
  ST.object = {ReferenceEquals: (a, b) => a === b, Equals: eq}; ST.Object = ST.object;
  ST.Random = {Shared: new L.$Rnd()};
  // ---------- Console ----------
  const readLineRaw = () => {
    if(inPos >= stdinText.length){ if(!eofFlag){ suppress = true; throw new NeedInput(); } return null; }
    let j = stdinText.indexOf('\n', inPos); let line;
    if(j < 0){ if(!eofFlag){ suppress = true; throw new NeedInput(); } line = stdinText.slice(inPos); inPos = stdinText.length; } else { line = stdinText.slice(inPos, j); inPos = j + 1; }
    return line.replace(/\r$/, '');
  };
  const Console = {ReadLine: () => readLineRaw(), Read(){ if(inPos >= stdinText.length){ if(!eofFlag){ suppress = true; throw new NeedInput(); } return -1; } const c = stdinText.charCodeAt(inPos++); return c; }, ReadKey(){ const c = Console.Read(); return {Key: 0, KeyChar: c < 0 ? '\0' : String.fromCharCode(c)}; }, Clear(){}, Beep(){}, SetCursorPosition(){}, ResetColor(){}, SetOut(){}, SetIn(){}, SetError(){}, OpenStandardInput(){ return {}; }, $dummy: {}};
  const wr = (stream, nl) => (...a) => { let s; if(!a.length) s = ''; else if(a.length > 1 && typeof a[0] === 'string') s = fmt(a[0], a.slice(1)); else s = Array.isArray(a[0]) && a[0].length && typeof a[0][0] === 'string' && a[0][0].length === 1 && false ? a[0].join('') : str(a[0]); write(stream, s + (nl ? '\n' : '')); };
  Console.Error = {WriteLine: wr(2, true), Write: wr(2, false), Flush(){}}; Console.Out = {WriteLine: wr(1, true), Write: wr(1, false), Flush(){}}; Console.In = {ReadLine: Console.ReadLine, Read: Console.Read, ReadToEnd(){ let r = '', l; while((l = readLineRaw()) !== null) r += l + '\n'; return r; }};
  ST.Console = Console; L.$ST = ST;
  L.$Program = undefined; L.$args = [];
  return {lib: L, output: () => chunks, outLen: () => outTotal, dropped: () => dropped, flush: () => { if(o.onOutput && pend.length){ o.onOutput(pend); pend = []; } },
    describeEx: e => `Unhandled exception. ${e.ToString()}\n   at Program.Main()`, restartClock: () => { deadline = Date.now() + timeoutMs; }, Exception};
}
function buildChunks(raw, marks){
  const dec = b => new TextDecoder().decode(Uint8Array.from(b, ch => ch.charCodeAt(0)));
  const out = []; let pos = 0, mi = 0;
  const push = (stream, bin) => { if(bin) out.push({stream, text: dec(bin)}); };
  marks = marks.slice().sort((a, b) => a.pos - b.pos);
  for(const c of raw){
    let t = c.t;
    while(mi < marks.length && marks[mi].pos <= pos + t.length){
      const cut = marks[mi].pos - pos; push(c.s, t.slice(0, cut)); out.push({stream: 3, text: marks[mi].text}); t = t.slice(cut); pos += cut; mi++;
    }
    push(c.s, t); pos += t.length;
  }
  while(mi < marks.length) out.push({stream: 3, text: marks[mi++].text});
  return out;
}
function run(comp, o){
  o = o || {};
  const rt = createRuntime(o); const names = Object.keys(rt.lib).filter(n => n !== '$Program');
  let code = 0, error = null, needInput = false; const t0 = Date.now();
  try {
    const fn = new Function('$rt', `const {${names.join(',')}} = $rt;\nreturn (function(){\n${comp.js}\n})();`);
    const r = fn(rt.lib); code = comp.mainRet === 'int' ? Number(r) | 0 : 0;
  } catch(e){
    if(e instanceof NeedInput) needInput = true;
    else if(e instanceof ExitSignal) code = e.code;
    else if(e instanceof rt.Exception){ error = rt.describeEx(e); code = 134; }
    else if(e && e.fault){ error = e.message; code = e.code; }
    else if(e instanceof RangeError) { error = /call stack/i.test(e.message) ? 'Stack overflow.\nAborted (core dumped)' : 'Unhandled exception. System.OutOfMemoryException: ' + e.message; code = 134; }
    else if(e instanceof TypeError) { error = 'Unhandled exception. System.NullReferenceException: Object reference not set to an instance of an object.\n   at Program.Main()'; code = 134; }
    else { error = 'Internal error: ' + (e && e.message); code = 1; }
  }
  rt.flush();
  const streamed = !!o.onOutput && rt.dropped();
  return {code, error, needInput, streamed, outLen: rt.outLen(), ms: Date.now() - t0, chunks: streamed ? [] : buildChunks(rt.output(), o.marks || [])};
}
// Python runtime. Stringified into the generated program; $w / $we / $ST come from the host runtime.
function pyRuntime($w, $we, $ST){
  const P = {};
  class PyObject { constructor(...a){ this.__init__(...a); } __init__(){} }
  class Kw { constructor(o){ this.o = o; this.bound = false; } }
  class PySlice { constructor(a, b, c){ this.a = a; this.b = b; this.c = c; } }
  class PyRange { constructor(a, b, c){ this.a = a; this.b = b; this.c = c; }
    len(){ const {a, b, c} = this; const n = c > 0n ? (b - a + c - 1n) / c : (a - b - c - 1n) / -c; return n > 0n ? Number(n) : 0; }
    *[Symbol.iterator](){ const {a, b, c} = this; if(c > 0n) for(let i = a; i < b; i += c) yield i; else for(let i = a; i > b; i += c) yield i; }
    at(i){ return this.a + BigInt(i) * this.c; } }
  const tup = a => (a.$t = true, a);
  const isTup = x => Array.isArray(x) && x.$t === true;
  class Deque extends Array {}
  // ---- exceptions ----
  class BaseException extends PyObject { __init__(...a){ this.args = tup(a); }
    __str__(){ const a = this.args || []; return a.length === 0 ? '' : a.length === 1 ? str(a[0]) : str(a); } }
  BaseException.prototype.$pyexc = true;
  const wrap = c => { const p = new Proxy(c, {apply: (t, th, a) => new t(...a)}); c.$px = p; return p; };
  const EXC = {BaseException};
  const mkExc = (name, base) => { const c = ({[name]: class extends EXC[base]{}})[name]; c.$pyname = name; EXC[name] = c; };
  BaseException.$pyname = 'BaseException';
  [['Exception', 'BaseException'], ['ArithmeticError', 'Exception'], ['ZeroDivisionError', 'ArithmeticError'], ['OverflowError', 'ArithmeticError'], ['AssertionError', 'Exception'], ['AttributeError', 'Exception'], ['EOFError', 'Exception'], ['ImportError', 'Exception'], ['ModuleNotFoundError', 'ImportError'], ['LookupError', 'Exception'], ['IndexError', 'LookupError'], ['KeyError', 'LookupError'], ['NameError', 'Exception'], ['UnboundLocalError', 'NameError'], ['NotImplementedError', 'Exception'], ['RuntimeError', 'Exception'], ['RecursionError', 'RuntimeError'], ['StopIteration', 'Exception'], ['TypeError', 'Exception'], ['ValueError', 'Exception'], ['OSError', 'Exception'], ['KeyboardInterrupt', 'BaseException'], ['SystemExit', 'BaseException']].forEach(([n, b]) => mkExc(n, b));
  const raise = (n, m) => m === undefined ? new EXC[n]() : new EXC[n](m);
  const errName = e => e.constructor.$pyname || e.constructor.name;
  const exc = e => {
    if(e && e.$pyexc) return e;
    if(e instanceof RangeError) return raise('RecursionError', 'maximum recursion depth exceeded');
    if(e instanceof ReferenceError) return raise('NameError', e.message);
    if(e instanceof TypeError) return raise('TypeError', e.message);
    throw e;
  };
  const isexc = (e, c) => Array.isArray(c) ? c.some(x => e instanceof x) : e instanceof c;
  const mkraise = x => { if(typeof x === 'function') x = new x(); if(!(x && x.$pyexc)) throw raise('TypeError', 'exceptions must derive from BaseException'); return x; };
  const top = e => {
    let x; try { x = exc(e); } catch(o){ throw o; }
    return {fault: true, code: 1, message: 'Traceback (most recent call last):\n' + errName(x) + (str(x) ? ': ' + str(x) : '')};
  };
  // ---- text ----
  const tname = x => x === null || x === undefined ? 'NoneType' : typeof x === 'bigint' ? 'int' : typeof x === 'number' ? 'float' : typeof x === 'boolean' ? 'bool' : typeof x === 'string' ? 'str' : isTup(x) ? 'tuple' : Array.isArray(x) ? (x instanceof Deque ? 'deque' : 'list') : x instanceof PyDict ? 'dict' : x instanceof PySet ? 'set' : typeof x === 'function' ? 'function' : x instanceof PyRange ? 'range' : x && x.constructor ? (x.constructor.$pyname || x.constructor.name) : 'object';
  const fstr = x => {
    if(Number.isNaN(x)) return 'nan'; if(x === Infinity) return 'inf'; if(x === -Infinity) return '-inf';
    if(x === 0) return Object.is(x, -0) ? '-0.0' : '0.0';
    const a = Math.abs(x);
    if(a >= 1e16 || a < 1e-4){ const m = /^(-?[\d.]+)e([+-])(\d+)$/.exec(x.toExponential()); return m[1] + 'e' + m[2] + m[3].padStart(2, '0'); }
    const s = String(x); return s.includes('.') ? s : s + '.0';
  };
  const strrepr = s => { const q = s.includes("'") && !s.includes('"') ? '"' : "'"; let o = q; for(const c of s){ o += c === q ? '\\' + c : c === '\\' ? '\\\\' : c === '\n' ? '\\n' : c === '\t' ? '\\t' : c === '\r' ? '\\r' : c.codePointAt(0) < 32 || c.codePointAt(0) === 127 ? '\\x' + c.codePointAt(0).toString(16).padStart(2, '0') : c; } return o + q; };
  let idc = 0x7f3a1c000000; const ids = new WeakMap();
  const idOf = o => { if(typeof o !== 'object' && typeof o !== 'function') return 0x1000 + Number(typeof o === 'bigint' ? o : 7); let v = ids.get(o); if(!v){ v = idc += 48; ids.set(o, v); } return v; };
  function repr0(x, isRepr, depth){
    if(x === null || x === undefined) return 'None';
    switch(typeof x){
      case 'boolean': return x ? 'True' : 'False';
      case 'bigint': return String(x);
      case 'number': return fstr(x);
      case 'string': return isRepr ? strrepr(x) : x;
      case 'function': return x.$pyname || x.$name ? `<class '${x.$pyname || x.$name}'>` : `<function ${x.$fname || x.name || '<lambda>'}>`;
    }
    if((depth || 0) > 40) return '...';
    const R = v => repr0(v, true, (depth || 0) + 1);
    if(Array.isArray(x)){
      if(x instanceof Deque) return 'deque([' + x.map(R).join(', ') + '])';
      if(isTup(x)) return '(' + x.map(R).join(', ') + (x.length === 1 ? ',' : '') + ')';
      return '[' + x.map(R).join(', ') + ']';
    }
    if(x instanceof PyDict){ const b = '{' + [...x.items()].map(([k, v]) => R(k) + ': ' + R(v)).join(', ') + '}'; return x instanceof Counter ? 'Counter(' + b + ')' : x instanceof DefaultDict ? 'defaultdict(' + (x.f ? repr0(x.f) : 'None') + ', ' + b + ')' : b; }
    if(x instanceof PySet) return x.size ? '{' + [...x.items()].map(R).join(', ') + '}' : 'set()';
    if(x instanceof PyRange) return x.c === 1n ? `range(${x.a}, ${x.b})` : `range(${x.a}, ${x.b}, ${x.c})`;
    if(x instanceof PyObject){
      if(!isRepr && typeof x.__str__ === 'function') return String(x.__str__());
      if(typeof x.__repr__ === 'function') return String(x.__repr__());
      if(typeof x.__str__ === 'function' && !x.$pyexc) return String(x.__str__());
      if(x.$pyexc){ const a = x.args || []; return errName(x) + '(' + a.map(R).join(', ') + ')'; }
      return `<__main__.${tname(x)} object at 0x${idOf(x).toString(16)}>`;
    }
    if(typeof x.next === 'function' && x[Symbol.iterator]) return '<generator object>';
    return String(x);
  }
  const str = x => typeof x === 'string' ? x : repr0(x, false);
  const repr = x => repr0(x, true);
  // ---- truthiness / equality / ordering ----
  const tr = x => {
    if(x === true) return true; if(x === false || x === null || x === undefined) return false;
    switch(typeof x){ case 'bigint': return x !== 0n; case 'number': return x !== 0; case 'string': return x.length > 0; }
    if(Array.isArray(x)) return x.length > 0;
    if(x instanceof PyDict || x instanceof PySet) return x.size > 0;
    if(x instanceof PyRange) return x.len() > 0;
    if(x instanceof PyObject){ if(typeof x.__bool__ === 'function') return tr(x.__bool__()); if(typeof x.__len__ === 'function') return tr(x.__len__() ); }
    return true;
  };
  const eq = (a, b) => {
    if(a === b) return true;
    if(a === null || a === undefined || b === null || b === undefined) return a == b;
    const ta = typeof a, tb = typeof b;
    if(ta === 'string' || tb === 'string') return false;
    if(ta !== 'object' && tb !== 'object' && ta !== 'function' && tb !== 'function') return a == b;
    if(a instanceof PyObject && typeof a.__eq__ === 'function') return tr(a.__eq__(b));
    if(b instanceof PyObject && typeof b.__eq__ === 'function') return tr(b.__eq__(a));
    if(Array.isArray(a) && Array.isArray(b)) return isTup(a) === isTup(b) && a.length === b.length && a.every((x, i) => eq(x, b[i]));
    if(a instanceof PyDict && b instanceof PyDict) return a.size === b.size && [...a.items()].every(([k, v]) => b.has(k) && eq(v, b.getv(k)));
    if(a instanceof PySet && b instanceof PySet) return a.size === b.size && [...a.items()].every(k => b.has(k));
    if(a instanceof PyRange && b instanceof PyRange) return eq([...a], [...b]);
    return false;
  };
  const cmp = (a, b, op) => {
    const ta = typeof a, tb = typeof b;
    if((ta === 'bigint' || ta === 'number' || ta === 'boolean') && (tb === 'bigint' || tb === 'number' || tb === 'boolean')){ const x = ta === 'boolean' ? +a : a, y = tb === 'boolean' ? +b : b; return x < y ? -1 : x > y ? 1 : 0; }
    if(ta === 'string' && tb === 'string') return a < b ? -1 : a > b ? 1 : 0;
    if(Array.isArray(a) && Array.isArray(b)){ const n = Math.min(a.length, b.length); for(let i = 0; i < n; i++){ if(!eq(a[i], b[i])) return cmp(a[i], b[i], op); } return a.length < b.length ? -1 : a.length > b.length ? 1 : 0; }
    if(a instanceof PySet && b instanceof PySet) return eq(a, b) ? 0 : a.issubset(b) ? -1 : b.issubset(a) ? 1 : NaN;
    const nm = {'<': '__lt__', '>': '__gt__', '<=': '__le__', '>=': '__ge__'}[op || '<'], rn = {'<': '__gt__', '>': '__lt__', '<=': '__ge__', '>=': '__le__'}[op || '<'];
    if(a instanceof PyObject && typeof a.__lt__ === 'function' && !(op && typeof a[nm] === 'function')){ if(tr(a.__lt__(b))) return -1; if(typeof b.__lt__ === 'function' && tr(b.__lt__(a))) return 1; return eq(a, b) ? 0 : 1; }
    throw raise('TypeError', `'${op || '<'}' not supported between instances of '${tname(a)}' and '${tname(b)}'`);
  };
  const userCmp = (a, b, op) => { const nm = {'<': '__lt__', '>': '__gt__', '<=': '__le__', '>=': '__ge__'}[op]; if(a instanceof PyObject && typeof a[nm] === 'function') return tr(a[nm](b)); const rn = {'<': '__gt__', '>': '__lt__', '<=': '__ge__', '>=': '__le__'}[op]; if(b instanceof PyObject && typeof b[rn] === 'function') return tr(b[rn](a)); return undefined; };
  const mkcmp = (op, f) => (a, b) => {
    const ta = typeof a;
    if(ta === typeof b && (ta === 'bigint' || ta === 'number' || ta === 'string')) return f(a, b);
    if(a instanceof PyObject || b instanceof PyObject){ const r = userCmp(a, b, op); if(r !== undefined) return r; }
    const c = cmp(a, b, op); return c !== c ? false : f(c, 0);
  };
  const lt = mkcmp('<', (a, b) => a < b), gt = mkcmp('>', (a, b) => a > b), le = mkcmp('<=', (a, b) => a <= b), ge = mkcmp('>=', (a, b) => a >= b);
  const sortCmp = (a, b) => { const ta = typeof a; if(ta === typeof b && (ta === 'bigint' || ta === 'number' || ta === 'string')) return a < b ? -1 : a > b ? 1 : 0; return cmp(a, b); };
  // ---- dict / set ----
  const ek = x => { const h = hk(x); return typeof h === 'string' ? 's' + h.length + ':' + h : typeof h === 'bigint' ? 'i' + h : typeof h === 'number' ? 'f' + h : h === null || h === undefined ? 'N' : 'o' + idOf(h); };
  const hk = k => {
    switch(typeof k){
      case 'boolean': return k ? 1n : 0n;
      case 'number': return Number.isInteger(k) ? BigInt(k) : k;
      case 'object': if(k === null) return k; if(Array.isArray(k)) return '\u0000T' + k.map(ek).join(','); if(k instanceof PyObject && typeof k.__hash__ === 'function') return '\u0000H' + String(k.__hash__()); return k;
    }
    return k;
  };
  class PyDict {
    constructor(){ this.m = new Map(); }
    get size(){ return this.m.size; }
    has(k){ return this.m.has(hk(k)); }
    missing(k){ throw raise('KeyError', repr(k)); }
    getv(k){ const e = this.m.get(hk(k)); if(e === undefined) return this.missing(k); return e[1]; }
    set(k, v){ const h = hk(k), e = this.m.get(h); if(e) e[1] = v; else this.m.set(h, [k, v]); }
    del(k){ if(!this.m.delete(hk(k))) throw raise('KeyError', repr(k)); }
    *items(){ for(const e of this.m.values()) yield e; }
    [Symbol.iterator](){ const it = this.m.values(); return {next(){ const r = it.next(); return r.done ? r : {done: false, value: r.value[0]}; }, [Symbol.iterator](){ return this; }}; }
  }
  class DefaultDict extends PyDict { constructor(f){ super(); this.f = f; } missing(k){ const v = this.f === null || this.f === undefined ? super.missing(k) : this.f(); this.set(k, v); return v; } }
  class Counter extends PyDict { missing(k){ return 0n; } }
  class PySet {
    constructor(){ this.m = new Map(); }
    get size(){ return this.m.size; }
    has(k){ return this.m.has(hk(k)); }
    add(k){ const h = hk(k); if(!this.m.has(h)) this.m.set(h, k); }
    del(k){ this.m.delete(hk(k)); }
    *items(){ yield* this.m.values(); }
    [Symbol.iterator](){ return this.m.values(); }
    issubset(o){ for(const k of this.items()) if(!o.has(k)) return false; return true; }
  }
  const mkset = it => { const s = new PySet(); for(const x of iter(it)) s.add(x); return s; };
  const mkdict = pairs => { const d = new PyDict(); for(const [k, v] of pairs) d.set(k, v); return d; };
  // ---- iteration ----
  function* usergen(o){ for(;;){ let v; try { v = o.__next__(); } catch(e){ if(e instanceof EXC.StopIteration) return; throw e; } yield v; } }
  function iter(x){
    if(Array.isArray(x)) return x;
    if(typeof x === 'string') return Array.from(x);
    if(x === null || x === undefined) throw raise('TypeError', "'NoneType' object is not iterable");
    if(x instanceof PyObject){ if(typeof x.__iter__ === 'function'){ const r = x.__iter__(); return r instanceof PyObject ? usergen(r) : iter(r); } if(typeof x.__next__ === 'function') return usergen(x); if(typeof x.__getitem__ === 'function') return (function*(){ for(let i = 0n;; i++){ try { yield x.__getitem__(i); } catch(e){ if(e instanceof EXC.IndexError) return; throw e; } } })(); }
    if(x[Symbol.iterator]) return x;
    throw raise('TypeError', `'${tname(x)}' object is not iterable`);
  }
  const list = it => { const a = []; for(const x of iter(it)) a.push(x); return a; };
  // ---- numbers ----
  const num = x => typeof x === 'boolean' ? BigInt(+x) : x;
  const isNum = x => typeof x === 'bigint' || typeof x === 'number' || typeof x === 'boolean';
  const bad = (op, a, b) => raise('TypeError', `unsupported operand type(s) for ${op}: '${tname(a)}' and '${tname(b)}'`);
  const user = (a, b, n, rn, op) => {
    if(a instanceof PyObject && typeof a[n] === 'function'){ const r = a[n](b); if(r !== P.NotImplemented) return r; }
    if(b instanceof PyObject && typeof b[rn] === 'function') return b[rn](a);
    throw bad(op, a, b);
  };
  const arith = (a, b, op, fi, ff, n, rn) => {
    if(isNum(a) && isNum(b)){ a = num(a); b = num(b); return typeof a === 'bigint' && typeof b === 'bigint' ? fi(a, b) : ff(Number(a), Number(b)); }
    return user(a, b, n, rn, op);
  };
  const add = (a, b) => {
    const ta = typeof a;
    if(ta === typeof b){ if(ta === 'bigint' || ta === 'number' || ta === 'string') return a + b; }
    if(Array.isArray(a) && Array.isArray(b) && isTup(a) === isTup(b)){ const r = a.concat(b); return isTup(a) ? tup(r) : r; }
    if(typeof a === 'string') throw raise('TypeError', `can only concatenate str (not "${tname(b)}") to str`);
    if(Array.isArray(a) && !(a instanceof PyObject)) throw raise('TypeError', `can only concatenate ${isTup(a) ? 'tuple' : 'list'} (not "${tname(b)}") to ${isTup(a) ? 'tuple' : 'list'}`);
    return arith(a, b, '+', (x, y) => x + y, (x, y) => x + y, '__add__', '__radd__');
  };
  const sub = (a, b) => {
    const ta = typeof a; if(ta === typeof b && (ta === 'bigint' || ta === 'number')) return a - b;
    if(a instanceof PySet && b instanceof PySet){ const r = new PySet(); for(const k of a.items()) if(!b.has(k)) r.add(k); return r; }
    return arith(a, b, '-', (x, y) => x - y, (x, y) => x - y, '__sub__', '__rsub__');
  };
  const rep = (s, n) => { n = Number(n); return n <= 0 ? (typeof s === 'string' ? '' : isTup(s) ? tup([]) : []) : typeof s === 'string' ? s.repeat(n) : (() => { let r = []; for(let i = 0; i < n; i++) r = r.concat(s); return isTup(s) ? tup(r) : r; })(); };
  const mul = (a, b) => {
    const ta = typeof a; if(ta === typeof b && (ta === 'bigint' || ta === 'number')) return a * b;
    if((typeof a === 'string' || Array.isArray(a)) && (typeof b === 'bigint' || typeof b === 'boolean')) return rep(a, num(b));
    if((typeof b === 'string' || Array.isArray(b)) && (typeof a === 'bigint' || typeof a === 'boolean')) return rep(b, num(a));
    return arith(a, b, '*', (x, y) => x * y, (x, y) => x * y, '__mul__', '__rmul__');
  };
  const div = (a, b) => arith(a, b, '/', (x, y) => { if(y === 0n) throw raise('ZeroDivisionError', 'division by zero'); return Number(x) / Number(y); }, (x, y) => { if(y === 0) throw raise('ZeroDivisionError', 'float division by zero'); return x / y; }, '__truediv__', '__rtruediv__');
  const fdiv = (a, b) => arith(a, b, '//', (x, y) => { if(y === 0n) throw raise('ZeroDivisionError', 'integer division or modulo by zero'); let q = x / y; if(x % y !== 0n && (x < 0n) !== (y < 0n)) q -= 1n; return q; }, (x, y) => { if(y === 0) throw raise('ZeroDivisionError', 'float floor division by zero'); return Math.floor(x / y); }, '__floordiv__', '__rfloordiv__');
  const pctfmt = (f, args) => {
    const a = isTup(args) ? args : [args]; let i = 0;
    return f.replace(/%(\([^)]*\))?([-+ 0#]*)(\*|\d+)?(?:\.(\d+))?([diouxXeEfFgGcrsa%])/g, (m, key, fl, w, p, c) => {
      if(c === '%') return '%';
      let v = key ? args.getv(key.slice(1, -1)) : a[i++]; if(v === undefined) throw raise('TypeError', 'not enough arguments for format string');
      let s;
      if('di'.includes(c) || c === 'u'){ s = String(typeof v === 'number' ? BigInt(Math.trunc(v)) : num(v)); }
      else if('xXo'.includes(c)){ s = (c === 'o' ? 8 : 16) === 8 ? num(v).toString(8) : num(v).toString(16); if(c === 'X') s = s.toUpperCase(); if(fl.includes('#')) s = (c === 'o' ? '0o' : c === 'x' ? '0x' : '0X') + s; }
      else if('eEfFgG'.includes(c)){ v = Number(num(v)); s = c.toLowerCase() === 'f' ? v.toFixed(p === undefined ? 6 : +p) : c.toLowerCase() === 'e' ? expfmt(v, p === undefined ? 6 : +p) : gfmt(v, p === undefined ? 6 : +p); if(c === 'E' || c === 'G') s = s.toUpperCase(); }
      else if(c === 'c') s = typeof v === 'string' ? v : String.fromCodePoint(Number(v));
      else if(c === 'r' || c === 'a') s = repr(v); else s = str(v);
      if(p !== undefined && c === 's') s = s.slice(0, +p);
      if(fl.includes('+') && 'dieEfFgG'.includes(c) && !s.startsWith('-')) s = '+' + s; else if(fl.includes(' ') && 'dieEfFgG'.includes(c) && !s.startsWith('-')) s = ' ' + s;
      const width = w === '*' ? Number(a[i++]) : +w || 0;
      return fl.includes('-') ? s.padEnd(width) : fl.includes('0') && c !== 's' ? (s[0] === '-' || s[0] === '+' ? s[0] + s.slice(1).padStart(width - 1, '0') : s.padStart(width, '0')) : s.padStart(width);
    });
  };
  const expfmt = (v, p) => { const m = /^(-?[\d.]+)e([+-])(\d+)$/.exec(v.toExponential(p)); return m ? m[1] + 'e' + m[2] + m[3].padStart(2, '0') : String(v); };
  const gfmt = (v, p) => { if(!isFinite(v)) return fstr(v); p = p === 0 ? 1 : p; if(v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))); if(e < -4 || e >= p){ let s = expfmt(v, p - 1); return s.replace(/\.?0+e/, 'e'); } let s = v.toFixed(Math.max(0, p - 1 - e)); return s.includes('.') ? s.replace(/\.?0+$/, '') : s; };
  const mod = (a, b) => {
    if(typeof a === 'string') return pctfmt(a, b);
    return arith(a, b, '%', (x, y) => { if(y === 0n) throw raise('ZeroDivisionError', 'integer division or modulo by zero'); let r = x % y; if(r !== 0n && (r < 0n) !== (y < 0n)) r += y; return r; }, (x, y) => { if(y === 0) throw raise('ZeroDivisionError', 'float modulo'); const r = x % y; return r !== 0 && (r < 0) !== (y < 0) ? r + y : r; }, '__mod__', '__rmod__');
  };
  const pow = (a, b, m) => {
    if(m !== undefined && m !== null){ let r = 1n, x = num(a) % num(m), e = num(b); const M = num(m); while(e > 0n){ if(e & 1n) r = r * x % M; x = x * x % M; e >>= 1n; } return r; }
    return arith(a, b, '** or pow()', (x, y) => { if(y < 0n) return Math.pow(Number(x), Number(y)); if(y > 100000n && x !== 0n && x !== 1n && x !== -1n) throw raise('OverflowError', 'exponent too large'); return x ** y; }, (x, y) => { if(x === 0 && y < 0) throw raise('ZeroDivisionError', '0.0 cannot be raised to a negative power'); return Math.pow(x, y); }, '__pow__', '__rpow__');
  };
  const bit = (op, f, setf) => (a, b) => {
    if(a instanceof PySet && b instanceof PySet && setf) return setf(a, b);
    if(isNum(a) && isNum(b) && typeof num(a) === 'bigint' && typeof num(b) === 'bigint') return f(num(a), num(b));
    throw bad(op, a, b);
  };
  const band = bit('&', (a, b) => a & b, (a, b) => { const r = new PySet(); for(const k of a.items()) if(b.has(k)) r.add(k); return r; });
  const bor = bit('|', (a, b) => a | b, (a, b) => { const r = new PySet(); for(const k of a.items()) r.add(k); for(const k of b.items()) r.add(k); return r; });
  const bxor = bit('^', (a, b) => a ^ b, (a, b) => { const r = new PySet(); for(const k of a.items()) if(!b.has(k)) r.add(k); for(const k of b.items()) if(!a.has(k)) r.add(k); return r; });
  const shl = bit('<<', (a, b) => { if(b < 0n) throw raise('ValueError', 'negative shift count'); return a << b; });
  const shr = bit('>>', (a, b) => { if(b < 0n) throw raise('ValueError', 'negative shift count'); return a >> b; });
  const neg = a => { const x = num(a); if(typeof x === 'bigint' || typeof x === 'number') return -x; if(a instanceof PyObject && typeof a.__neg__ === 'function') return a.__neg__(); throw raise('TypeError', `bad operand type for unary -: '${tname(a)}'`); };
  const pos = a => { const x = num(a); if(typeof x === 'bigint' || typeof x === 'number') return x; throw raise('TypeError', `bad operand type for unary +: '${tname(a)}'`); };
  const inv = a => { const x = num(a); if(typeof x === 'bigint') return ~x; throw raise('TypeError', `bad operand type for unary ~: '${tname(a)}'`); };
  const iadd = (a, b) => { if(Array.isArray(a) && !isTup(a) && b !== undefined){ for(const x of iter(b)) a.push(x); return a; } if(a instanceof PySet && b instanceof PySet && false) return a; return add(a, b); };
  const isin = (x, c) => {
    if(typeof c === 'string'){ if(typeof x !== 'string') throw raise('TypeError', "'in <string>' requires string as left operand, not " + tname(x)); return c.includes(x); }
    if(Array.isArray(c)) return c.some(y => eq(x, y));
    if(c instanceof PyDict || c instanceof PySet) return c.has(x);
    if(c instanceof PyRange){ return typeof x === 'bigint' ? c.len() > 0 && (c.c > 0n ? x >= c.a && x < c.b : x <= c.a && x > c.b) && (x - c.a) % c.c === 0n : false; }
    if(c instanceof PyObject && typeof c.__contains__ === 'function') return tr(c.__contains__(x));
    for(const y of iter(c)) if(eq(x, y)) return true;
    return false;
  };
  // ---- indexing ----
  const sliceIdx = (len, s) => {
    const step = s.c === null || s.c === undefined ? 1 : Number(s.c); if(step === 0) throw raise('ValueError', 'slice step cannot be zero');
    const cl = (v, d, lo, hi) => { if(v === null || v === undefined) return d; v = Number(v); if(v < 0) v += len; return Math.min(Math.max(v, lo), hi); };
    let a, b;
    if(step > 0){ a = cl(s.a, 0, 0, len); b = cl(s.b, len, 0, len); } else { a = cl(s.a, len - 1, -1, len - 1); b = cl(s.b, -1, -1, len - 1); }
    const out = []; if(step > 0) for(let i = a; i < b; i += step) out.push(i); else for(let i = a; i > b; i += step) out.push(i);
    return out;
  };
  const gi = (o, i) => {
    if(Array.isArray(o)){
      if(typeof i === 'bigint' || typeof i === 'boolean'){ let n = Number(i); const L = o.length; if(n < 0) n += L; if(n < 0 || n >= L) throw raise('IndexError', (isTup(o) ? 'tuple' : 'list') + ' index out of range'); return o[n]; }
      if(i instanceof PySlice){ const r = sliceIdx(o.length, i).map(k => o[k]); return isTup(o) ? tup(r) : r; }
      throw raise('TypeError', `${isTup(o) ? 'tuple' : 'list'} indices must be integers or slices, not ${tname(i)}`);
    }
    if(typeof o === 'string'){
      if(typeof i === 'bigint'){ let n = Number(i); if(n < 0) n += o.length; if(n < 0 || n >= o.length) throw raise('IndexError', 'string index out of range'); return o[n]; }
      if(i instanceof PySlice) return sliceIdx(o.length, i).map(k => o[k]).join('');
      throw raise('TypeError', `string indices must be integers, not '${tname(i)}'`);
    }
    if(o instanceof PyDict) return o.getv(i);
    if(o instanceof PyRange){ if(i instanceof PySlice) return sliceIdx(o.len(), i).map(k => o.at(k)); let n = Number(i); if(n < 0) n += o.len(); if(n < 0 || n >= o.len()) throw raise('IndexError', 'range object index out of range'); return o.at(n); }
    if(o instanceof PyObject && typeof o.__getitem__ === 'function') return o.__getitem__(i);
    throw raise('TypeError', `'${tname(o)}' object is not subscriptable`);
  };
  const si = (o, i, v) => {
    if(Array.isArray(o) && !isTup(o)){
      if(i instanceof PySlice){ const idx = sliceIdx(o.length, i); const nv = list(v); if(i.c === null || i.c === undefined || i.c === 1n){ const a = idx.length ? idx[0] : Math.min(Math.max(i.a === null || i.a === undefined ? 0 : Number(i.a) < 0 ? Number(i.a) + o.length : Number(i.a), 0), o.length); o.splice(a, idx.length, ...nv); } else { if(nv.length !== idx.length) throw raise('ValueError', 'attempt to assign sequence of wrong size to extended slice'); idx.forEach((k, j) => { o[k] = nv[j]; }); } return; }
      let n = Number(i); if(n < 0) n += o.length; if(n < 0 || n >= o.length) throw raise('IndexError', 'list assignment index out of range'); o[n] = v; return;
    }
    if(o instanceof PyDict){ o.set(i, v); return; }
    if(o instanceof PyObject && typeof o.__setitem__ === 'function'){ o.__setitem__(i, v); return; }
    throw raise('TypeError', `'${tname(o)}' object does not support item assignment`);
  };
  const di = (o, i) => {
    if(o instanceof PyDict) return o.del(i);
    if(Array.isArray(o) && !isTup(o)){ if(i instanceof PySlice){ const idx = new Set(sliceIdx(o.length, i)); const keep = o.filter((_, k) => !idx.has(k)); o.length = 0; o.push(...keep); return; } let n = Number(i); if(n < 0) n += o.length; if(n < 0 || n >= o.length) throw raise('IndexError', 'list assignment index out of range'); o.splice(n, 1); return; }
    if(o instanceof PyObject && typeof o.__delitem__ === 'function') return o.__delitem__(i);
    throw raise('TypeError', `'${tname(o)}' object doesn't support item deletion`);
  };
  const unpack = (v, n, star) => {
    const a = list(v);
    if(star < 0){ if(a.length > n) throw raise('ValueError', `too many values to unpack (expected ${n})`); if(a.length < n) throw raise('ValueError', `not enough values to unpack (expected ${n}, got ${a.length})`); return a; }
    if(a.length < n - 1) throw raise('ValueError', `not enough values to unpack (expected at least ${n - 1}, got ${a.length})`);
    const after = n - star - 1; return [...a.slice(0, star), a.slice(star, a.length - after), ...a.slice(a.length - after)];
  };
  // ---- format mini-language ----
  const fmtv = (v, spec) => {
    if(!spec) return str(v);
    if(v instanceof PyObject && typeof v.__format__ === 'function') return v.__format__(spec);
    const m = /^(?:(.)?([<>^=]))?([-+ ])?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([a-zA-Z%])?$/s.exec(spec);
    if(!m) throw raise('ValueError', 'Invalid format specifier');
    let [, fill, al, sign, alt, zero, w, grp, prec, ty] = m; w = w ? +w : 0;
    let s, numeric = isNum(v);
    if(zero && !al){ fill = '0'; al = '='; } fill = fill || ' ';
    if(numeric){
      let x = num(v);
      if(ty === undefined) ty = typeof x === 'bigint' ? 'd' : prec !== undefined ? 'g' : 'r';
      if(typeof x === 'number' && 'dxXob'.includes(ty)) throw raise('ValueError', `Unknown format code '${ty}' for object of type 'float'`);
      const neg = typeof x === 'bigint' ? x < 0n : x < 0 || Object.is(x, -0); let ax = typeof x === 'bigint' ? (neg ? -x : x) : Math.abs(x);
      switch(ty){
        case 'd': s = String(ax); break; case 'x': s = ax.toString(16); break; case 'X': s = ax.toString(16).toUpperCase(); break; case 'o': s = ax.toString(8); break; case 'b': s = ax.toString(2); break;
        case 'c': s = String.fromCodePoint(Number(ax)); break;
        case 'f': case 'F': s = Number(ax).toFixed(prec === undefined ? 6 : +prec); break;
        case 'e': case 'E': s = expfmt(Number(ax), prec === undefined ? 6 : +prec); if(ty === 'E') s = s.toUpperCase(); break;
        case 'g': case 'G': s = gfmt(Number(ax), prec === undefined ? 6 : +prec); break;
        case '%': s = (Number(ax) * 100).toFixed(prec === undefined ? 6 : +prec) + '%'; break;
        default: s = typeof ax === 'number' ? fstr(ax) : String(ax);
      }
      if(alt && 'xXob'.includes(ty)) s = {x: '0x', X: '0X', o: '0o', b: '0b'}[ty] + s;
      if(grp){ const [ip, fp] = s.split('.'); s = ip.replace(/\B(?=(\d{3})+(?!\d))/g, grp) + (fp !== undefined ? '.' + fp : ''); }
      const sg = neg ? '-' : sign === '+' ? '+' : sign === ' ' ? ' ' : '';
      if(al === '=' || (zero && !m[2])){ return sg + s.padStart(w - sg.length, fill); }
      s = sg + s; al = al || '>';
    } else {
      if(ty !== undefined && ty !== 's') throw raise('ValueError', `Unknown format code '${ty}' for object of type '${tname(v)}'`);
      s = str(v); if(prec !== undefined) s = s.slice(0, +prec); al = al || '<';
    }
    if(s.length >= w) return s;
    const pad = w - s.length;
    return al === '<' ? s + fill.repeat(pad) : al === '>' ? fill.repeat(pad) + s : fill.repeat(pad >> 1) + s + fill.repeat(pad - (pad >> 1));
  };
  const strformat = (t, a) => {
    const kw = a.length && a[a.length - 1] instanceof Kw ? a.pop().o : {}; let auto = 0;
    return t.replace(/\{\{|\}\}|\{([^{}!:]*)(?:!([rsa]))?(?::([^{}]*))?\}/g, (m, name, conv, spec) => {
      if(m === '{{') return '{'; if(m === '}}') return '}';
      let v; const [head, ...rest] = (name || '').split(/(?=[.\[])/);
      if(head === '') v = a[auto++]; else if(/^\d+$/.test(head)) v = a[+head]; else v = kw[head];
      if(v === undefined && !(head in kw) && !/^\d*$/.test(head)) throw raise('KeyError', repr(head));
      for(const r of rest) v = r[0] === '.' ? ga(v, r.slice(1)) : gi(v, /^\d+$/.test(r.slice(1, -1)) ? BigInt(r.slice(1, -1)) : r.slice(1, -1));
      if(conv === 'r') v = repr(v); else if(conv === 's') v = str(v);
      return fmtv(v, spec);
    });
  };
  // ---- builtin methods ----
  const kwOf = a => a.length && a[a.length - 1] instanceof Kw ? a.pop().o : {};
  const keyed = (k, a) => k ? a.map(x => [k(x), x]) : a.map(x => [x, x]);
  const sortList = (arr, key, reverse) => { const k = keyed(key, arr); k.sort((x, y) => sortCmp(x[0], y[0])); if(reverse) k.reverse(); return k.map(x => x[1]); };
  const sortStable = (arr, key, reverse) => { // reverse keeps equal elements in original order
    const k = keyed(key, arr).map((p, i) => [p[0], p[1], i]);
    k.sort((x, y) => { const c = sortCmp(x[0], y[0]); return reverse ? (c === 0 ? x[2] - y[2] : -c) : c; });
    return k.map(x => x[1]);
  };
  const strip = (s, chars, l, r) => { const set = chars === undefined || chars === null ? null : chars; const ok = c => set === null ? !/\s/.test(c) : !set.includes(c); let a = 0, b = s.length; if(l) while(a < b && !ok(s[a])) a++; if(r) while(b > a && !ok(s[b - 1])) b--; return s.slice(a, b); };
  const ix = (v, d) => v === undefined || v === null ? d : Number(v);
  const idx2 = (s, a, b) => { let lo = ix(a, 0), hi = ix(b, s.length); if(lo < 0) lo = Math.max(0, lo + s.length); if(hi < 0) hi = Math.max(0, hi + s.length); return [lo, Math.min(hi, s.length)]; };
  const splitWs = (s, max) => { const out = []; let i = 0; const n = s.length; max = max === undefined || max === null ? -1 : Number(max); while(true){ while(i < n && /\s/.test(s[i])) i++; if(i >= n) break; if(max >= 0 && out.length === max){ out.push(s.slice(i).replace(/\s+$/, '')); break; } let j = i; while(j < n && !/\s/.test(s[j])) j++; out.push(s.slice(i, j)); i = j; } return out; };
  const S = {
    upper: s => s.toUpperCase(), lower: s => s.toLowerCase(), casefold: s => s.toLowerCase(), strip: (s, c) => strip(s, c, 1, 1), lstrip: (s, c) => strip(s, c, 1, 0), rstrip: (s, c) => strip(s, c, 0, 1),
    split: (s, ...a) => { const k = kwOf(a); let [sep, max] = a; if(k.sep !== undefined) sep = k.sep; if(k.maxsplit !== undefined) max = k.maxsplit; if(sep === undefined || sep === null) return splitWs(s, max); if(sep === '') throw raise('ValueError', 'empty separator'); const parts = s.split(sep); max = max === undefined ? -1 : Number(max); if(max >= 0 && parts.length > max + 1) return [...parts.slice(0, max), parts.slice(max).join(sep)]; return parts; },
    rsplit: (s, sep, max) => { if(sep === undefined || sep === null) return splitWs(s, max); const parts = s.split(sep); max = max === undefined ? -1 : Number(max); if(max >= 0 && parts.length > max + 1) return [parts.slice(0, parts.length - max).join(sep), ...parts.slice(parts.length - max)]; return parts; },
    splitlines: s => s.split(/\r?\n/).filter((x, i, a) => i < a.length - 1 || x !== ''),
    join: (s, it) => { const a = list(it); for(const x of a) if(typeof x !== 'string') throw raise('TypeError', `sequence item ${a.indexOf(x)}: expected str instance, ${tname(x)} found`); return a.join(s); },
    replace: (s, a, b, n) => { if(n === undefined || Number(n) < 0) return s.split(a).join(b); let r = s, out = '', c = Number(n); while(c-- > 0){ const i = r.indexOf(a); if(i < 0) break; out += r.slice(0, i) + b; r = r.slice(i + a.length); } return out + r; },
    find: (s, t, a, b) => { const [lo, hi] = idx2(s, a, b); const i = s.slice(0, hi).indexOf(t, lo); return BigInt(i); },
    rfind: (s, t, a, b) => { const [lo, hi] = idx2(s, a, b); const i = s.slice(0, hi).lastIndexOf(t); return BigInt(i >= lo ? i : -1); },
    index: (s, t, a, b) => { const r = S.find(s, t, a, b); if(r < 0n) throw raise('ValueError', 'substring not found'); return r; },
    rindex: (s, t, a, b) => { const r = S.rfind(s, t, a, b); if(r < 0n) throw raise('ValueError', 'substring not found'); return r; },
    startswith: (s, t, a) => (Array.isArray(t) ? t : [t]).some(x => s.startsWith(x, ix(a, 0))), endswith: (s, t) => (Array.isArray(t) ? t : [t]).some(x => s.endsWith(x)),
    count: (s, t, a, b) => { const [lo, hi] = idx2(s, a, b); const x = s.slice(lo, hi); if(t === '') return BigInt(x.length + 1); return BigInt(x.split(t).length - 1); },
    isdigit: s => /^\d+$/.test(s), isnumeric: s => /^\d+$/.test(s), isdecimal: s => /^\d+$/.test(s), isalpha: s => /^\p{L}+$/u.test(s), isalnum: s => /^[\p{L}\d]+$/u.test(s), isspace: s => /^\s+$/.test(s),
    isupper: s => /[A-Z]/.test(s) && s === s.toUpperCase(), islower: s => /[a-z]/.test(s) && s === s.toLowerCase(), istitle: s => s !== '' && S.title(s) === s,
    title: s => s.toLowerCase().replace(/(^|[^A-Za-z])([a-z])/g, (m, p, c) => p + c.toUpperCase()), capitalize: s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(), swapcase: s => [...s].map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join(''),
    center: (s, w, f = ' ') => { w = Number(w); const p = w - s.length; if(p <= 0) return s; const l = (p >> 1) + (p & w & 1); return f.repeat(l) + s + f.repeat(p - l); },
    ljust: (s, w, f = ' ') => s.padEnd(Number(w), f), rjust: (s, w, f = ' ') => s.padStart(Number(w), f), zfill: (s, w) => { w = Number(w); const sg = s[0] === '-' || s[0] === '+' ? s[0] : ''; return sg + s.slice(sg.length).padStart(w - sg.length, '0'); },
    format: (s, ...a) => strformat(s, a), partition: (s, t) => { const i = s.indexOf(t); return i < 0 ? tup([s, '', '']) : tup([s.slice(0, i), t, s.slice(i + t.length)]); }, rpartition: (s, t) => { const i = s.lastIndexOf(t); return i < 0 ? tup(['', '', s]) : tup([s.slice(0, i), t, s.slice(i + t.length)]); },
    removeprefix: (s, p) => s.startsWith(p) ? s.slice(p.length) : s, removesuffix: (s, p) => p && s.endsWith(p) ? s.slice(0, -p.length) : s, encode: s => s, __len__: s => BigInt(s.length), __contains__: (s, t) => s.includes(t),
  };
  const need = (a, n, f) => { if(a.length < n) throw raise('TypeError', `${f}() takes at least ${n} argument`); };
  const L = {
    append: (l, x) => { l.push(x); return null; }, extend: (l, it) => { for(const x of [...iter(it)]) l.push(x); return null; }, insert: (l, i, x) => { let n = Number(i); if(n < 0) n = Math.max(0, n + l.length); l.splice(n, 0, x); return null; },
    pop: (l, i) => { if(!l.length) throw raise('IndexError', 'pop from empty list'); let n = i === undefined ? l.length - 1 : Number(i); if(n < 0) n += l.length; if(n < 0 || n >= l.length) throw raise('IndexError', 'pop index out of range'); return l.splice(n, 1)[0]; },
    remove: (l, x) => { const i = l.findIndex(y => eq(x, y)); if(i < 0) throw raise('ValueError', 'list.remove(x): x not in list'); l.splice(i, 1); return null; },
    index: (l, x, a, b) => { const [lo, hi] = idx2(l, a, b); for(let i = lo; i < hi; i++) if(eq(l[i], x)) return BigInt(i); throw raise('ValueError', `${repr(x)} is not in ${isTup(l) ? 'tuple' : 'list'}`); },
    count: (l, x) => BigInt(l.filter(y => eq(x, y)).length), reverse: l => { l.reverse(); return null; }, copy: l => l.slice(), clear: l => { l.length = 0; return null; },
    sort: (l, ...a) => { const k = kwOf(a); const r = sortStable(l, k.key === null ? undefined : k.key, k.reverse !== undefined && tr(k.reverse)); l.length = 0; l.push(...r); return null; },
  };
  const DQ = {
    appendleft: (d, x) => { d.unshift(x); return null; }, popleft: d => { if(!d.length) throw raise('IndexError', 'pop from an empty deque'); return d.shift(); }, extendleft: (d, it) => { for(const x of iter(it)) d.unshift(x); return null; },
    rotate: (d, n = 1n) => { const k = ((Number(n) % d.length) + d.length) % d.length || 0; if(d.length) d.unshift(...d.splice(d.length - k, k)); return null; },
  };
  const D = {
    get: (d, k, def = null) => d.has(k) ? d.getv(k) : def, keys: d => [...d], values: d => [...d.items()].map(e => e[1]), items: d => [...d.items()].map(e => tup([e[0], e[1]])),
    pop: (d, k, ...def) => { if(d.has(k)){ const v = d.getv(k); d.del(k); return v; } if(def.length) return def[0]; throw raise('KeyError', repr(k)); },
    setdefault: (d, k, v = null) => { if(!d.has(k)) d.set(k, v); return d.getv(k); }, clear: d => { d.m.clear(); return null; }, copy: d => { const r = new d.constructor(d.f); for(const [k, v] of d.items()) r.set(k, v); return r; },
    update: (d, o, ...a) => { const k = kwOf(a); if(o instanceof PyDict){ for(const [x, v] of [...o.items()]) d.set(x, v); } else if(o !== undefined){ for(const p of iter(o)){ const [x, v] = list(p); d.set(x, v); } } for(const x in k) d.set(x, k[x]); return null; },
    popitem: d => { const e = [...d.items()].pop(); if(!e) throw raise('KeyError', 'popitem(): dictionary is empty'); d.del(e[0]); return tup([e[0], e[1]]); },
    most_common: (d, n) => { const r = sortStable([...d.items()].map(e => tup([e[0], e[1]])), x => x[1], true); return n === undefined || n === null ? r : r.slice(0, Number(n)); },
    elements: d => { const r = []; for(const [k, v] of d.items()) for(let i = 0n; i < v; i++) r.push(k); return r; },
    total: d => [...d.items()].reduce((a, e) => a + e[1], 0n),
  };
  const ST = {
    add: (s, x) => { s.add(x); return null; }, remove: (s, x) => { if(!s.has(x)) throw raise('KeyError', repr(x)); s.del(x); return null; }, discard: (s, x) => { s.del(x); return null; }, clear: s => { s.m.clear(); return null; },
    pop: s => { for(const k of s.items()){ s.del(k); return k; } throw raise('KeyError', 'pop from an empty set'); }, copy: s => mkset(s),
    union: (s, ...o) => o.reduce((a, b) => bor(a, mkset(b)), s), intersection: (s, ...o) => o.reduce((a, b) => band(a, mkset(b)), s), difference: (s, ...o) => o.reduce((a, b) => sub(a, mkset(b)), s), symmetric_difference: (s, o) => bxor(s, mkset(o)),
    update: (s, ...o) => { for(const x of o) for(const k of iter(x)) s.add(k); return null; }, issubset: (s, o) => s.issubset(mkset(o)), issuperset: (s, o) => mkset(o).issubset(s), isdisjoint: (s, o) => ![...s.items()].some(k => mkset(o).has(k)),
    intersection_update: (s, o) => { const r = band(s, mkset(o)); s.m = r.m; return null; }, difference_update: (s, o) => { const r = sub(s, mkset(o)); s.m = r.m; return null; },
  };
  const N = { bit_length: x => BigInt(num(x) === 0n ? 0 : (num(x) < 0n ? -num(x) : num(x)).toString(2).length), is_integer: x => Number.isInteger(x), conjugate: x => x, real: x => x };
  const tables = x => {
    if(typeof x === 'string') return [S]; if(Array.isArray(x)) return x instanceof Deque ? [DQ, L] : isTup(x) ? [{index: L.index, count: L.count}] : [L];
    if(x instanceof PyDict) return [D]; if(x instanceof PySet) return [ST]; if(typeof x === 'bigint' || typeof x === 'number' || typeof x === 'boolean') return [N];
    if(x instanceof PyRange) return [{index: (r, v) => BigInt([...r].findIndex(y => y === v)), count: (r, v) => BigInt([...r].filter(y => y === v).length)}]; return [];
  };
  const mc = (o, n, ...a) => {
    if(o === null || o === undefined) throw raise('AttributeError', `'NoneType' object has no attribute '${n}'`);
    if(!(o instanceof PyObject)){ for(const t of tables(o)) if(Object.hasOwn(t, n)) return t[n](o, ...a); }
    const f = o[n];
    if(typeof f !== 'function') throw raise('AttributeError', `'${tname(o)}' object has no attribute '${n}'`);
    return f.apply(o, a);
  };
  const ga = (o, n) => {
    if(o === null || o === undefined) throw raise('AttributeError', `'NoneType' object has no attribute '${n}'`);
    if(n === '__class__') return typeOf(o);
    if(n === '__name__') return o.$pyname || o.$name || o.$fname || o.name;
    if(!(o instanceof PyObject) && typeof o !== 'function'){ for(const t of tables(o)) if(Object.hasOwn(t, n)) return (...a) => t[n](o, ...a); }
    if(typeof o === 'bigint' && n === 'real') return o;
    const v = o[n];
    if(v === undefined && !(n in Object(o))) throw raise('AttributeError', `'${tname(o)}' object has no attribute '${n}'`);
    if(typeof v === 'function' && o instanceof PyObject && !Object.hasOwn(o, n)) return v.bind(o);
    return v;
  };
  const typeOf = x => x instanceof PyObject ? x.constructor.$px || x.constructor : x === null || x === undefined ? NoneType : typeof x === 'bigint' ? B.int : typeof x === 'number' ? B.float : typeof x === 'boolean' ? B.bool : typeof x === 'string' ? B.str : isTup(x) ? B.tuple : Array.isArray(x) ? B.list : x instanceof PyDict ? B.dict : x instanceof PySet ? B.set : x instanceof PyRange ? B.range : typeof x === 'function' ? FunctionT : B.object;
  const NoneType = function NoneType(){}; NoneType.$name = 'NoneType'; const FunctionT = function(){}; FunctionT.$name = 'function';
  // ---- calls with keyword arguments ----
  const kwcall = (f, self, args) => {
    const last = args[args.length - 1]; const kw = Object.assign({}, last.o); const pos = Array.prototype.slice.call(args, 0, -1);
    const names = f.$p || []; const out = pos.slice();
    for(let i = pos.length; i < names.length; i++){ if(Object.hasOwn(kw, names[i])){ out[i] = kw[names[i]]; delete kw[names[i]]; } else out[i] = undefined; }
    while(out.length && out[out.length - 1] === undefined) out.pop();
    for(const k in kw) if(!f.$ks) throw raise('TypeError', `${f.$pyname || f.name || 'function'}() got an unexpected keyword argument '${k}'`);
    if(f.$ks){ while(out.length < names.length) out.push(undefined); const e = new Kw(kw); e.bound = true; out.push(e); }
    else if(Object.keys(last.o).length && out.length < names.length && false) return null;
    return f.apply(self, out);
  };
  const def = (f, p, ks, name) => { f.$p = p; f.$ks = ks; f.$pyname = undefined; f.$fname = name; return f; };
  const meta = (f, p, ks) => { f.$p = p; f.$ks = ks; };
  const rest = r => { const kw = new PyDict(); let a = r; if(r.length && r[r.length - 1] instanceof Kw){ a = r.slice(0, -1); for(const k in r[r.length - 1].o) kw.set(k, r[r.length - 1].o[k]); } return [tup(a), kw]; };
  const kwfrom = d => { const o = {}; for(const [k, v] of d.items()) o[k] = v; return new Kw(o); };
  const cattr = (C, n, v) => {
    Object.defineProperty(C, n, {value: v, writable: true, configurable: true, enumerable: true});
    if(!Object.hasOwn(C.prototype, n)) Object.defineProperty(C.prototype, n, {configurable: true, get(){ return this.constructor[n]; }, set(x){ Object.defineProperty(this, n, {value: x, writable: true, configurable: true, enumerable: true}); }});
  };
  const cls = (C, name) => { C.$pyname = name; return wrap(C); };
  // ---- builtins ----
  const B = {};
  const fn = (name, f) => { f.$name = name; B[name] = f; return f; };
  const parseInt_ = (s, base) => {
    let t = s.trim().replace(/_/g, ''); let neg = false; if(t[0] === '+' || t[0] === '-'){ neg = t[0] === '-'; t = t.slice(1); }
    base = base === undefined ? 10 : Number(base);
    if(base === 0 || base === 16 || base === 2 || base === 8){ const p = /^0([xXoObB])/.exec(t); if(p){ const b = {x: 16, o: 8, b: 2}[p[1].toLowerCase()]; if(base === 0 || base === b){ base = b; t = t.slice(2); } } if(base === 0) base = 10; }
    const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base); if(!t || ![...t.toLowerCase()].every(c => digits.includes(c))) throw raise('ValueError', `invalid literal for int() with base ${base}: ${repr(s)}`);
    let r = 0n; for(const c of t.toLowerCase()) r = r * BigInt(base) + BigInt(digits.indexOf(c)); return neg ? -r : r;
  };
  fn('int', (x, base) => {
    if(x === undefined) return 0n;
    if(typeof x === 'string') return parseInt_(x, base);
    if(typeof x === 'bigint') return x; if(typeof x === 'boolean') return BigInt(+x);
    if(typeof x === 'number'){ if(!isFinite(x)) throw raise(Number.isNaN(x) ? 'ValueError' : 'OverflowError', Number.isNaN(x) ? 'cannot convert float NaN to integer' : 'cannot convert float infinity to integer'); return BigInt(Math.trunc(x)); }
    if(x instanceof PyObject && typeof x.__int__ === 'function') return x.__int__();
    throw raise('TypeError', `int() argument must be a string, a bytes-like object or a real number, not '${tname(x)}'`);
  });
  fn('float', x => {
    if(x === undefined) return 0; if(typeof x === 'number') return x; if(typeof x === 'bigint') return Number(x); if(typeof x === 'boolean') return +x;
    if(typeof x === 'string'){ const t = x.trim().replace(/_/g, '').toLowerCase(); if(/^[-+]?(inf|infinity)$/.test(t)) return t[0] === '-' ? -Infinity : Infinity; if(/^[-+]?nan$/.test(t)) return NaN; if(!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/.test(t)) throw raise('ValueError', `could not convert string to float: ${repr(x)}`); return parseFloat(t); }
    if(x instanceof PyObject && typeof x.__float__ === 'function') return x.__float__();
    throw raise('TypeError', `float() argument must be a string or a real number, not '${tname(x)}'`);
  });
  fn('str', x => x === undefined ? '' : str(x)); fn('repr', repr); fn('bool', x => x === undefined ? false : tr(x));
  fn('len', x => {
    if(typeof x === 'string' || Array.isArray(x)) return BigInt(x.length); if(x instanceof PyDict || x instanceof PySet) return BigInt(x.size); if(x instanceof PyRange) return BigInt(x.len());
    if(x instanceof PyObject && typeof x.__len__ === 'function') return x.__len__();
    throw raise('TypeError', `object of type '${tname(x)}' has no len()`);
  });
  fn('list', it => it === undefined ? [] : list(it)); fn('tuple', it => tup(it === undefined ? [] : list(it)));
  fn('set', it => it === undefined ? new PySet() : mkset(it)); B.frozenset = B.set;
  fn('dict', (o, ...a) => { const d = new PyDict(); if(o instanceof Kw){ for(const k in o.o) d.set(k, o.o[k]); return d; } if(o !== undefined) D.update(d, o); const k = kwOf(a); for(const x in k) d.set(x, k[x]); return d; });
  fn('range', (a, b, c) => { if(b === undefined){ b = a; a = 0n; } if(c === undefined) c = 1n; for(const v of [a, b, c]) if(typeof num(v) !== 'bigint') throw raise('TypeError', `'${tname(v)}' object cannot be interpreted as an integer`); if(c === 0n) throw raise('ValueError', 'range() arg 3 must not be zero'); return new PyRange(num(a), num(b), num(c)); });
  fn('print', (...a) => { const k = kwOf(a); const sep = k.sep === undefined || k.sep === null ? ' ' : k.sep, end = k.end === undefined || k.end === null ? '\n' : k.end; (k.file === P.stderr ? $we : $w)(a.map(str).join(sep) + end); return null; });
  fn('input', p => { if(p !== undefined) $w(str(p)); const l = $ST.Console.ReadLine(); if(l === null || l === undefined) throw raise('EOFError', 'EOF when reading a line'); return l; });
  fn('abs', x => { if(x instanceof PyObject && typeof x.__abs__ === 'function') return x.__abs__(); const v = num(x); if(typeof v === 'bigint') return v < 0n ? -v : v; if(typeof v === 'number') return Math.abs(v); throw raise('TypeError', `bad operand type for abs(): '${tname(x)}'`); });
  fn('round', (x, nd) => {
    const v = num(x); if(typeof v === 'bigint') return nd === undefined || nd === null || Number(nd) >= 0 ? v : (() => { const m = 10n ** BigInt(-Number(nd)); let q = v / m, r = v % m; if(r * 2n > m || (r * 2n === m && q % 2n !== 0n)) q += 1n; return q * m; })();
    if(nd === undefined || nd === null){ if(!isFinite(v)) throw raise(Number.isNaN(v) ? 'ValueError' : 'OverflowError', 'cannot convert float to integer'); let r = Math.round(v); if(Math.abs(v % 1) === 0.5) r = 2 * Math.round(v / 2); return BigInt(r); }
    const n = Number(nd); if(!isFinite(v)) return v; const m = 10 ** n; const y = v * m; if(Math.abs(y % 1) === 0.5) return 2 * Math.round(y / 2) / m; return Number(v.toFixed(Math.max(0, n)));
  });
  fn('divmod', (a, b) => tup([fdiv(a, b), mod(a, b)]));
  fn('pow', pow);
  const reduceKey = (name, better) => (...a) => {
    const k = kwOf(a); let items = a.length === 1 ? list(a[0]) : a;
    if(!items.length){ if(k.default !== undefined) return k.default; throw raise('ValueError', `${name}() arg is an empty sequence`); }
    let best = items[0], bk = k.key ? k.key(best) : best;
    for(let i = 1; i < items.length; i++){ const kk = k.key ? k.key(items[i]) : items[i]; if(better(kk, bk)){ best = items[i]; bk = kk; } }
    return best;
  };
  fn('max', reduceKey('max', (x, y) => gt(x, y))); fn('min', reduceKey('min', (x, y) => lt(x, y)));
  fn('sum', (it, ...a) => { const k = kwOf(a); let s = a.length ? a[0] : k.start !== undefined ? k.start : 0n; for(const x of iter(it)) s = add(s, x); return s; });
  fn('sorted', (it, ...a) => { const k = kwOf(a); return sortStable(list(it), k.key === null ? undefined : k.key, k.reverse !== undefined && tr(k.reverse)); });
  fn('reversed', it => { if(it instanceof PyObject && typeof it.__reversed__ === 'function') return it.__reversed__(); const a = it instanceof PyDict ? [...it] : list(it); return (function*(){ for(let i = a.length - 1; i >= 0; i--) yield a[i]; })(); });
  fn('enumerate', (it, ...a) => { const k = kwOf(a); let i = a.length ? num(a[0]) : k.start !== undefined ? num(k.start) : 0n; return (function*(){ for(const x of iter(it)) yield tup([i++, x]); })(); });
  fn('zip', (...a) => { kwOf(a); const its = a.map(x => iter(x)[Symbol.iterator]()); return (function*(){ if(!its.length) return; for(;;){ const r = []; for(const it of its){ const n = it.next(); if(n.done) return; r.push(n.value); } yield tup(r); } })(); });
  fn('map', (f, ...its) => { const is = its.map(x => iter(x)[Symbol.iterator]()); return (function*(){ for(;;){ const r = []; for(const it of is){ const n = it.next(); if(n.done) return; r.push(n.value); } yield f(...r); } })(); });
  fn('filter', (f, it) => (function*(){ for(const x of iter(it)) if(f === null ? tr(x) : tr(f(x))) yield x; })());
  fn('any', it => { for(const x of iter(it)) if(tr(x)) return true; return false; }); fn('all', it => { for(const x of iter(it)) if(!tr(x)) return false; return true; });
  fn('chr', n => { n = Number(n); if(n < 0 || n > 0x10ffff) throw raise('ValueError', 'chr() arg not in range(0x110000)'); return String.fromCodePoint(n); });
  fn('ord', c => { if(typeof c !== 'string' || [...c].length !== 1) throw raise('TypeError', `ord() expected a character, but string of length ${typeof c === 'string' ? c.length : 1} found`); return BigInt(c.codePointAt(0)); });
  const radix = (p, b) => x => { const v = num(x); return (v < 0n ? '-' : '') + p + (v < 0n ? -v : v).toString(b); };
  fn('hex', radix('0x', 16)); fn('bin', radix('0b', 2)); fn('oct', radix('0o', 8));
  fn('id', x => BigInt(idOf(x))); const djb = t => { let h = 5381n; for(const c of t) h = (h * 33n + BigInt(c.charCodeAt(0))) & 0xffffffffffffn; return h; };
  fn('hash', x => { if(typeof x === 'string') return djb(x); if(typeof x === 'bigint') return x; if(typeof x === 'boolean') return BigInt(+x); if(typeof x === 'number') return Number.isInteger(x) ? BigInt(x) : djb(String(x)); if(Array.isArray(x)){ if(!isTup(x)) throw raise('TypeError', "unhashable type: 'list'"); return djb(ek(x)); } if(x instanceof PyDict || x instanceof PySet) throw raise('TypeError', `unhashable type: '${tname(x)}'`); if(x instanceof PyObject && typeof x.__hash__ === 'function') return x.__hash__(); return BigInt(idOf(x)); });
  fn('callable', x => typeof x === 'function' || (x instanceof PyObject && typeof x.__call__ === 'function'));
  fn('iter', x => { const i = iter(x); return i[Symbol.iterator]()[Symbol.iterator] ? (Array.isArray(i) ? (function*(){ yield* i; })() : i) : i; });
  fn('next', (g, ...d) => { if(g instanceof PyObject && typeof g.__next__ === 'function') return g.__next__(); if(!g || typeof g.next !== 'function') throw raise('TypeError', `'${tname(g)}' object is not an iterator`); const r = g.next(); if(r.done){ if(d.length) return d[0]; throw raise('StopIteration', ''); } return r.value; });
  fn('isinstance', (x, c) => { if(Array.isArray(c)) return c.some(y => B.isinstance(x, y)); if(c && c.$chk) return c.$chk(x); if(c === B.object) return true; if(typeof c !== 'function') throw raise('TypeError', 'isinstance() arg 2 must be a type or tuple of types'); return x instanceof c; });
  fn('issubclass', (a, b) => typeof a === 'function' && (a === b || a.prototype instanceof b));
  fn('type', x => typeOf(x));
  fn('getattr', (o, n, ...d) => { try { return ga(o, n); } catch(e){ if(d.length && e instanceof EXC.AttributeError) return d[0]; throw e; } });
  fn('setattr', (o, n, v) => { o[n] = v; return null; }); fn('hasattr', (o, n) => { try { ga(o, n); return true; } catch(e){ if(e instanceof EXC.AttributeError) return false; throw e; } });
  fn('delattr', (o, n) => { delete o[n]; return null; });
  fn('format', (v, s = '') => fmtv(v, s));
  fn('slice', (a, b, c) => b === undefined ? new PySlice(null, a, null) : new PySlice(a, b, c === undefined ? null : c));
  fn('exit', c => { $ST.Environment.Exit(c === undefined || c === null ? 0 : typeof c === 'string' ? 1 : Number(c)); }); B.quit = B.exit;
  fn('open', () => { throw raise('OSError', 'file access is not available'); });
  fn('vars', () => { throw raise('NotImplementedError', 'vars() is not supported'); });
  fn('object', () => new PyObject());
  B.object = wrap(PyObject); PyObject.$pyname = 'object'; PyObject.$chk = () => true; B.object.$chk = () => true;
  B.int.$chk = x => typeof x === 'bigint' || typeof x === 'boolean'; B.float.$chk = x => typeof x === 'number'; B.str.$chk = x => typeof x === 'string'; B.bool.$chk = x => typeof x === 'boolean';
  B.list.$chk = x => Array.isArray(x) && !isTup(x) && !(x instanceof Deque); B.tuple.$chk = isTup; B.dict.$chk = x => x instanceof PyDict; B.set.$chk = x => x instanceof PySet; B.range.$chk = x => x instanceof PyRange;
  for(const n in EXC){ B[n] = wrap(EXC[n]); }
  B.Ellipsis = null; B.__name__ = '__main__'; P.NotImplemented = {$ni: true}; B.NotImplemented = P.NotImplemented;
  // ---- modules ----
  const M = {};
  const mathFn = (f, dom) => x => { const v = Number(num(x)); if(dom && !dom(v)) throw raise('ValueError', 'math domain error'); return f(v); };
  const toInt = v => { if(!isFinite(v)) throw raise(Number.isNaN(v) ? 'ValueError' : 'OverflowError', 'cannot convert float to integer'); return BigInt(v); };
  const gcd2 = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while(b){ [a, b] = [b, a % b]; } return a; };
  M.math = {pi: Math.PI, e: Math.E, tau: 2 * Math.PI, inf: Infinity, nan: NaN,
    sqrt: mathFn(Math.sqrt, v => v >= 0 || Number.isNaN(v)), sin: mathFn(Math.sin), cos: mathFn(Math.cos), tan: mathFn(Math.tan), asin: mathFn(Math.asin, v => Math.abs(v) <= 1), acos: mathFn(Math.acos, v => Math.abs(v) <= 1), atan: mathFn(Math.atan), sinh: mathFn(Math.sinh), cosh: mathFn(Math.cosh), tanh: mathFn(Math.tanh),
    exp: mathFn(Math.exp), fabs: mathFn(Math.abs), log2: mathFn(Math.log2, v => v > 0), log10: mathFn(Math.log10, v => v > 0), degrees: mathFn(v => v * 180 / Math.PI), radians: mathFn(v => v * Math.PI / 180),
    log: (x, b) => { const v = Number(num(x)); if(v <= 0) throw raise('ValueError', 'math domain error'); return b === undefined ? Math.log(v) : Math.log(v) / Math.log(Number(num(b))); },
    floor: x => typeof num(x) === 'bigint' ? num(x) : toInt(Math.floor(x)), ceil: x => typeof num(x) === 'bigint' ? num(x) : toInt(Math.ceil(x)), trunc: x => typeof num(x) === 'bigint' ? num(x) : toInt(Math.trunc(x)),
    pow: (a, b) => Math.pow(Number(num(a)), Number(num(b))), atan2: (a, b) => Math.atan2(Number(num(a)), Number(num(b))), hypot: (...a) => Math.hypot(...a.map(x => Number(num(x)))),
    isnan: x => Number.isNaN(Number(num(x))), isinf: x => Math.abs(Number(num(x))) === Infinity, isfinite: x => isFinite(Number(num(x))), copysign: (a, b) => Math.sign(Number(b)) * Math.abs(Number(a)) || (Object.is(Number(b), -0) ? -Math.abs(Number(a)) : Math.abs(Number(a))),
    isclose: (a, b, ...r) => { const k = kwOf(r); const rt = k.rel_tol === undefined ? 1e-9 : k.rel_tol, at = k.abs_tol === undefined ? 0 : k.abs_tol; a = Number(num(a)); b = Number(num(b)); return a === b || Math.abs(a - b) <= Math.max(rt * Math.max(Math.abs(a), Math.abs(b)), at); },
    gcd: (...a) => a.reduce((x, y) => gcd2(num(x), num(y)), 0n), lcm: (...a) => a.reduce((x, y) => { x = num(x); y = num(y); return x === 0n || y === 0n ? 0n : (x * y < 0n ? -x * y : x * y) / gcd2(x, y); }, 1n),
    factorial: n => { n = num(n); if(n < 0n) throw raise('ValueError', 'factorial() not defined for negative values'); let r = 1n; for(let i = 2n; i <= n; i++) r *= i; return r; },
    isqrt: n => { n = num(n); if(n < 0n) throw raise('ValueError', 'isqrt() argument must be nonnegative'); if(n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while(x * x > n) x--; while((x + 1n) * (x + 1n) <= n) x++; return x; },
    comb: (n, k) => { n = num(n); k = num(k); if(k < 0n || k > n) return 0n; let r = 1n; for(let i = 1n; i <= k; i++) r = r * (n - k + i) / i; return r; }, perm: (n, k) => { n = num(n); k = k === undefined ? n : num(k); if(k > n) return 0n; let r = 1n; for(let i = 0n; i < k; i++) r *= n - i; return r; },
    prod: (it, ...a) => { const k = kwOf(a); let r = k.start === undefined ? 1n : k.start; for(const x of iter(it)) r = mul(r, x); return r; }, fsum: it => { let s = 0; for(const x of iter(it)) s += Number(num(x)); return s; }, dist: (p, q) => Math.hypot(...list(p).map((x, i) => Number(num(x)) - Number(num(list(q)[i])))),
  };
  const stdin = {readline: () => { const l = $ST.Console.ReadLine(); return l === null ? '' : l + '\n'; }, read: () => { let s = '', l; while((l = $ST.Console.ReadLine()) !== null) s += l + '\n'; return s; }, readlines: () => { const r = []; let l; while((l = $ST.Console.ReadLine()) !== null) r.push(l + '\n'); return r; }, *[Symbol.iterator](){ let l; while((l = $ST.Console.ReadLine()) !== null) yield l + '\n'; }};
  const out = w => ({write: s => { w(String(s)); return BigInt(String(s).length); }, flush: () => null, writelines: it => { for(const s of iter(it)) w(s); return null; }});
  P.stderr = out($we);
  M.sys = {argv: tup(['main.py']), stdin, stdout: out($w), stderr: P.stderr, exit: B.exit, maxsize: 9223372036854775807n, setrecursionlimit: () => null, getrecursionlimit: () => 1000n, version: '3.12.0', platform: 'linux', path: [], modules: new PyDict()};
  const rnd = () => Math.random();
  M.random = {random: rnd, seed: () => null, randint: (a, b) => { a = num(a); b = num(b); if(a > b) throw raise('ValueError', 'empty range for randrange()'); return a + BigInt(Math.floor(rnd() * Number(b - a + 1n))); },
    randrange: (a, b, c) => { const r = B.range(a, b, c); const n = r.len(); if(!n) throw raise('ValueError', 'empty range for randrange()'); return r.at(Math.floor(rnd() * n)); }, uniform: (a, b) => Number(num(a)) + rnd() * (Number(num(b)) - Number(num(a))),
    choice: s => { const a = list(s); if(!a.length) throw raise('IndexError', 'Cannot choose from an empty sequence'); return a[Math.floor(rnd() * a.length)]; }, shuffle: a => { for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return null; },
    sample: (s, k) => { const a = list(s).slice(); M.random.shuffle(a); if(Number(k) > a.length) throw raise('ValueError', 'Sample larger than population or is negative'); return a.slice(0, Number(k)); }, choices: (s, ...r) => { const k = kwOf(r); const a = list(s); const n = k.k === undefined ? 1 : Number(k.k); return Array.from({length: n}, () => a[Math.floor(rnd() * a.length)]); }, gauss: (m, s) => Number(m) + Number(s) * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()) };
  M.time = {time: () => Date.now() / 1000, sleep: () => null, perf_counter: () => performance.now() / 1000, monotonic: () => performance.now() / 1000, time_ns: () => BigInt(Date.now()) * 1000000n, process_time: () => performance.now() / 1000};
  M.string = {ascii_lowercase: 'abcdefghijklmnopqrstuvwxyz', ascii_uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ascii_letters: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', digits: '0123456789', hexdigits: '0123456789abcdefABCDEF', punctuation: '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~', whitespace: ' \t\n\r\x0b\x0c'};
  const clsOf = (C, name) => { C.$pyname = name; return wrap(C); };
  M.collections = {defaultdict: new Proxy(DefaultDict, {apply: (t, th, a) => new DefaultDict(a[0]), construct: (t, a) => new DefaultDict(a[0])}), Counter: new Proxy(Counter, {apply: (t, th, a) => { const c = new Counter(); if(a[0] !== undefined) for(const x of iter(a[0])) c.set(x, c.has(x) ? c.getv(x) + 1n : 1n); return c; }}), OrderedDict: B.dict,
    deque: (it, ml) => { const d = new Deque(); if(it !== undefined) for(const x of iter(it)) d.push(x); return d; }};
  M.collections.Counter.$chk = x => x instanceof Counter; M.collections.defaultdict.$chk = x => x instanceof DefaultDict;
  M.functools = {reduce: (f, it, ...i) => { const a = list(it); let acc, s = 0; if(i.length) acc = i[0]; else { if(!a.length) throw raise('TypeError', 'reduce() of empty iterable with no initial value'); acc = a[0]; s = 1; } for(let k = s; k < a.length; k++) acc = f(acc, a[k]); return acc; },
    lru_cache: (f, ...r) => typeof f === 'function' ? f : (g => g), cache: f => f, partial: (f, ...a) => (...b) => f(...a, ...b), wraps: () => f => f, cmp_to_key: f => x => ({__lt__: y => f(x, y) < 0, __proto__: PyObject.prototype, x})};
  M.itertools = {
    chain: (...its) => (function*(){ for(const it of its) yield* iter(it); })(), count: (s = 0n, st = 1n) => (function*(){ for(let i = s;; i = add(i, st)) yield i; })(), repeat: (x, n) => (function*(){ for(let i = 0n; n === undefined || i < n; i++) yield x; })(),
    islice: (it, a, b, c) => { if(b === undefined){ b = a; a = 0n; } if(c === undefined) c = 1n; return (function*(){ let i = 0n, nx = num(a); for(const x of iter(it)){ if(b !== null && i >= b) return; if(i === nx){ yield x; nx += c; } i++; } })(); },
    accumulate: (it, f) => (function*(){ let acc, first = true; for(const x of iter(it)){ acc = first ? x : f ? f(acc, x) : add(acc, x); first = false; yield acc; } })(),
    product: (...a) => { const k = kwOf(a); let pools = a.map(list); if(k.repeat) pools = Array.from({length: Number(k.repeat)}, () => pools).flat(); return (function*(){ const idx = pools.map(() => 0); if(pools.some(p => !p.length)) return; for(;;){ yield tup(idx.map((i, j) => pools[j][i])); let j = pools.length - 1; while(j >= 0 && ++idx[j] === pools[j].length){ idx[j] = 0; j--; } if(j < 0) return; } })(); },
    permutations: (it, r) => { const p = list(it); const n = r === undefined || r === null ? p.length : Number(r); return (function*(){ const used = Array(p.length).fill(false), cur = []; function* rec(){ if(cur.length === n){ yield tup(cur.slice()); return; } for(let i = 0; i < p.length; i++){ if(used[i]) continue; used[i] = true; cur.push(p[i]); yield* rec(); cur.pop(); used[i] = false; } } yield* rec(); })(); },
    combinations: (it, r) => { const p = list(it); const n = Number(r); return (function*(){ const cur = []; function* rec(s){ if(cur.length === n){ yield tup(cur.slice()); return; } for(let i = s; i < p.length; i++){ cur.push(p[i]); yield* rec(i + 1); cur.pop(); } } yield* rec(0); })(); },
    zip_longest: (...a) => { const k = kwOf(a); const ls = a.map(list); const n = Math.max(0, ...ls.map(l => l.length)); return (function*(){ for(let i = 0; i < n; i++) yield tup(ls.map(l => i < l.length ? l[i] : k.fillvalue === undefined ? null : k.fillvalue)); })(); },
    groupby: (it, key) => (function*(){ let cur, grp = null, ck; for(const x of iter(it)){ const k = key ? key(x) : x; if(grp && eq(k, ck)){ grp.push(x); } else { if(grp) yield tup([ck, grp]); grp = [x]; ck = k; } } if(grp) yield tup([ck, grp]); })(),
  };
  const heapUp = (h, i) => { while(i > 0){ const p = (i - 1) >> 1; if(lt(h[i], h[p])){ [h[i], h[p]] = [h[p], h[i]]; i = p; } else break; } };
  const heapDown = (h, i) => { const n = h.length; for(;;){ let m = i; const l = 2 * i + 1, r = l + 1; if(l < n && lt(h[l], h[m])) m = l; if(r < n && lt(h[r], h[m])) m = r; if(m === i) return; [h[i], h[m]] = [h[m], h[i]]; i = m; } };
  M.heapq = {heappush: (h, x) => { h.push(x); heapUp(h, h.length - 1); return null; }, heappop: h => { if(!h.length) throw raise('IndexError', 'index out of range'); const t = h[0], l = h.pop(); if(h.length){ h[0] = l; heapDown(h, 0); } return t; }, heapify: h => { for(let i = (h.length >> 1) - 1; i >= 0; i--) heapDown(h, i); return null; },
    heappushpop: (h, x) => { if(h.length && lt(h[0], x)){ const t = h[0]; h[0] = x; heapDown(h, 0); return t; } return x; }, nlargest: (n, it, ...r) => { const k = kwOf(r); return sortStable(list(it), k.key, true).slice(0, Number(n)); }, nsmallest: (n, it, ...r) => { const k = kwOf(r); return sortStable(list(it), k.key, false).slice(0, Number(n)); }};
  const bis = (right) => (a, x, lo = 0n, hi) => { let l = Number(lo), h = hi === undefined ? a.length : Number(hi); while(l < h){ const m = (l + h) >> 1; if(right ? lt(x, a[m]) : lt(a[m], x)) { if(right) h = m; else l = m + 1; } else { if(right) l = m + 1; else h = m; } } return BigInt(l); };
  M.bisect = {bisect_left: bis(false), bisect_right: bis(true), bisect: bis(true), insort: (a, x) => { a.splice(Number(bis(true)(a, x)), 0, x); return null; }, insort_left: (a, x) => { a.splice(Number(bis(false)(a, x)), 0, x); return null; }};
  const deep = x => { if(Array.isArray(x)){ const r = x.map(deep); if(isTup(x)) tup(r); return r; } if(x instanceof PyDict){ const r = new x.constructor(x.f); for(const [k, v] of x.items()) r.set(deep(k), deep(v)); return r; } if(x instanceof PySet) return mkset([...x.items()].map(deep)); if(x instanceof PyObject){ const r = Object.create(Object.getPrototypeOf(x)); for(const k of Object.keys(x)) r[k] = deep(x[k]); return r; } return x; };
  const shallow = x => { if(Array.isArray(x)){ const r = x.slice(); if(isTup(x)) tup(r); return r; } if(x instanceof PyDict) return D.copy(x); if(x instanceof PySet) return mkset(x); if(x instanceof PyObject) return Object.assign(Object.create(Object.getPrototypeOf(x)), x); return x; };
  M.copy = {copy: shallow, deepcopy: deep};
  M.typing = new Proxy({}, {get: () => null}); M.__future__ = new Proxy({}, {get: () => null});
  const imp = n => { if(!Object.hasOwn(M, n)) throw raise('ModuleNotFoundError', `No module named '${n}'`); return M[n]; };
  const impf = (n, a) => { const m = imp(n); if(!(a in m)) throw raise('ImportError', `cannot import name '${a}' from '${n}'`); return m[a]; };
  const undef = n => { throw raise('NameError', `name '${n}' is not defined`); };
  const unnamed = {add, sub, mul, div, fdiv, mod, pow, band, bor, bxor, shl, shr, neg, pos, inv, iadd, eq, lt, gt, le, ge, tr, str, repr, iter, list, isin, gi, si, di, unpack, fmtv, mc, ga, tup, Kw, PySlice, PyObject, kwcall, def, meta, rest, kwfrom, cattr, cls, exc, isexc, mkraise, top, raise, imp, impf, undef, mkset, mkdict, PyDict, PySet, strformat, errName};
  const r = {};
  for(const k in unnamed) r['$' + k] = unnamed[k];
  r.$b = B; r.$ne = (a, b) => !eq(a, b); r.$reraise = () => { throw raise('RuntimeError', 'No active exception to reraise'); };
  r.$slice = (a, b, c) => new PySlice(a === undefined ? null : a, b === undefined ? null : b, c === undefined ? null : c);
  r.$yfrom = x => iter(x); r.$arr = a => a; r.$new = (C, ...a) => new C(...a);
  r.$modnames = Object.keys(M);
  return r;
}

// ===== Python front end: lexer, parser, JavaScript generator =====
const PY_KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const PY_OPS = ['**=', '//=', '>>=', '<<=', '...', '->', ':=', '==', '!=', '<=', '>=', '**', '//', '<<', '>>', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', ...'+-*/%&|^~<>=()[]{},:.;@'];
function lexPy(src){
  src = src.replace(/\r\n?/g, '\n'); if(src.charCodeAt(0) === 0xfeff) src = src.slice(1);
  const T = []; let i = 0, line = 1, depth = 0, bol = true; const n = src.length; const ind = [0];
  const push = (t, v, x) => T.push(Object.assign({t, v, line}, x));
  const unesc = (s, raw) => {
    if(raw) return s; let o = '';
    for(let k = 0; k < s.length; k++){
      const c = s[k]; if(c !== '\\'){ o += c; continue; }
      const e = s[++k]; const m = {n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', a: '\x07', b: '\b', f: '\f', v: '\v', '0': '\0'};
      if(e === '\n') continue; if(e in m){ o += m[e]; continue; }
      if(e === 'x'){ o += String.fromCharCode(parseInt(s.substr(k + 1, 2), 16)); k += 2; continue; }
      if(e === 'u'){ o += String.fromCharCode(parseInt(s.substr(k + 1, 4), 16)); k += 4; continue; }
      if(e === 'U'){ o += String.fromCodePoint(parseInt(s.substr(k + 1, 8), 16)); k += 8; continue; }
      o += '\\' + e;
    }
    return o;
  };
  // splits an f-string body into literal text and {expression} fields
  const fparts = (s, raw, ln) => {
    const parts = []; let lit = '', k = 0;
    const flush = () => { if(lit){ parts.push(unesc(lit, raw)); lit = ''; } };
    while(k < s.length){
      const c = s[k];
      if(c === '{' && s[k + 1] === '{'){ lit += '{'; k += 2; continue; }
      if(c === '}' && s[k + 1] === '}'){ lit += '}'; k += 2; continue; }
      if(c === '}') throw new CError("SyntaxError: f-string: single '}' is not allowed", ln);
      if(c !== '{'){ lit += c; k++; continue; }
      flush(); k++; let d = 0, e = '';
      for(;; k++){
        if(k >= s.length) throw new CError("SyntaxError: f-string: expecting '}'", ln);
        const ch = s[k];
        if(ch === '"' || ch === "'"){ const q = ch; e += ch; k++; while(k < s.length && s[k] !== q){ e += s[k++]; } e += q; continue; }
        if('([{'.includes(ch)) d++; else if(')]'.includes(ch)) d--; else if(ch === '}'){ if(d === 0) break; d--; }
        else if(d === 0 && ch === ':') break;
        else if(d === 0 && ch === '!' && s[k + 1] !== '=') break;
        e += ch;
      }
      let conv = null, spec = null, dbg = false;
      if(/[^=!<>]=\s*$/.test(e) && !/[=!<>]=\s*$/.test(e)){ dbg = true; }
      if(s[k] === '!'){ conv = s[k + 1]; k += 2; }
      if(s[k] === ':'){ k++; let d2 = 0, sp = ''; while(k < s.length && !(s[k] === '}' && d2 === 0)){ if(s[k] === '{') d2++; else if(s[k] === '}') d2--; sp += s[k++]; } spec = fparts(sp, true, ln); }
      if(s[k] !== '}') throw new CError("SyntaxError: f-string: expecting '}'", ln);
      k++;
      parts.push({src: dbg ? e.replace(/=\s*$/, '') : e, conv: dbg && !conv && !spec ? 'r' : conv, spec, line: ln, dbg: dbg ? e : null});
    }
    flush(); return parts;
  };
  while(i < n){
    if(bol && depth === 0){
      let col = 0, j = i; while(j < n && (src[j] === ' ' || src[j] === '\t' || src[j] === '\f')){ col += src[j] === '\t' ? 8 - (col % 8) : 1; j++; }
      if(j >= n){ i = j; break; }
      if(src[j] === '\n' || src[j] === '#'){ while(j < n && src[j] !== '\n') j++; i = j + 1; line++; continue; }
      if(col > ind[ind.length - 1]){ ind.push(col); push('indent'); }
      else while(col < ind[ind.length - 1]){ ind.pop(); push('dedent'); if(col > ind[ind.length - 1]) throw new CError('IndentationError: unindent does not match any outer indentation level', line); }
      i = j; bol = false;
    }
    const c = src[i];
    if(c === '\n'){ if(depth === 0){ push('nl'); bol = true; } line++; i++; continue; }
    if(c === ' ' || c === '\t' || c === '\f'){ i++; continue; }
    if(c === '#'){ while(i < n && src[i] !== '\n') i++; continue; }
    if(c === '\\' && src[i + 1] === '\n'){ i += 2; line++; continue; }
    let m;
    if((m = /^([rRuUbBfF]{0,2})("""|'''|"|')/.exec(src.slice(i, i + 5))) && (m[1] === '' || /^(r|u|b|f|rb|br|fr|rf)$/i.test(m[1]))){
      const flags = m[1].toLowerCase(), q = m[2]; const raw = flags.includes('r'), isF = flags.includes('f'); const startLine = line;
      if(flags.includes('b')) throw new CError('SyntaxError: bytes literals are not supported', line);
      i += m[0].length; let s = '';
      for(;;){
        if(i >= n) throw new CError('SyntaxError: unterminated string literal', startLine);
        if(src.startsWith(q, i)){ i += q.length; break; }
        if(src[i] === '\\'){ s += src[i] + (src[i + 1] === undefined ? '' : src[i + 1]); if(src[i + 1] === '\n') line++; i += 2; continue; }
        if(src[i] === '\n'){ if(q.length === 1) throw new CError('SyntaxError: unterminated string literal', startLine); line++; }
        s += src[i++];
      }
      if(isF) push('fstr', null, {parts: fparts(s, raw, startLine), line: startLine}); else push('str', unesc(s, raw), {line: startLine});
      continue;
    }
    if((m = /^(?:0[xX][0-9a-fA-F_]+|0[oO][0-7_]+|0[bB][01_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?)/.exec(src.slice(i, i + 100))) && (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] || '')))){
      let txt = m[0]; i += txt.length; if(/^[jJ]/.test(src[i] || '')) throw new CError('SyntaxError: complex numbers are not supported', line);
      const clean = txt.replace(/_/g, ''); const isF = !/^0[xXoObB]/.test(clean) && /[.eE]/.test(clean);
      push('num', clean, {flt: isF}); continue;
    }
    if((m = /^[\p{L}_][\p{L}\p{N}_]*/u.exec(src.slice(i, i + 200)))){ i += m[0].length; push('id', m[0]); continue; }
    const op = PY_OPS.find(o => src.startsWith(o, i));
    if(!op) throw new CError(`SyntaxError: invalid character '${c}'`, line);
    if('([{'.includes(op)) depth++; else if(')]}'.includes(op)) depth = Math.max(0, depth - 1);
    i += op.length; push('op', op);
  }
  if(T.length && T[T.length - 1].t !== 'nl' && T[T.length - 1].t !== 'dedent') push('nl');
  while(ind.length > 1){ ind.pop(); push('dedent'); }
  push('eof', '<end of file>');
  return T;
}

const N_ = (k, line, o) => Object.assign({k, line}, o);
class PyParser {
  constructor(toks){ this.t = toks; this.p = 0; }
  get cur(){ return this.t[this.p]; }
  pk(o){ return this.t[Math.min(this.p + (o || 0), this.t.length - 1)]; }
  isv(v, o){ const k = this.pk(o); return (k.t === 'op' || (k.t === 'id' && PY_KW.has(k.v))) && k.v === v; }
  eat(v){ if(this.isv(v)){ this.p++; return true; } return false; }
  err(m, k){ throw new CError('SyntaxError: ' + m, (k || this.cur).line); }
  exp(v){ if(!this.eat(v)) this.err(`expected '${v}'`); }
  name(){ const k = this.cur; if(k.t !== 'id' || PY_KW.has(k.v)) this.err('invalid syntax'); this.p++; return k.v; }
  nl(){ if(this.cur.t === 'eof') return; if(this.cur.t !== 'nl') this.err('invalid syntax'); this.p++; }
  program(){ const b = []; while(this.cur.t !== 'eof'){ if(this.cur.t === 'nl'){ this.p++; continue; } if(this.cur.t === 'indent') throw new CError('IndentationError: unexpected indent', this.cur.line); b.push(...this.statement()); } return b; }
  suite(){
    this.exp(':');
    if(this.cur.t !== 'nl') return this.simpleLine();
    this.p++; if(this.cur.t !== 'indent') throw new CError('IndentationError: expected an indented block', this.cur.line);
    this.p++; const b = [];
    while(this.cur.t !== 'dedent' && this.cur.t !== 'eof'){ if(this.cur.t === 'nl'){ this.p++; continue; } b.push(...this.statement()); }
    if(this.cur.t === 'dedent') this.p++;
    return b;
  }
  statement(){
    const k = this.cur, line = k.line;
    if(k.t === 'id'){
      switch(k.v){
        case 'if': return [this.ifStmt()];
        case 'while': { this.p++; const c = this.test(); const body = this.suite(); let orelse = null; if(this.eat('else')) orelse = this.suite(); return [N_('while', line, {c, body, orelse})]; }
        case 'for': { this.p++; const target = this.targets(); this.exp('in'); const it = this.testlist(); const body = this.suite(); let orelse = null; if(this.eat('else')) orelse = this.suite(); return [N_('for', line, {target, it, body, orelse})]; }
        case 'try': return [this.tryStmt()];
        case 'def': return [this.funcDef([])];
        case 'class': return [this.classDef([])];
        case 'with': this.err("the 'with' statement is not supported"); break;
        case 'async': case 'await': this.err('async code is not supported'); break;
      }
    }
    if(this.isv('@')){
      const decs = []; while(this.eat('@')){ decs.push(this.test()); this.nl(); }
      if(this.isv('def')) return [this.funcDef(decs)]; if(this.isv('class')) return [this.classDef(decs)]; this.err('invalid syntax');
    }
    return this.simpleLine();
  }
  simpleLine(){ const out = [this.simple()]; while(this.eat(';')){ if(this.cur.t === 'nl' || this.cur.t === 'eof') break; out.push(this.simple()); } this.nl(); return out; }
  ifStmt(){
    const line = this.cur.line; this.p++; const c = this.test(); const body = this.suite(); let orelse = null;
    if(this.isv('elif')) orelse = [this.ifStmt()]; else if(this.eat('else')) orelse = this.suite();
    return N_('if', line, {c, body, orelse});
  }
  tryStmt(){
    const line = this.cur.line; this.p++; const body = this.suite(); const handlers = []; let orelse = null, fin = null;
    while(this.isv('except')){
      this.p++; let type = null, name = null; if(this.isv('*')) this.err('except* is not supported');
      if(!this.isv(':')){ type = this.test(); if(this.eat('as')) name = this.name(); }
      handlers.push({type, name, body: this.suite()});
    }
    if(handlers.length && this.eat('else')) orelse = this.suite();
    if(this.eat('finally')) fin = this.suite();
    if(!handlers.length && !fin) this.err("expected 'except' or 'finally' block");
    return N_('try', line, {body, handlers, orelse, fin});
  }
  params(end){
    const ps = []; let star = false;
    while(!this.isv(end)){
      if(this.eat('/')){ this.eat(','); continue; }
      if(this.eat('**')){ const n = this.name(); if(end === ')' && this.eat(':')) this.test(); ps.push({n, kind: '**'}); }
      else if(this.eat('*')){ if(this.isv(',')){ star = true; this.eat(','); continue; } const n = this.name(); if(end === ')' && this.eat(':')) this.test(); ps.push({n, kind: '*'}); }
      else { const n = this.name(); if(end === ')' && this.eat(':')) this.test(); const d = this.eat('=') ? this.test() : null; ps.push({n, def: d, kind: null}); }
      if(!this.eat(',')) break;
    }
    return ps;
  }
  funcDef(decs){
    const line = this.cur.line; this.p++; const name = this.name(); this.exp('('); const ps = this.params(')'); this.exp(')');
    if(this.eat('->')) this.test();
    return N_('def', line, {name, params: ps, body: this.suite(), decs});
  }
  classDef(decs){
    const line = this.cur.line; this.p++; const name = this.name(); const bases = [];
    if(this.eat('(')){ while(!this.isv(')')){ if(this.cur.t === 'id' && this.isv('=', 1)) this.err('class keyword arguments (metaclass) are not supported'); bases.push(this.test()); if(!this.eat(',')) break; } this.exp(')'); }
    return N_('class', line, {name, bases, body: this.suite(), decs});
  }
  simple(){
    const k = this.cur, line = k.line;
    if(k.t === 'id'){
      switch(k.v){
        case 'pass': this.p++; return N_('pass', line);
        case 'break': this.p++; return N_('break', line);
        case 'continue': this.p++; return N_('continue', line);
        case 'return': { this.p++; const e = this.isv(';') || this.cur.t === 'nl' || this.cur.t === 'eof' ? null : this.testlist(); return N_('return', line, {e}); }
        case 'raise': { this.p++; let e = null, from = null; if(!this.isv(';') && this.cur.t !== 'nl'){ e = this.test(); if(this.eat('from')) from = this.test(); } return N_('raise', line, {e}); }
        case 'global': case 'nonlocal': { this.p++; const names = [this.name()]; while(this.eat(',')) names.push(this.name()); return N_(k.v, line, {names}); }
        case 'del': { this.p++; const ts = [this.postfixExpr()]; while(this.eat(',')) ts.push(this.postfixExpr()); return N_('del', line, {ts}); }
        case 'assert': { this.p++; const c = this.test(); const m = this.eat(',') ? this.test() : null; return N_('assert', line, {c, m}); }
        case 'import': { this.p++; const names = []; do { let n = this.name(); while(this.eat('.')) this.err('importing submodules is not supported'); const as = this.eat('as') ? this.name() : n; names.push({n, as}); } while(this.eat(',')); return N_('import', line, {names}); }
        case 'from': { this.p++; const mod = this.name(); while(this.isv('.')) this.err('importing submodules is not supported'); this.exp('import'); if(this.isv('*')) this.err("'import *' is not supported"); const par = this.eat('('); const names = []; do { if(par && this.isv(')')) break; const n = this.name(); names.push({n, as: this.eat('as') ? this.name() : n}); } while(this.eat(',')); if(par) this.exp(')'); return N_('from', line, {mod, names}); }
      }
    }
    // expression / assignment
    const first = this.isv('yield') ? this.yieldExpr() : this.testlistStar();
    if(this.isv(':') && !this.isv('=', 1)){ // annotation
      this.p++; this.test(); if(this.eat('=')){ const v = this.isv('yield') ? this.yieldExpr() : this.testlistStar(); return N_('assign', line, {targets: [first], v}); } return N_('pass', line);
    }
    if(this.cur.t === 'op' && /^(\*\*|\/\/|>>|<<|[-+*\/%&|^@])=$/.test(this.cur.v)){
      const op = this.cur.v.slice(0, -1); this.p++; const v = this.isv('yield') ? this.yieldExpr() : this.testlistStar();
      return N_('aug', line, {op, target: first, v});
    }
    if(this.isv('=')){
      const targets = [first]; let v;
      while(this.eat('=')){ v = this.isv('yield') ? this.yieldExpr() : this.testlistStar(); if(this.isv('=')) targets.push(v); }
      return N_('assign', line, {targets, v});
    }
    return N_('expr', line, {e: first});
  }
  yieldExpr(){
    const line = this.cur.line; this.p++;
    if(this.eat('from')) return N_('yield', line, {e: this.test(), from: true});
    const e = this.isv(')') || this.isv(';') || this.cur.t === 'nl' || this.isv('=') ? null : this.testlist();
    return N_('yield', line, {e});
  }
  targets(){ // for-loop / comprehension targets: parsed below the 'in' operator
    const line = this.cur.line; const items = [this.targetItem()]; let tup = false;
    while(this.eat(',')){ tup = true; if(this.isv('in')) break; items.push(this.targetItem()); }
    return tup ? N_('tuple', line, {items}) : items[0];
  }
  targetItem(){ if(this.isv('*')){ const line = this.cur.line; this.p++; return N_('star', line, {e: this.bitor()}); } return this.bitor(); }
  testlistStar(){
    const line = this.cur.line; const first = this.starOrTest();
    if(!this.isv(',')) return first;
    const items = [first]; while(this.eat(',')){ if(this.endOfList()) break; items.push(this.starOrTest()); }
    return N_('tuple', line, {items});
  }
  endOfList(){ const k = this.cur; return k.t === 'nl' || k.t === 'eof' || (k.t === 'op' && [')', ']', '}', '=', ':', ';'].includes(k.v)) || (k.t === 'id' && k.v === 'in'); }
  testlist(){ return this.testlistStar(); }
  starOrTest(){ if(this.isv('*')){ const line = this.cur.line; this.p++; return N_('star', line, {e: this.bitor()}); } return this.test(); }
  test(){
    if(this.isv('lambda')){
      const line = this.cur.line; this.p++; const ps = this.params(':'); this.exp(':'); return N_('lambda', line, {params: ps, body: this.test()});
    }
    const c = this.orTest();
    if(this.isv('if')){ const line = this.cur.line; this.p++; const t = this.orTest(); this.exp('else'); return N_('ifx', line, {c: t, a: c, b: this.test()}); }
    if(this.isv(':=') && c.k === 'name'){ const line = this.cur.line; this.p++; return N_('walrus', line, {n: c.n, v: this.test()}); }
    return c;
  }
  orTest(){ let l = this.andTest(); while(this.isv('or')){ const line = this.cur.line; this.p++; l = N_('bool', line, {op: 'or', l, r: this.andTest()}); } return l; }
  andTest(){ let l = this.notTest(); while(this.isv('and')){ const line = this.cur.line; this.p++; l = N_('bool', line, {op: 'and', l, r: this.notTest()}); } return l; }
  notTest(){ if(this.isv('not')){ const line = this.cur.line; this.p++; return N_('not', line, {x: this.notTest()}); } return this.comparison(); }
  comparison(){
    const l = this.bitor(); const ops = [], rs = [];
    for(;;){
      const k = this.cur; let op = null;
      if(k.t === 'op' && ['<', '>', '==', '>=', '<=', '!='].includes(k.v)){ op = k.v; this.p++; }
      else if(this.isv('in')){ op = 'in'; this.p++; }
      else if(this.isv('not') && this.isv('in', 1)){ op = 'not in'; this.p += 2; }
      else if(this.isv('is')){ this.p++; op = this.eat('not') ? 'is not' : 'is'; }
      else break;
      ops.push(op); rs.push(this.bitor());
    }
    return ops.length ? N_('cmp', l.line, {l, ops, rs}) : l;
  }
  bin(next, ops){ return function(){ let l = next.call(this); for(;;){ const k = this.cur; if(k.t !== 'op' || !ops.includes(k.v)) return l; this.p++; l = N_('bin', k.line, {op: k.v, l, r: next.call(this)}); } }; }
  bitor(){ return this._bo(); } 
  factor(){ const k = this.cur; if(k.t === 'op' && (k.v === '-' || k.v === '+' || k.v === '~')){ this.p++; return N_('un', k.line, {op: k.v, x: this.factor()}); } return this.power(); }
  power(){ const b = this.postfixExpr(); if(this.isv('**')){ const line = this.cur.line; this.p++; return N_('bin', line, {op: '**', l: b, r: this.factor()}); } return b; }
  postfixExpr(){
    let e = this.atom();
    for(;;){
      const k = this.cur, line = k.line;
      if(k.t !== 'op') return e;
      if(k.v === '.'){ this.p++; const n = this.cur.t === 'id' ? this.cur.v : this.err('invalid syntax'); this.p++; e = N_('attr', line, {o: e, n}); }
      else if(k.v === '(') e = N_('call', line, {f: e, args: this.callArgs()});
      else if(k.v === '['){ this.p++; const idx = this.subscript(); this.exp(']'); e = N_('sub', line, {o: e, i: idx}); }
      else return e;
    }
  }
  subscript(){
    const line = this.cur.line; const items = [this.sliceItem()]; let tup = false;
    while(this.eat(',')){ tup = true; if(this.isv(']')) break; items.push(this.sliceItem()); }
    return tup ? N_('tuple', line, {items}) : items[0];
  }
  sliceItem(){
    const line = this.cur.line; let a = null, b = null, c = null;
    if(!this.isv(':')) a = this.test(); if(!this.isv(':')) return a;
    this.p++; if(!this.isv(':') && !this.isv(']') && !this.isv(',')) b = this.test();
    if(this.eat(':')){ if(!this.isv(']') && !this.isv(',')) c = this.test(); }
    return N_('slice', line, {a, b, c});
  }
  callArgs(){
    this.exp('('); const args = [];
    while(!this.isv(')')){
      const line = this.cur.line;
      if(this.eat('**')) args.push({kind: '**', e: this.test()});
      else if(this.eat('*')) args.push({kind: '*', e: this.test()});
      else if(this.cur.t === 'id' && !PY_KW.has(this.cur.v) && this.isv('=', 1)){ const n = this.name(); this.p++; args.push({kind: 'kw', n, e: this.test()}); }
      else { const e = this.test(); if(this.isv('for')){ args.push({kind: null, e: this.compTail(N_('gen', line, {}), e)}); } else args.push({kind: null, e}); }
      if(!this.eat(',')) break;
    }
    this.exp(')'); return args;
  }
  compTail(node, elt, key){ // after the element: for ... in ... [if ...]
    const gens = [];
    while(this.isv('for')){
      this.p++; const target = this.targets(); this.exp('in'); const it = this.orTest(); const ifs = [];
      while(this.isv('if')){ this.p++; ifs.push(this.orTestNoCond()); }
      gens.push({target, it, ifs});
    }
    return Object.assign(node, {elt, key, gens});
  }
  orTestNoCond(){ const c = this.orTest(); if(this.isv(':=') && c.k === 'name'){ const line = this.cur.line; this.p++; return N_('walrus', line, {n: c.n, v: this.orTest()}); } return c; }
  atom(){
    const k = this.cur, line = k.line;
    switch(k.t){
      case 'num': this.p++; return N_('num', line, {v: k.v, flt: k.flt});
      case 'str': case 'fstr': {
        const parts = []; let ln = line;
        while(this.cur.t === 'str' || this.cur.t === 'fstr'){ const t = this.cur; this.p++; if(t.t === 'str') parts.push(t.v); else for(const p of t.parts) parts.push(typeof p === 'string' ? p : Object.assign({}, p, {e: this.sub(p.src, p.line), spec: p.spec && this.specParts(p.spec)})); }
        if(parts.every(p => typeof p === 'string')) return N_('str', line, {v: parts.join('')});
        return N_('fstr', line, {parts});
      }
      case 'id': {
        if(!PY_KW.has(k.v)){ this.p++; return N_('name', line, {n: k.v}); }
        if(k.v === 'None'){ this.p++; return N_('none', line); }
        if(k.v === 'True' || k.v === 'False'){ this.p++; return N_('bool0', line, {v: k.v === 'True'}); }
        if(k.v === 'lambda') return this.test();
        if(k.v === 'yield') return this.yieldExpr();
        if(k.v === 'await') this.err('async code is not supported');
        this.err('invalid syntax'); break;
      }
      case 'op':
        if(k.v === '('){
          this.p++; if(this.eat(')')) return N_('tuple', line, {items: []});
          if(this.isv('yield')){ const y = this.yieldExpr(); this.exp(')'); return y; }
          const first = this.starOrTest();
          if(this.isv('for')){ const g = this.compTail(N_('gen', line, {}), first); this.exp(')'); return g; }
          if(this.isv(',')){ const items = [first]; while(this.eat(',')){ if(this.isv(')')) break; items.push(this.starOrTest()); } this.exp(')'); return N_('tuple', line, {items}); }
          this.exp(')'); return first.k === 'name' || first.k === 'walrus' ? N_('paren', line, {x: first}) : first.k === 'tuple' ? first : N_('paren', line, {x: first});
        }
        if(k.v === '['){
          this.p++; if(this.eat(']')) return N_('list', line, {items: []});
          const first = this.starOrTest();
          if(this.isv('for')){ const g = this.compTail(N_('listcomp', line, {}), first); this.exp(']'); return g; }
          const items = [first]; while(this.eat(',')){ if(this.isv(']')) break; items.push(this.starOrTest()); } this.exp(']'); return N_('list', line, {items});
        }
        if(k.v === '{'){
          this.p++; if(this.eat('}')) return N_('dict', line, {pairs: []});
          if(this.isv('**')){ this.p++; const first = this.bitor(); return this.dictRest(line, [{star: first}]); }
          const first = this.starOrTest();
          if(this.eat(':')){
            const v = this.test();
            if(this.isv('for')){ const g = this.compTail(N_('dictcomp', line, {}), v, first); this.exp('}'); return g; }
            return this.dictRest(line, [{k: first, v}]);
          }
          if(this.isv('for')){ const g = this.compTail(N_('setcomp', line, {}), first); this.exp('}'); return g; }
          const items = [first]; while(this.eat(',')){ if(this.isv('}')) break; items.push(this.starOrTest()); } this.exp('}'); return N_('set', line, {items});
        }
        if(k.v === '...'){ this.p++; return N_('none', line); }
        break;
    }
    this.err(k.t === 'nl' || k.t === 'eof' ? 'unexpected end of line' : 'invalid syntax');
  }
  dictRest(line, pairs){
    while(this.eat(',')){ if(this.isv('}')) break; if(this.eat('**')) pairs.push({star: this.bitor()}); else { const kk = this.test(); this.exp(':'); pairs.push({k: kk, v: this.test()}); } }
    this.exp('}'); return N_('dict', line, {pairs});
  }
  specParts(spec){ return spec.map(p => typeof p === 'string' ? p : Object.assign({}, p, {e: this.sub(p.src, p.line), spec: p.spec && this.specParts(p.spec)})); }
  sub(src, line){ const toks = lexPy('(' + src + ')'); toks.forEach(t => t.line = line); const P = new PyParser(toks); const e = P.testlistStar(); return e; }
}
(function(){ // left-assoc binary levels, built from the lowest-precedence level up
  const P = PyParser.prototype;
  P.primaryLevel = P.factor;
  const levels = [['*', '/', '//', '%', '@'], ['+', '-'], ['<<', '>>'], ['&'], ['^'], ['|']];
  let next = P.factor;
  for(const ops of levels){ next = P.bin(next, ops); }
  P._bo = next;
})();

// ----- scope analysis -----
function walkNodes(n, f){ // visits expression nodes, not entering nested scopes
  if(!n || typeof n !== 'object') return;
  if(Array.isArray(n)){ n.forEach(x => walkNodes(x, f)); return; }
  if(n.k === 'lambda' || n.k === 'def' || n.k === 'class') return;
  if(n.k) f(n);
  for(const key in n){ if(key === 'k' || key === 'line') continue; const v = n[key]; if(v && typeof v === 'object') walkNodes(v, f); }
}
function targetNames(t, out){
  if(!t) return;
  if(t.k === 'name') out.add(t.n); else if(t.k === 'tuple' || t.k === 'list') t.items.forEach(x => targetNames(x, out)); else if(t.k === 'star') targetNames(t.e, out);
}
function collectScope(stmts){
  const vars = new Set(), globals = new Set(), nonlocals = new Set(); let hasYield = false;
  const expr = n => walkNodes(n, x => { if(x.k === 'walrus') vars.add(x.n); if(x.k === 'yield') hasYield = true; });
  const visit = list => { for(const s of list){
    switch(s.k){
      case 'assign': s.targets.forEach(t => targetNames(t, vars)); expr(s.v); expr(s.targets); break;
      case 'aug': targetNames(s.target, vars); expr(s.v); break;
      case 'for': targetNames(s.target, vars); expr(s.it); visit(s.body); if(s.orelse) visit(s.orelse); break;
      case 'while': expr(s.c); visit(s.body); if(s.orelse) visit(s.orelse); break;
      case 'if': expr(s.c); visit(s.body); if(s.orelse) visit(s.orelse); break;
      case 'try': visit(s.body); s.handlers.forEach(h => { if(h.name) vars.add(h.name); expr(h.type); visit(h.body); }); if(s.orelse) visit(s.orelse); if(s.fin) visit(s.fin); break;
      case 'def': case 'class': vars.add(s.name); s.decs.forEach(expr); if(s.k === 'def') s.params.forEach(p => expr(p.def)); break;
      case 'import': s.names.forEach(x => vars.add(x.as)); break;
      case 'from': s.names.forEach(x => vars.add(x.as)); break;
      case 'global': s.names.forEach(n => globals.add(n)); break;
      case 'nonlocal': s.names.forEach(n => nonlocals.add(n)); break;
      case 'expr': case 'return': case 'raise': case 'del': case 'assert': expr(s); break;
    }
  } };
  visit(stmts);
  for(const g of globals) vars.delete(g); for(const g of nonlocals) vars.delete(g);
  return {vars, globals, nonlocals, hasYield};
}
const BOOL_K = new Set(['cmp', 'not', 'bool0']);
const BUILTIN_METHODS = new Set('upper lower casefold strip lstrip rstrip split rsplit splitlines join replace find rfind index rindex startswith endswith count isdigit isnumeric isdecimal isalpha isalnum isspace isupper islower istitle title capitalize swapcase center ljust rjust zfill format partition rpartition removeprefix removesuffix encode append extend insert pop remove reverse copy clear sort appendleft popleft extendleft rotate get keys values items setdefault update popitem most_common elements total add discard union intersection difference symmetric_difference issubset issuperset isdisjoint intersection_update difference_update bit_length is_integer conjugate'.split(' '));
const SPECIAL_ATTR = new Set(['__class__', '__name__']);

class PyGen {
  constructor(){ this.scopes = []; this.uid = 0; this.userMethods = new Set(); this.loops = []; this.excVars = []; this.cls = null; }
  err(m, n){ throw new CError(m, n && n.line || this.line || 0); }
  scope(){ return this.scopes[this.scopes.length - 1]; }
  fnScope(){ for(let i = this.scopes.length - 1; i >= 0; i--) if(this.scopes[i].kind !== 'class') return this.scopes[i]; }
  tmp(){ const n = '$t' + (++this.uid); this.fnScope().tmps.push(n); return n; }
  id(p){ return p + (++this.uid); }
  lookup(name, n){
    for(let i = this.scopes.length - 1; i >= 0; i--){
      const s = this.scopes[i]; if(s.kind === 'class' && i !== this.scopes.length - 1) continue;
      if(s.vars.has(name)) return s.prefix + name;
    }
    if(Object.hasOwn(this.builtins, name)) return '$b.' + name;
    return null;
  }
  nameCode(name, n){ const r = this.lookup(name, n); return r === null ? `$undef(${JSON.stringify(name)})` : r; }
  // ---- program ----
  program(stmts){
    const mod = {kind: 'module', prefix: 'v_', vars: collectScope(stmts).vars, tmps: [], gen: false};
    this.scopes.push(mod);
    const decls = new Set(); const scan = l => l.forEach(s => { if(s.k === 'class'){ s.body.forEach(m => { if(m.k === 'def') this.userMethods.add(m.name); }); scan(s.body); } if(s.body && Array.isArray(s.body)) scan(s.body); if(s.k === 'global') s.names.forEach(x => mod.vars.add(x)); });
    scan(stmts);
    const body = this.block(stmts);
    const names = [...mod.vars].map(v => 'v_' + v).concat(mod.tmps);
    return (names.length ? `let ${names.join(', ')};\n` : '') + body;
  }
  block(stmts){ return stmts.map(s => this.stmt(s)).join(''); }
  body(stmts){ return '{\n' + this.block(stmts) + '}\n'; }
  // ---- expressions ----
  cond(n){
    if(n.k === 'bool') return `(${this.cond(n.l)} ${n.op === 'and' ? '&&' : '||'} ${this.cond(n.r)})`;
    if(n.k === 'not') return `!${this.cond(n.x)}`;
    if(n.k === 'paren') return this.cond(n.x);
    if(n.k === 'bool0') return String(n.v);
    const c = this.ex(n); return BOOL_K.has(n.k) ? c : `$tr(${c})`;
  }
  seq(items){ // list of expression nodes -> JS array source with star unpacking
    return '[' + items.map(i => i.k === 'star' ? `...$iter(${this.ex(i.e)})` : this.ex(i)).join(', ') + ']';
  }
  ex(n){
    this.line = n.line || this.line;
    switch(n.k){
      case 'num': { if(n.flt) return String(parseFloat(n.v)); return n.v + 'n'; }
      case 'str': return JSON.stringify(n.v);
      case 'none': return 'null';
      case 'bool0': return String(n.v);
      case 'name': return this.nameCode(n.n, n);
      case 'paren': return `(${this.ex(n.x)})`;
      case 'walrus': { const t = this.lookup(n.n); return `(${t} = ${this.ex(n.v)})`; }
      case 'fstr': return '(' + n.parts.map(p => this.fpart(p)).join(' + ') + ')';
      case 'tuple': return `$tup(${this.seq(n.items)})`;
      case 'list': return this.seq(n.items);
      case 'set': return `$mkset(${this.seq(n.items)})`;
      case 'dict': {
        if(n.pairs.every(p => !p.star)) return `$mkdict([${n.pairs.map(p => `[${this.ex(p.k)}, ${this.ex(p.v)}]`).join(', ')}])`;
        return `$mkdict([${n.pairs.map(p => p.star ? `...$b.dict(${this.ex(p.star)}).items()` : `[${this.ex(p.k)}, ${this.ex(p.v)}]`).join(', ')}].map(e => [e[0], e[1]]))`;
      }
      case 'un': { if(n.op === '-' && n.x.k === 'num') return `(-${this.ex(n.x)})`; return `${n.op === '-' ? '$neg' : n.op === '+' ? '$pos' : '$inv'}(${this.ex(n.x)})`; }
      case 'not': return `!${this.cond(n.x)}`;
      case 'bin': { const f = {'+': '$add', '-': '$sub', '*': '$mul', '/': '$div', '//': '$fdiv', '%': '$mod', '**': '$pow', '&': '$band', '|': '$bor', '^': '$bxor', '<<': '$shl', '>>': '$shr'}[n.op]; if(!f) this.err(`operator '${n.op}' is not supported`, n); return `${f}(${this.ex(n.l)}, ${this.ex(n.r)})`; }
      case 'bool': { const t = this.tmp(); const l = this.ex(n.l), r = this.ex(n.r); return n.op === 'and' ? `(${t} = ${l}, $tr(${t}) ? ${r} : ${t})` : `(${t} = ${l}, $tr(${t}) ? ${t} : ${r})`; }
      case 'ifx': return `(${this.cond(n.c)} ? ${this.ex(n.a)} : ${this.ex(n.b)})`;
      case 'cmp': return this.cmp(n);
      case 'attr': return this.attr(n);
      case 'sub': return `$gi(${this.ex(n.o)}, ${this.ex(n.i)})`;
      case 'slice': return `$slice(${n.a ? this.ex(n.a) : 'null'}, ${n.b ? this.ex(n.b) : 'null'}, ${n.c ? this.ex(n.c) : 'null'})`;
      case 'call': return this.call(n);
      case 'lambda': return this.lambda(n);
      case 'listcomp': case 'gen': return this.comp(n, 'list');
      case 'setcomp': return this.comp(n, 'set');
      case 'dictcomp': return this.comp(n, 'dict');
      case 'yield': { if(!this.fnScope().gen) this.err("'yield' outside function", n); return n.from ? `(yield* $iter(${this.ex(n.e)}))` : `(yield ${n.e ? this.ex(n.e) : 'null'})`; }
      case 'star': this.err("can't use starred expression here", n); break;
    }
    this.err(`unsupported expression '${n.k}'`, n);
  }
  fpart(p){
    if(typeof p === 'string') return JSON.stringify(p);
    let v = this.ex(p.e);
    if(p.conv === 'r' || p.conv === 'a') v = `$repr(${v})`; else if(p.conv === 's') v = `$str(${v})`;
    const spec = p.spec ? (p.spec.length === 1 && typeof p.spec[0] === 'string' ? JSON.stringify(p.spec[0]) : '(' + p.spec.map(x => this.fpart(x)).join(' + ') + ')') : null;
    const body = p.conv && !spec ? v : `$fmtv(${v}, ${spec || '""'})`;
    return p.dbg ? `(${JSON.stringify(p.dbg)} + ${body})` : (p.conv && !spec ? `$str(${body})` : body);
  }
  cmp(n){
    const parts = []; let left = this.ex(n.l); let pre = null;
    n.ops.forEach((op, i) => {
      let right = this.ex(n.rs[i]);
      if(i < n.ops.length - 1){ const t = this.tmp(); const rr = right; right = t; parts.push(this.cmp1(op, left, `(${t} = ${rr})`, n.rs[i])); left = t; }
      else parts.push(this.cmp1(op, left, right, n.rs[i]));
    });
    return parts.length === 1 ? parts[0] : '(' + parts.join(' && ') + ')';
  }
  cmp1(op, l, r, rn){
    switch(op){
      case '==': return `$eq(${l}, ${r})`; case '!=': return `!$eq(${l}, ${r})`;
      case '<': return `$lt(${l}, ${r})`; case '>': return `$gt(${l}, ${r})`; case '<=': return `$le(${l}, ${r})`; case '>=': return `$ge(${l}, ${r})`;
      case 'in': return `$isin(${l}, ${r})`; case 'not in': return `!$isin(${l}, ${r})`;
      case 'is': case 'is not': { const neg = op === 'is not'; if(rn.k === 'none') return `(${l} ${neg ? '!=' : '=='} null)`; return `(${l} ${neg ? '!==' : '==='} ${r})`; }
    }
  }
  attr(n){
    const o = this.ex(n.o);
    if(SPECIAL_ATTR.has(n.n) || this.userMethods.has(n.n) || BUILTIN_METHODS.has(n.n) || n.n === 'real') return `$ga(${o}, ${JSON.stringify(n.n)})`;
    return `${o}.${n.n}`;
  }
  args(args, forBuiltinKw){
    const out = []; let kw = null, kwStar = [];
    for(const a of args){
      if(a.kind === '*') out.push(`...$iter(${this.ex(a.e)})`);
      else if(a.kind === 'kw'){ (kw = kw || []).push(`${JSON.stringify(a.n)}: ${this.ex(a.e)}`); }
      else if(a.kind === '**') kwStar.push(this.ex(a.e));
      else out.push(this.ex(a.e));
    }
    if(kwStar.length){ out.push(`new $Kw(Object.assign({${(kw || []).join(', ')}}, ${kwStar.map(k => `$kwfrom(${k}).o`).join(', ')}))`); }
    else if(kw) out.push(`new $Kw({${kw.join(', ')}})`);
    return out.join(', ');
  }
  call(n){
    const f = n.f;
    if(f.k === 'name' && f.n === 'super' && !this.lookup('super') ){ this.err('super() is only supported as super().method(...)', n); }
    if(f.k === 'attr' && f.o.k === 'call' && f.o.f.k === 'name' && f.o.f.n === 'super' && !this.lookup('super')){
      if(!this.cls) this.err('super() used outside a class', n);
      return `super.${f.n}(${this.args(n.args)})`;
    }
    if(f.k === 'attr'){
      const o = this.ex(f.o);
      if(BUILTIN_METHODS.has(f.n) || this.userMethods.has(f.n) && false) return `$mc(${o}, ${JSON.stringify(f.n)}${n.args.length ? ', ' + this.args(n.args) : ''})`;
      return `${o}.${f.n}(${this.args(n.args)})`;
    }
    if(f.k === 'name' && f.n === 'isinstance' && this.lookup('isinstance') === '$b.isinstance' && n.args.length === 2 && n.args.every(a => !a.kind)) return `$b.isinstance(${this.ex(n.args[0].e)}, ${this.ex(n.args[1].e)})`;
    return `${f.k === 'name' || f.k === 'attr' || f.k === 'sub' || f.k === 'call' ? this.ex(f) : '(' + this.ex(f) + ')'}(${this.args(n.args)})`;
  }
  lambda(n){
    const sc = {kind: 'func', prefix: 'v_', vars: new Set(n.params.map(p => p.n)), tmps: [], gen: false};
    this.scopes.push(sc);
    const star = n.params.find(p => p.kind === '*'), kws = n.params.find(p => p.kind === '**');
    const fixed = n.params.filter(p => !p.kind).map(p => p.def ? `v_${p.n} = ${this.ex(p.def)}` : `v_${p.n}`);
    const body = this.ex(n.body); this.scopes.pop();
    const temps = sc.tmps.length ? `let ${sc.tmps.join(', ')}; ` : '';
    if(!star && !kws) return `((${fixed.join(', ')}) => { ${temps}return ${body}; })`;
    const ps = fixed.concat('...$r').join(', ');
    return `((${ps}) => { ${temps}const $s = $rest($r); ${star ? `const v_${star.n} = $s[0]; ` : ''}${kws ? `const v_${kws.n} = $s[1]; ` : ''}return ${body}; })`;
  }
  paramList(params){
    return params.map(p => p.kind === '*' ? `...v_${p.n}` : p.kind === '**' ? '...$kwr' : p.def ? `v_${p.n} = ${this.ex(p.def)}` : `v_${p.n}`).join(', ');
  }
  comp(n, kind){
    const vars = new Set(); n.gens.forEach(g => targetNames(g.target, vars));
    const sc = {kind: 'func', prefix: 'v_', vars, tmps: [], gen: false}; this.scopes.push(sc);
    const r = this.id('$r'); let inner;
    const elt = kind === 'dict' ? `${r}.set(${this.ex(n.key)}, ${this.ex(n.elt)});` : kind === 'set' ? `${r}.add(${this.ex(n.elt)});` : `${r}.push(${this.ex(n.elt)});`;
    inner = elt;
    for(let i = n.gens.length - 1; i >= 0; i--){
      const g = n.gens[i]; const conds = g.ifs.map(c => this.cond(c)).join(' && ');
      const body = conds ? `if(${conds}){ ${inner} }` : inner;
      const it = this.id('$i');
      inner = `for(const ${it} of $iter(${this.ex(g.it)})){ ${this.assignTo(g.target, it)} ${body} }`;
    }
    this.scopes.pop();
    const init = kind === 'dict' ? 'new $PyDict()' : kind === 'set' ? 'new $PySet()' : '[]';
    return `(() => { let ${[...vars].map(v => 'v_' + v).concat(sc.tmps).join(', ') || '$_'}; const ${r} = ${init}; ${inner} return ${r}; })()`;
  }
  // ---- assignment ----
  assignTo(t, val){
    switch(t.k){
      case 'name': return `${this.nameCode(t.n, t)} = ${val};\n`;
      case 'attr': return `${this.ex(t.o)}.${t.n} = ${val};\n`;
      case 'sub': return `$si(${this.ex(t.o)}, ${this.ex(t.i)}, ${val});\n`;
      case 'paren': return this.assignTo(t.x, val);
      case 'tuple': case 'list': {
        const u = this.id('$u'); const star = t.items.findIndex(x => x.k === 'star');
        let out = `{ const ${u} = $unpack(${val}, ${t.items.length}, ${star}); `;
        t.items.forEach((x, i) => { out += this.assignTo(x.k === 'star' ? x.e : x, `${u}[${i}]`); });
        return out + '}\n';
      }
    }
    this.err("cannot assign to expression", t);
  }
  // ---- statements ----
  stmt(s){
    this.line = s.line;
    switch(s.k){
      case 'pass': return '';
      case 'expr': { if(s.e.k === 'str') return ''; return this.ex(s.e) + ';\n'; }
      case 'assign': {
        if(s.targets.length === 1 && s.targets[0].k !== 'tuple' && s.targets[0].k !== 'list') return this.assignTo(s.targets[0], this.ex(s.v));
        const t = this.id('$a'); let out = `{ const ${t} = ${this.ex(s.v)};\n`;
        for(const tg of s.targets) out += this.assignTo(tg, t);
        return out + '}\n';
      }
      case 'aug': return this.aug(s);
      case 'return': return `return ${s.e ? this.ex(s.e) : 'null'};\n`;
      case 'if': return `if (${this.cond(s.c)}) ${this.body(s.body)}${s.orelse ? 'else ' + (s.orelse.length === 1 && s.orelse[0].k === 'if' ? this.stmt(s.orelse[0]) : this.body(s.orelse)) : ''}`;
      case 'while': return this.loop(s, () => `while (${this.cond(s.c)})`);
      case 'for': return this.loop(s, () => { const it = this.id('$i'); const head = `for (const ${it} of $iter(${this.ex(s.it)}))`; return {head, pre: it}; });
      case 'break': { const l = this.loops[this.loops.length - 1]; if(!l) this.err("'break' outside loop", s); return (l.brk ? `${l.brk} = true; ` : '') + 'break;\n'; }
      case 'continue': if(!this.loops.length) this.err("'continue' not properly in loop", s); return 'continue;\n';
      case 'raise': return s.e ? `throw $mkraise(${this.ex(s.e)});\n` : (this.excVars.length ? `throw ${this.excVars[this.excVars.length - 1]};\n` : 'throw $reraise();\n');
      case 'assert': return `if (!${this.cond(s.c)}) throw $raise("AssertionError"${s.m ? ', ' + this.ex(s.m) : ''});\n`;
      case 'try': return this.tryStmt(s);
      case 'def': return this.defStmt(s);
      case 'class': return this.classStmt(s);
      case 'global': { s.names.forEach(n => this.scopes[0].vars.add(n)); return ''; }
      case 'nonlocal': return '';
      case 'del': return s.ts.map(t => t.k === 'sub' ? `$di(${this.ex(t.o)}, ${this.ex(t.i)});\n` : t.k === 'name' ? `${this.nameCode(t.n)} = undefined;\n` : t.k === 'attr' ? `delete ${this.ex(t.o)}.${t.n};\n` : this.err('cannot delete expression', s)).join('');
      case 'import': return s.names.map(x => { if(!MODULE_NAMES.has(x.n)) this.err(`ModuleNotFoundError: No module named '${x.n}'`, s); return `${this.nameCode(x.as)} = $imp(${JSON.stringify(x.n)});\n`; }).join('');
      case 'from': { if(!MODULE_NAMES.has(s.mod)) this.err(`ModuleNotFoundError: No module named '${s.mod}'`, s); return s.names.map(x => `${this.nameCode(x.as)} = $impf(${JSON.stringify(s.mod)}, ${JSON.stringify(x.n)});\n`).join(''); }
    }
    this.err(`unsupported statement '${s.k}'`, s);
  }
  aug(s){
    const op = {'+': '$add', '-': '$sub', '*': '$mul', '/': '$div', '//': '$fdiv', '%': '$mod', '**': '$pow', '&': '$band', '|': '$bor', '^': '$bxor', '<<': '$shl', '>>': '$shr'}[s.op];
    if(!op) this.err(`operator '${s.op}=' is not supported`, s);
    const f = s.op === '+' ? '$iadd' : op; const t = s.target;
    if(t.k === 'name'){ const nm = this.nameCode(t.n); return `${nm} = ${f}(${nm}, ${this.ex(s.v)});\n`; }
    if(t.k === 'attr'){ const o = this.id('$o'); return `{ const ${o} = ${this.ex(t.o)}; ${o}.${t.n} = ${f}(${o}.${t.n}, ${this.ex(s.v)}); }\n`; }
    if(t.k === 'sub'){ const o = this.id('$o'), i = this.id('$k'); return `{ const ${o} = ${this.ex(t.o)}, ${i} = ${this.ex(t.i)}; $si(${o}, ${i}, ${f}($gi(${o}, ${i}), ${this.ex(s.v)})); }\n`; }
    this.err('illegal expression for augmented assignment', s);
  }
  loop(s, mk){
    const brk = s.orelse ? this.id('$brk') : null; this.loops.push({brk});
    const h = mk(); let out;
    if(typeof h === 'string') out = `${h} ${this.body(s.body)}`;
    else out = `${h.head} { ${this.assignTo(s.target, h.pre)} ${this.block(s.body)} }\n`;
    this.loops.pop();
    return brk ? `{ let ${brk} = false;\n${out}if (!${brk}) ${this.body(s.orelse)}}\n` : out;
  }
  tryStmt(s){
    const ev = this.id('$e'), ne = this.id('$ne'); let out = '';
    const hasElse = !!s.orelse;
    let inner = `try ${this.body(s.body)}`;
    if(s.handlers.length){
      this.excVars.push(ev);
      let chain = ''; let hasBare = false;
      s.handlers.forEach((h, i) => {
        const test = h.type ? `$isexc(${ev}, ${this.ex(h.type)})` : 'true'; if(!h.type) hasBare = true;
        chain += `${i ? ' else ' : ''}if (${test}) { ${h.name ? this.nameCode(h.name) + ` = ${ev}; ` : ''}${this.block(h.body)} }`;
      });
      this.excVars.pop();
      inner += ` catch (${ev}) { ${hasElse ? ne + ' = false; ' : ''}${ev} = $exc(${ev}); ${chain}${hasBare ? '' : ` else throw ${ev};`} }\n`;
    } else inner += ` finally ${this.body(s.fin)}`;
    if(s.handlers.length){
      let after = hasElse ? `if (${ne}) ${this.body(s.orelse)}` : '';
      if(s.fin) out = `try { ${inner} ${after} } finally ${this.body(s.fin)}`;
      else out = inner + after;
      return `{ ${hasElse ? `let ${ne} = true;` : ''}\n${out}}\n`;
    }
    return inner;
  }
  // ---- functions ----
  fnCommon(s, o){ // returns {params, prologue, body, gen}
    const info = collectScope(s.body);
    const pnames = new Set(s.params.map(p => p.n));
    const vars = new Set([...info.vars, ...pnames]);
    const sc = {kind: 'func', prefix: 'v_', vars, tmps: [], gen: info.hasYield};
    this.scopes.push(sc); const savedLoops = this.loops, savedExc = this.excVars; this.loops = []; this.excVars = [];
    let params = o.skipFirst ? s.params.slice(1) : s.params;
    const star = params.find(p => p.kind === '*'), kwstar = params.find(p => p.kind === '**');
    const fixed = params.filter(p => !p.kind);
    const plist = fixed.map(p => p.def ? `v_${p.n} = ${this.ex(p.def)}` : `v_${p.n}`).concat(star ? [`...v_${star.n}`] : kwstar ? ['...$kwr'] : []);
    if(star && kwstar) { /* both: rest holds positional + trailing Kw */ }
    let pro = '';
    if(star || kwstar){
      const rn = star ? `v_${star.n}` : '$kwr';
      pro += `let ${kwstar ? 'v_' + kwstar.n : '$kw0'}; { const $s = $rest(${rn}); ${star ? `${rn} = $s[0];` : ''} ${kwstar ? `v_${kwstar.n} = $s[1];` : ''} }\n`;
      if(!star) pro = pro.replace(/\$kwr/g, '$kwr');
    }
    const names = JSON.stringify(fixed.map(p => p.n));
    const body = this.block(s.body);
    const declared = [...vars].filter(v => !pnames.has(v)).map(v => 'v_' + v).concat(sc.tmps);
    this.scopes.pop(); this.loops = savedLoops; this.excVars = savedExc;
    return {plist: plist.join(', '), pro, body, names, ks: !!kwstar, declared, gen: info.hasYield, hasParams: params.length > 0};
  }
  kwGuard(self, c){ return c.hasParams ? `if (arguments.length && arguments[arguments.length - 1] instanceof $Kw && !arguments[arguments.length - 1].bound) return ${c.gen ? 'yield* ' : ''}$kwcall(${self}, this, arguments);\n` : ''; }
  defStmt(s){
    const c = this.fnCommon(s, {}); const fname = this.id('$f');
    const text = `$def(function${c.gen ? '*' : ''} ${fname}(${c.plist}) {\n${this.kwGuard(fname, c)}${c.declared.length ? `let ${c.declared.join(', ')};\n` : ''}${c.pro}${c.body}}, ${c.names}, ${c.ks}, ${JSON.stringify(s.name)})`;
    let v = text; for(let i = s.decs.length - 1; i >= 0; i--) v = `${this.ex(s.decs[i])}(${v})`;
    return `${this.nameCode(s.name)} = ${v};\n`;
  }
  classStmt(s){
    if(s.bases.length > 1) this.err('multiple inheritance is not supported', s);
    const cn = this.id('$C'); const info = collectScope(s.body.filter(x => x.k !== 'def'));
    const defs = s.body.filter(x => x.k === 'def'); const others = s.body.filter(x => x.k !== 'def');
    const vars = new Set(info.vars); defs.forEach(d => vars.delete(d.name));
    const sc = {kind: 'class', prefix: 'c_', vars, tmps: [], gen: false}; 
    const base = s.bases.length ? this.ex(s.bases[0]) : '$b.object';
    const prevCls = this.cls; this.cls = cn;
    this.scopes.push(sc);
    let members = '', after = '';
    const props = new Map();
    for(const d of defs){
      const decNames = d.decs.map(x => x.k === 'name' ? x.n : x.k === 'attr' ? x.o.n + '.' + x.n : null);
      const isStatic = decNames.includes('staticmethod'), isClass = decNames.includes('classmethod'), isProp = decNames.includes('property');
      const setter = d.decs.find(x => x.k === 'attr' && x.n === 'setter');
      if(d.decs.length && !(isStatic || isClass || isProp || setter)) this.err('decorators on methods are not supported (only staticmethod, classmethod, property)', d);
      const inst = !isStatic;
      if(inst && !d.params.length) this.err(`method ${d.name}() needs a 'self' parameter`, d);
      const c = this.fnCommon(d, {skipFirst: inst});
      const self = inst ? d.params[0].n : null;
      const pro = (inst ? `const v_${self} = this;\n` : '') + (c.declared.length ? `let ${c.declared.join(', ')};\n` : '') + c.pro;
      if(isProp){ members += `get ${d.name}() {\n${pro}${c.body}}\n`; }
      else if(setter){ members += `set ${d.name}(${c.plist || '$v'}) {\n${pro}${c.body}}\n`; }
      else if(isStatic){ members += `static ${c.gen ? '*' : ''}${d.name}(${c.plist}) {\n${this.kwGuard(cn + '.' + d.name, c)}${pro}${c.body}}\n${d.name}(...a) { return ${cn}.${d.name}(...a); }\n`; after += `$meta(${cn}.${d.name}, ${c.names}, ${c.ks});\n`; }
      else if(isClass){ members += `static ${c.gen ? '*' : ''}${d.name}(${c.plist}) {\n${this.kwGuard(cn + '.' + d.name, c)}${pro}${c.body}}\n${d.name}(...a) { return this.constructor[${JSON.stringify(d.name)}](...a); }\n`; after += `$meta(${cn}.${d.name}, ${c.names}, ${c.ks});\n`; }
      else { members += `${c.gen ? '*' : ''}${d.name}(${c.plist}) {\n${this.kwGuard(cn + '.prototype.' + d.name, c)}${pro}${c.body}}\n`; after += `$meta(${cn}.prototype.${d.name}, ${c.names}, ${c.ks});\n`; }
    }
    // class body statements
    let bodyCode = ''; const clsVars = [...vars];
    bodyCode = this.block(others);
    this.scopes.pop(); this.cls = prevCls;
    const setAttrs = clsVars.map(v => `if (c_${v} !== undefined) $cattr(${cn}, ${JSON.stringify(v)}, c_${v});`).join('\n');
    const decl = clsVars.map(v => 'c_' + v).concat(sc.tmps);
    const code = `(() => {\nclass ${cn} extends ${base} {\n${members}}\n${after}${decl.length ? `let ${decl.join(', ')};\n` : ''}${bodyCode}${setAttrs}\nreturn $cls(${cn}, ${JSON.stringify(s.name)});\n})()`;
    let v = code; for(let i = s.decs.length - 1; i >= 0; i--) v = `${this.ex(s.decs[i])}(${v})`;
    return `${this.nameCode(s.name)} = ${v};\n`;
  }
}

const PY_RT = pyRuntime(() => {}, () => {}, {});
const MODULE_NAMES = new Set(PY_RT.$modnames);
function compilePy(src, o){
  const stmts = new PyParser(lexPy(src)).program();
  const g = new PyGen(); g.builtins = PY_RT.$b;
  const body = g.program(stmts);
  const names = Object.keys(PY_RT).filter(k => k !== '$modnames');
  const prelude = `const $py = (${pyRuntime.toString()})($w, $we, $ST);\nconst {${names.join(', ')}} = $py;\n`;
  return {js: prelude + 'try {\n' + body + '} catch($e){ throw $top($e); }\n'};
}
return {compile: compilePy, run, CError};})();
if(typeof module!=='undefined') module.exports = CC;
