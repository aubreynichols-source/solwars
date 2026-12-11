// Player names are shown to everyone, so obviously offensive ones are refused.
// Names are already limited to letters, digits, spaces, _ and -. This catches common spellings, including
// l33t swaps and gaps ("n i g g e r", "f_u_c_k"). It will not catch everything: pair it with a way to rename players.
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', '$': 's' };
// Matched anywhere in the squashed name: words with no innocent use inside other words.
const ANYWHERE = ['nigger', 'nigga', 'faggot', 'fagot', 'retard', 'chink', 'wetback', 'tranny', 'nazi', 'hitler', 'heilhitler', 'siegheil', 'kkk',
  'rape', 'rapist', 'paedo', 'pedophile', 'molest', 'cunt', 'whore', 'slut', 'pussy', 'penis', 'vagina', 'porn', 'jizz', 'blowjob', 'handjob',
  'fuck', 'fuk', 'shit', 'bitch', 'bastard', 'motherf', 'killyourself', 'jihad', '1488'];
// Matched only as a whole word, because they hide inside ordinary words (Scunthorpe, class, Dickens, therapist...).
const WORDS = ['fag', 'ass', 'cock', 'dick', 'cum', 'anal', 'spic', 'kike', 'pedo', 'isis', 'kys', 'niger', 'asshole', 'tit', 'tits', 'coon', 'gook', 'dyke', 'homo', 'sex', 'nig', 'twat', 'wank', 'prick'];
// ordinary names the squashed check would otherwise refuse
const ALLOW = ['scunthorpe', 'dickens', 'cockburn', 'hancock', 'peacock', 'woodcock', 'shitake', 'cumbria', 'document', 'circumference', 'cucumber', 'analyst', 'canal', 'grape', 'drape', 'therapist', 'scrape', 'trapeze', 'skyrapture'];

const squash = s => String(s || '').toLowerCase().replace(/[0-9@$]/g, c => LEET[c] || c).replace(/[^a-z]/g, '');
function isOffensive(name) {
  const raw = String(name || '').toLowerCase();
  let flat = squash(raw);
  for (const ok of ALLOW) flat = flat.split(ok).join('');
  if (ANYWHERE.some(w => flat.includes(w))) return true;
  const words = raw.replace(/[0-9@$]/g, c => LEET[c] || c).split(/[^a-z]+/).filter(Boolean);
  return words.some(w => WORDS.includes(w)) || ANYWHERE.includes(String(raw).replace(/\D/g, ''));
}
module.exports = { isOffensive };
