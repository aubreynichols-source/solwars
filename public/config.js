// Site settings. This file is the only difference between the web edition and the Steam edition.
// MF_SERVER: where the multiplayer server lives. Leave empty when the same Node server (server.js) serves this site.
//   If the pages are hosted somewhere static (for example Vercel), put the server's address here,
//   e.g. 'https://moneyfront-server.onrender.com', and add this site's address to ALLOWED_ORIGINS on the server.
// MF_EDITION: 'web' or 'steam'. 'steam' removes SOL, wallets and every money page; cosmetics cost Credits only.
window.MF_SERVER = '';
window.MF_EDITION = 'web';
// MF_COMMUNITY: a Discord invite or waitlist link (must start with https://). When set, the front page and the
//   end-of-match screen show a "Join the community" button. Leave empty to hide it.
window.MF_COMMUNITY = '';
// MF_SHOW_SOL: true shows the SOL buy-in preview in single-player matches. Off for playtests: real SOL is not live,
//   and a money label on a free game confuses testers.
window.MF_SHOW_SOL = false;
