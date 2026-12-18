/*
  Listes de vocabulaire (10 mots ou expressions) + correction à règles fixes, sans IA.
  Pour un nouveau quiz : ajouter une liste dans VOCAB_SETS, puis ouvrir vocab-quiz.html?liste=<clé>.
  fr = ce que l'élève voit · en = réponses acceptées (la première est la réponse de référence).
  Ne plus changer l'ordre des mots d'une liste une fois que des élèves l'ont faite.
*/
const VOCAB_SETS = {
  cinema: { title:'Vocabulary — Cinema', words:[
    { fr:'la bande-annonce',      en:['trailer','the trailer','a trailer'] },
    { fr:'le personnage principal', en:['main character','the main character','a main character'] },
    { fr:'le meilleur ami',       en:['best friend','the best friend','a best friend'] },
    { fr:'garder un secret',      en:['to keep a secret','keep a secret','to keep the secret','keep the secret'] },
    { fr:'oublier',               en:['to forget','forget'] },
    { fr:"l'intrigue",            en:['plot','the plot','story','the story'] },
    { fr:'le méchant (du film)',  en:['villain','the villain','a villain'] },
    { fr:'les effets visuels',    en:['visual effects','the visual effects'] },
    { fr:'cependant',             en:['however'] },
    { fr:'à mon avis',            en:['in my opinion'] }
  ]},
  cinema2: { title:'Vocabulary — Behind the Screen', words:[
    { fr:'ensemble',              en:['together'] },
    { fr:'un couple',             en:['a couple','couple','the couple'] },
    { fr:'retrouver',             en:['to find','find'] },
    { fr:'une lettre',            en:['a letter','letter','the letter'] },
    { fr:'une application',       en:['an app','app','an application','application','the app'] },
    { fr:'passionnant',           en:['exciting'] },
    { fr:'impressionnant',        en:['impressive'] },
    { fr:'confus',                en:['confusing'] },
    { fr:'trop long',             en:['too long'] },
    { fr:'ennuyeux',              en:['boring'] }
  ]},
  survival: { title:'Vocabulary — Survival Challenge', words:[
    { fr:'un entrepôt',           en:['a warehouse','warehouse','the warehouse'] },
    { fr:'une station-service',   en:['a gas station','gas station','the gas station'] },
    { fr:'une colonie',           en:['a colony','colony','the colony'] },
    { fr:'un garde',              en:['a guard','guard','the guard'] },
    { fr:'une corde',             en:['a rope','rope','the rope'] },
    { fr:'une lampe de poche',    en:['a flashlight','flashlight','the flashlight'] },
    { fr:'des couvertures',       en:['blankets','the blankets'] },
    { fr:'grimper',               en:['to climb','climb'] },
    { fr:'courageux',             en:['brave'] },
    { fr:'parce que',             en:['because'] }
  ]}
};

/* Majuscules, accents, espaces, tirets, apostrophes et ponctuation sont ignorés. */
function vocabNormalize(s){
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
}
/* Vrai si une seule faute d'écart : lettre en trop, manquante, remplacée, ou deux lettres voisines inversées. */
function vocabOneAway(a, b){
  if(a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while(i < a.length && i < b.length && a[i] === b[i]) i++;
  if(a.length === b.length)
    return a.slice(i+1) === b.slice(i+1) || (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2));
  return a.length > b.length ? a.slice(i+1) === b.slice(i) : a.slice(i) === b.slice(i+1);
}
/* 'ok' = juste · 'review' = à vérifier par la prof (0 point en attendant) · 'no' = faux */
function vocabGrade(answer, accepted){
  const a = vocabNormalize(answer);
  if(!a) return 'no';
  const list = accepted.map(vocabNormalize);
  if(list.includes(a)) return 'ok';
  return list.some(x => vocabOneAway(a, x)) ? 'review' : 'no';
}
/* Élèves dont l'orthographe ne compte pas (table accommodations) : une réponse reconnaissable est juste.
   Écart toléré selon la longueur du mot attendu : 1 lettre jusqu'à 4, 2 jusqu'à 8, 3 au-delà. */
function vocabLevenshtein(a, b){
  const m = a.length, n = b.length;
  if(!m) return n; if(!n) return m;
  let prev = Array.from({length:n+1}, (_, j) => j);
  for(let i = 1; i <= m; i++){
    const cur = [i];
    for(let j = 1; j <= n; j++) cur[j] = a[i-1] === b[j-1] ? prev[j-1] : 1 + Math.min(prev[j-1], prev[j], cur[j-1]);
    prev = cur;
  }
  return prev[n];
}
function vocabGradeTolerant(answer, accepted){
  const g = vocabGrade(answer, accepted);
  if(g !== 'no') return g === 'review' ? 'ok' : g;
  const a = vocabNormalize(answer);
  if(!a) return 'no';
  const ok = accepted.map(vocabNormalize).some(x => {
    const tol = x.length <= 4 ? 1 : (x.length <= 8 ? 2 : 3);
    return vocabLevenshtein(a, x) <= tol;
  });
  return ok ? 'ok' : 'no';
}
if(typeof module !== 'undefined') module.exports = { VOCAB_SETS, vocabNormalize, vocabGrade, vocabGradeTolerant };
