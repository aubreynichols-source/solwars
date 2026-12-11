// Runs the game's own rules headless. The match code is read straight out of public/game.html,
// so single-player and multiplayer can never drift apart.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'game.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const gameSrc = scripts.sort((a, b) => b.length - a.length)[0];
const bridgeSrc = fs.readFileSync(path.join(__dirname, 'bridge.js'), 'utf8');
const script = new vm.Script(gameSrc + '\n' + bridgeSrc, { filename: 'game-sim.js' });

// A stand-in for every browser object: any property read, call or construction gives itself back.
function makeStub() {
  const f = function () {};
  const stub = new Proxy(f, {
    get(_t, k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'length' || k === 'size') return 0;
      if (k === 'then') return undefined;
      return stub;
    },
    set() { return true; },
    apply() { return stub; },
    construct() { return stub; },
    has() { return false; },
  });
  return stub;
}

// seedHex (64 hex chars) drives every random number in the match, so a match can be replayed exactly.
function createSim(seedHex) {
  const stub = makeStub();
  const sandbox = {
    console, URLSearchParams, performance,
    document: stub, navigator: stub, Image: stub, Audio: stub,
    location: { search: '', hash: '', hostname: 'server', protocol: 'https:', pathname: '/game', origin: '' },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, MF_HEADLESS: true,
    addEventListener() {}, removeEventListener() {},
    requestAnimationFrame() { return 0; }, cancelAnimationFrame() {},
    setTimeout() { return 0; }, clearTimeout() {}, setInterval() { return 0; }, clearInterval() {},
    crypto: require('crypto').webcrypto,
  };
  sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  if (seedHex) {
    const w = [0, 8, 16, 24].map(i => parseInt(seedHex.slice(i, i + 8), 16) >>> 0);
    vm.runInContext(`(function(a,b,c,d){Math.random=function(){a|=0;b|=0;c|=0;d|=0;var t=(a+b|0)+d|0;d=d+1|0;a=b^b>>>9;b=c+(c<<3)|0;c=c<<21|c>>>11;c=c+t|0;return(t>>>0)/4294967296}})(${w[0]},${w[1]},${w[2]},${w[3]})`, ctx);
  }
  script.runInContext(ctx);
  return sandbox.MPX;
}

module.exports = { createSim };
