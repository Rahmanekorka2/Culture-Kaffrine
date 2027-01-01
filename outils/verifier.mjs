// Vérifie les fichiers de contenu : node outils/verifier.mjs
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const racine = new URL('../', import.meta.url);
const dateValide = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);

export function verifier(contenus, photoExiste = () => true) {
  const erreurs = [];
  const photo = (ou, nom) => { if (nom && !photoExiste(nom)) erreurs.push(`${ou} : la photo « ${nom} » est absente du dossier photos`); };
  const exiger = (ou, objet, champs) => champs.forEach((c) => {
    const v = objet?.[c];
    if (Array.isArray(v) ? !v.length : typeof v !== 'string' || !v.trim()) erreurs.push(`${ou} : « ${c} » est manquant`);
  });
  const liste = (fichier, cle, champs) => {
    const l = contenus[fichier]?.[cle];
    if (!Array.isArray(l)) { erreurs.push(`${fichier}.json : la liste « ${cle} » est manquante`); return []; }
    const vus = new Set();
    l.forEach((x, i) => {
      const ou = `${fichier}.json, ${cle} n° ${i + 1} (${x.titre || x.nom || 'sans nom'})`;
      exiger(ou, x, champs);
      if (x.id && vus.has(x.id)) erreurs.push(`${ou} : l'identifiant « ${x.id} » est utilisé deux fois`);
      vus.add(x.id);
      photo(ou, x.photo);
      if (x.source && !/^https:\/\//.test(x.source.url ?? '')) erreurs.push(`${ou} : le lien de la source doit commencer par https://`);
    });
    return l;
  };
  for (const e of liste('evenements', 'evenements', ['id', 'titre', 'type', 'debut', 'lieu', 'resume'])) {
    const ou = `evenements.json (${e.titre || e.id})`;
    for (const c of ['debut', 'fin']) if (e[c] && !dateValide(e[c])) erreurs.push(`${ou} : « ${c} » doit être une date AAAA-MM-JJ`);
    if (e.fin && e.fin < e.debut) erreurs.push(`${ou} : la fin précède le début`);
    if (e.heure && !/^([01]\d|2[0-3]):[0-5]\d$/.test(e.heure)) erreurs.push(`${ou} : « heure » doit être au format 20:30`);
    if (e.details && !Array.isArray(e.details)) erreurs.push(`${ou} : « details » doit être une liste de paragraphes`);
  }
  liste('artistes', 'artistes', ['id', 'nom', 'discipline', 'lieu', 'texte']);
  liste('patrimoine', 'patrimoine', ['id', 'nom', 'type', 'lieu', 'texte']);
  for (const g of contenus.patrimoine?.galerie ?? []) { exiger('patrimoine.json, galerie', g, ['photo', 'legende']); photo('patrimoine.json, galerie', g.photo); }
  liste('evenements', 'rendezVous', ['nom', 'periode', 'texte']);
  exiger('centre.json', contenus.centre, ['nom', 'presentation', 'activites']);
  if (!contenus.centre?.contact) erreurs.push('centre.json : « contact » est manquant');
  exiger('ferack.json', contenus.ferack, ['sigle', 'nom', 'presentation', 'priorites', 'projets', 'reperes']);
  return erreurs;
}

export function lireContenus() {
  const contenus = {}, erreurs = [];
  for (const n of ['centre', 'evenements', 'artistes', 'patrimoine', 'ferack']) {
    try { contenus[n] = JSON.parse(readFileSync(new URL(`contenu/${n}.json`, racine), 'utf8')); }
    catch (e) { erreurs.push(`${n}.json est illisible (virgule ou guillemet manquant ?) : ${e.message}`); }
  }
  return { contenus, erreurs };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { contenus, erreurs } = lireContenus();
  if (!erreurs.length) erreurs.push(...verifier(contenus, (n) => existsSync(new URL(`photos/${encodeURIComponent(n)}`, racine))));
  if (erreurs.length) { console.error(erreurs.map((e) => `- ${e}`).join('\n')); process.exit(1); }
  console.log('Contenus valides.');
}
