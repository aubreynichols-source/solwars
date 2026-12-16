// The shop and hideout rules, loaded from the same skins.js the pages use, so prices and payouts can never differ.
// Every call runs against one account's saved state, swapped in as that file's "localStorage".
const vm = require('vm'), fs = require('fs'), path = require('path');
const SRC = fs.readFileSync(path.join(__dirname, '..', 'tools', 'pages', 'skins.js'), 'utf8');
const EXPORTS = ['SKINS', 'SKIN_CATS', 'PASS', 'BUNDLES', 'FARM', 'BOOST', 'CR_PER_SOL', 'crGet', 'crSet', 'balGet', 'balSet', 'xpGet', 'passLevel', 'passPremium',
  'isOwned', 'itemOf', 'priceOf', 'crPrice', 'crCost', 'buy', 'farmLoad', 'farmSave', 'farmPending', 'farmCollect', 'farmUpgrade', 'farmBoost', 'matchCredits', 'matchLoot', 'reconStart', 'reconClaim', 'gpuBuy', 'GPUS', 'RIG', 'RECON', 'skinLoad', 'colorLoad', 'skinSave', 'lsGet', 'lsSet'];
function makeEdition(edition) {
  let store = {};
  const ls = { getItem: k => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const ctx = vm.createContext({ window: { MF_EDITION: edition }, localStorage: ls, console, Date, Math, JSON });
  vm.runInContext(SRC + '\n;globalThis.__api = {' + EXPORTS.join(',') + '};', ctx, { filename: 'skins.js' });
  const api = ctx.__api;
  return { edition, api, run(state, fn) { store = state; try { return fn(api); } finally { store = {}; } } };
}
const EDITIONS = { web: makeEdition('web'), steam: makeEdition('steam') };
module.exports = { catalog: ed => EDITIONS[ed === 'steam' ? 'steam' : 'web'], SRC };
