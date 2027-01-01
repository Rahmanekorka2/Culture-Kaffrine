import { esc, lienSur, simplifier, aujourdhui, estPasse, trier, jourEtMois, dateLisible, versIcs } from './outils.js';

const zone = document.getElementById('contenu');
const charge = {};
const lire = (nom) => (charge[nom] ??= fetch(`contenu/${nom}.json`).then((r) => {
  if (!r.ok) throw new Error(`${nom}.json : ${r.status}`);
  return r.json();
}).catch((e) => { delete charge[nom]; throw e; }));

/* ---------- Morceaux communs ---------- */
const paragraphes = (liste) => liste.map((p) => `<p>${esc(p)}</p>`).join('');
const source = (s) => (lienSur(s?.url)
  ? `<p class="source">Source : <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nom)}</a></p>` : '');
const sources = (liste = []) => {
  const liens = liste.filter((s) => lienSur(s.url))
    .map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.nom)}</a>`);
  return liens.length ? `<p class="source">Sources : ${liens.join(', ')}</p>` : '';
};
const photo = (nom, alt) => (nom ? `<img src="photos/${esc(encodeURIComponent(nom))}" alt="${esc(alt)}" loading="lazy">` : '');
const entete = (titre, texte) => `<div class="bande entete"><h1>${esc(titre)}</h1><p>${esc(texte)}</p></div>`;

const ligneEvenement = (e) => {
  const d = jourEtMois(e.debut);
  return `<li><a class="evenement" href="#/agenda/${esc(encodeURIComponent(e.id))}">
    <span class="date" aria-hidden="true"><b>${esc(d.jour)}</b>${esc(d.mois)}</span>
    <span><strong>${esc(e.titre)}</strong><span>${esc(dateLisible(e))}</span><span>${esc(e.type)}, ${esc(e.lieu)}</span></span></a></li>`;
};

const coordonnees = (c) => {
  const l = [];
  if (c.adresse) l.push(['Adresse', `${esc(c.adresse)}${c.repere ? `<br>${esc(c.repere)}` : ''}`]);
  if (c.telephone) l.push(['Téléphone', `<a href="tel:${esc(c.telephone.replace(/[^+\d]/g, ''))}">${esc(c.telephone)}</a>`]);
  if (c.whatsapp) l.push(['WhatsApp', `<a href="https://wa.me/${esc(c.whatsapp.replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(c.whatsapp)}</a>`]);
  if (c.email) l.push(['E-mail', `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`]);
  if (lienSur(c.facebook)) l.push(['Facebook', `<a href="${esc(c.facebook)}" target="_blank" rel="noopener">Page Facebook</a>`]);
  if (c.horaires?.length) l.push(['Horaires', c.horaires.map(esc).join('<br>')]);
  return l.length ? `<dl>${l.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : '';
};

/* ---------- Illustration : les pierres dressées de Wanar au crépuscule ---------- */
const pierre = (x, y, l, h, loin) => {
  const g = x - l / 2, d = x + l / 2, s = y - h;
  const [base, ombre, clair] = loin ? ['#a5483a', '#853544', '#c9674a'] : ['#b8472a', '#7f2c35', '#f08a4b'];
  return `<ellipse cx="${x - l * 0.9}" cy="${y + 2}" rx="${l * 1.5}" ry="${l * 0.17}" fill="#3a1b45" opacity=".55"/>
    <path fill="${base}" d="M${g} ${y}L${g + l * 0.1} ${s + l * 0.3}Q${x} ${s - l * 0.25} ${d - l * 0.08} ${s + l * 0.22}L${d} ${y}Q${x} ${y + l * 0.16} ${g} ${y}"/>
    <path fill="${ombre}" d="M${g} ${y}L${g + l * 0.1} ${s + l * 0.3}Q${g + l * 0.25} ${s + l * 0.05} ${g + l * 0.42} ${s + l * 0.02}Q${g + l * 0.3} ${y - h * 0.5} ${g + l * 0.46} ${y + l * 0.07}Q${g + l * 0.2} ${y + l * 0.06} ${g} ${y}"/>
    <path fill="${clair}" d="M${d - l * 0.08} ${s + l * 0.22}L${d} ${y}L${d - l * 0.13} ${y + l * 0.04}L${d - l * 0.2} ${s + l * 0.13}"/>`;
};
const paysage = () => `<svg class="paysage" viewBox="0 0 1200 560" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Illustration : cercle de pierres dressées de Wanar au coucher du soleil">
  <defs><linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25235f"/><stop offset=".55" stop-color="#8b3a78"/><stop offset="1" stop-color="#f58a4b"/></linearGradient>
  <linearGradient id="sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c65f3c"/><stop offset="1" stop-color="#6d2a48"/></linearGradient></defs>
  <path fill="url(#ciel)" d="M0 0h1200v400H0z"/><circle cx="735" cy="312" r="92" fill="#ffd166"/>
  <path fill="#9c4468" d="M0 352Q180 322 380 348T780 340T1200 346V420H0z"/>
  <path fill="#5f2a58" d="M1040 350l4-36q-34 2-42-14q20-20 48-18q34-2 44 18q-12 16-42 14l4 36z"/>
  <path fill="url(#sol)" d="M0 372Q300 350 620 364T1200 360V560H0z"/>
  ${[[462, 398, 30, 84], [548, 388, 28, 92], [596, 384, 27, 82], [716, 386, 28, 90], [764, 396, 30, 86]].map((p) => pierre(...p, true)).join('')}
  ${[[395, 430, 42, 128], [900, 432, 44, 138], [470, 484, 56, 176], [820, 488, 58, 168], [645, 512, 64, 206]].map((p) => pierre(...p)).join('')}
</svg>`;

/* ---------- Pages ---------- */
async function accueil() {
  const [a, p, f] = await Promise.all([lire('evenements'), lire('patrimoine'), lire('ferack')]);
  const { aVenir } = trier(a.evenements, aujourdhui());
  return { html: `<section class="heros">${paysage()}<div><h1>Le Centre Culturel Régional de Kaffrine en un clic</h1>
      <p><a class="bouton" href="#/agenda">Voir l'agenda</a></p></div></section>
    <section class="bande"><h2>${aVenir.length ? 'Prochains événements' : 'Les rendez-vous de l\'année'}</h2>
      ${aVenir.length ? `<ul class="liste">${aVenir.slice(0, 3).map(ligneEvenement).join('')}</ul>` : rendezVous(a.rendezVous)}
      <p><a href="#/agenda">Tout l'agenda</a></p></section>
    <section class="bande indigo"><h2>Un patrimoine à découvrir</h2>
      <ul class="fiches">${p.patrimoine.slice(0, 3).map((x) => `<li><h3>${esc(x.nom)}</h3><p>${esc(x.texte)}</p></li>`).join('')}</ul>
      <p><a href="#/patrimoine">Tout le patrimoine</a></p></section>
    <section class="bande"><h2>${esc(f.sigle)}, la fédération des acteurs culturels</h2>${paragraphes(f.presentation)}
      <p><a href="#/ferack">Découvrir la ${esc(f.sigle)}</a></p></section>` };
}

const rendezVous = (liste) => `<ul class="fiches">${liste.map((r) =>
  `<li><p class="periode">${esc(r.periode)}</p><h3>${esc(r.nom)}</h3><p>${esc(r.texte)}</p></li>`).join('')}</ul>`;

// Recherche et filtre communs à l'agenda, aux artistes et au patrimoine.
const filtres = (libelle, valeurs) => `<form class="filtres" role="search">
  <label>${esc(libelle)}<input type="search" id="recherche" autocomplete="off"></label>
  <label>Catégorie<select id="categorie"><option value="">Toutes</option>${[...new Set(valeurs)].sort((a, b) => a.localeCompare(b, 'fr'))
    .map((v) => `<option>${esc(v)}</option>`).join('')}</select></label></form>`;
const brancherFiltres = (rendu) => {
  const r = document.getElementById('recherche'), c = document.getElementById('categorie');
  const maj = () => {
    const mots = simplifier(r.value).split(/\s+/).filter(Boolean);
    document.getElementById('resultats').innerHTML = rendu((texte, categorie) =>
      (!c.value || c.value === categorie) && mots.every((m) => simplifier(texte).includes(m)));
  };
  r.form.addEventListener('submit', (e) => e.preventDefault());
  r.addEventListener('input', maj); c.addEventListener('change', maj); maj();
};
const rien = '<p>Aucun résultat. Essayez un autre mot ou une autre catégorie.</p>';

async function agenda() {
  const a = await lire('evenements');
  return {
    titre: 'Agenda',
    html: `${entete('Agenda', 'Spectacles, expositions, ateliers et festivals dans la région de Kaffrine.')}
      <section class="bande">${filtres('Rechercher un événement', a.evenements.map((e) => e.type))}<div id="resultats" aria-live="polite"></div></section>
      ${a.rendezVous?.length ? `<section class="bande indigo"><h2>Les rendez-vous de l'année</h2>${rendezVous(a.rendezVous)}<p>Les dates de chaque édition sont annoncées dans l'agenda.</p></section>` : ''}`,
    apres: () => brancherFiltres((ok) => {
      const actif = document.getElementById('recherche').value.trim() || document.getElementById('categorie').value;
      const { aVenir, passes } = trier(a.evenements.filter((e) => ok([e.titre, e.lieu, e.resume].join(' '), e.type)), aujourdhui());
      if (actif && !aVenir.length && !passes.length) return rien;
      return `<h2>À venir</h2>${aVenir.length ? `<ul class="liste">${aVenir.map(ligneEvenement).join('')}</ul>`
        : '<p>Aucun événement à venir pour le moment.</p>'}
        ${passes.length ? `<h2>Déjà passés</h2><ul class="liste passes">${passes.map(ligneEvenement).join('')}</ul>` : ''}`;
    }),
  };
}

async function evenement(id) {
  const e = (await lire('evenements')).evenements.find((x) => x.id === id);
  if (!e) return introuvable();
  const passe = estPasse(e, aujourdhui());
  return {
    titre: e.titre,
    html: `<article class="bande detail"><p><a href="#/agenda">Retour à l'agenda</a></p><h1>${esc(e.titre)}</h1>
      ${photo(e.photo, e.titre)}
      <dl><div><dt>Date</dt><dd>${esc(dateLisible(e))}${passe ? ' (terminé)' : ''}</dd></div><div><dt>Lieu</dt><dd>${esc(e.lieu)}</dd></div>
      <div><dt>Catégorie</dt><dd>${esc(e.type)}</dd></div>${e.tarif ? `<div><dt>Tarif</dt><dd>${esc(e.tarif)}</dd></div>` : ''}</dl>
      <p>${esc(e.resume)}</p>${paragraphes(e.details ?? [])}
      <p class="actions">${passe ? '' : '<button id="ics">Ajouter à mon calendrier</button>'}<button id="partager" class="second">Partager</button></p>
      <p id="etat" role="status"></p>${source(e.source)}</article>`,
    apres: () => {
      document.getElementById('ics')?.addEventListener('click', () => {
        const u = URL.createObjectURL(new Blob([versIcs(e)], { type: 'text/calendar' }));
        Object.assign(document.createElement('a'), { href: u, download: `${e.id}.ics` }).click();
        setTimeout(() => URL.revokeObjectURL(u), 10000);
      });
      document.getElementById('partager').addEventListener('click', async () => {
        const etat = document.getElementById('etat');
        try {
          if (navigator.share) await navigator.share({ title: e.titre, text: `${e.titre}, ${dateLisible(e)}, ${e.lieu}`, url: location.href });
          else { await navigator.clipboard.writeText(location.href); etat.textContent = 'Lien copié.'; }
        } catch (err) {
          if (err.name !== 'AbortError') etat.textContent = 'Le partage a échoué. Copiez l\'adresse de la page.';
        }
      });
    },
  };
}

const fiche = (x, categorie) => `<li id="${esc(x.id)}">${photo(x.photo, x.nom)}<p class="periode">${esc(categorie)}, ${esc(x.lieu)}</p>
  <h2>${esc(x.nom)}</h2><p>${esc(x.texte)}</p>${source(x.source)}</li>`;

async function artistes() {
  const [{ artistes: liste }, c] = await Promise.all([lire('artistes'), lire('centre')]);
  return {
    titre: 'Artistes',
    html: `${entete('Artistes et troupes', 'Celles et ceux qui font vivre la scène culturelle de la région.')}
      <section class="bande">${filtres('Rechercher un artiste', liste.map((x) => x.discipline))}<div id="resultats" aria-live="polite"></div></section>
      <section class="bande indigo"><h2>Vous êtes artiste dans la région ?</h2><p>Envoyez au centre votre nom, votre discipline, votre localité et une photo pour figurer dans l'annuaire.</p>
      ${c.contact.email ? `<p><a class="bouton" href="mailto:${esc(c.contact.email)}?subject=${encodeURIComponent('Annuaire des artistes de Kaffrine')}">Écrire au centre</a></p>` : '<p><a href="#/centre">Contacter le centre</a></p>'}</section>`,
    apres: () => brancherFiltres((ok) => {
      const r = liste.filter((x) => ok([x.nom, x.lieu, x.texte].join(' '), x.discipline));
      return r.length ? `<ul class="fiches">${r.map((x) => fiche(x, x.discipline)).join('')}</ul>` : rien;
    }),
  };
}

async function patrimoine() {
  const { patrimoine: liste, galerie = [] } = await lire('patrimoine');
  return {
    titre: 'Patrimoine',
    html: `${entete('Patrimoine', 'Le catalogue régional recense plus de 60 sites et monuments. En voici une première sélection.')}
      <section class="bande">${filtres('Rechercher un site ou une tradition', liste.map((x) => x.type))}<div id="resultats" aria-live="polite"></div></section>
      ${galerie.length ? `<section class="bande indigo"><h2>Galerie</h2><ul class="galerie">${galerie.map((g) =>
        `<li><figure>${photo(g.photo, g.legende)}<figcaption>${esc(g.legende)}${g.credit ? ` (photo : ${esc(g.credit)})` : ''}</figcaption></figure></li>`).join('')}</ul></section>` : ''}`,
    apres: () => brancherFiltres((ok) => {
      const r = liste.filter((x) => ok([x.nom, x.lieu, x.texte].join(' '), x.type));
      return r.length ? `<ul class="fiches">${r.map((x) => fiche(x, x.type)).join('')}</ul>` : rien;
    }),
  };
}

async function ferack() {
  const f = await lire('ferack');
  const contact = coordonnees(f.contact ?? {});
  return { titre: f.sigle, html: `${entete(f.sigle, f.nom)}
    <section class="bande">${paragraphes(f.presentation)}${f.president ? `<dl><div><dt>Président</dt><dd>${esc(f.president)}</dd></div></dl>` : ''}
      <h2>Ses priorités</h2><ul class="fiches">${f.priorites.map((p) => `<li><h3>${esc(p.titre)}</h3><p>${esc(p.texte)}</p></li>`).join('')}</ul></section>
    <section class="bande indigo"><h2>Les projets annoncés</h2><ul class="projets">${f.projets.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></section>
    <section class="bande"><h2>Son parcours</h2><ol class="reperes">${f.reperes.map((r) => `<li><strong>${esc(r.date)}</strong><span>${esc(r.texte)}</span></li>`).join('')}</ol>
      <h2>Contacter la ${esc(f.sigle)}</h2>${contact || '<p>Les coordonnées de la fédération seront publiées ici. En attendant, adressez-vous au <a href="#/centre">Centre Culturel Régional</a>.</p>'}
      ${sources(f.sources)}</section>` };
}

async function centre() {
  const c = await lire('centre');
  const carte = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.nom}, Sénégal`)}`;
  return { titre: 'Le centre', html: `${entete('Le centre', c.nom)}
    <section class="bande">${paragraphes(c.presentation)}${c.directeur ? `<dl><div><dt>Directeur</dt><dd>${esc(c.directeur)}</dd></div></dl>` : ''}
      <h2>Activités</h2><ul class="fiches">${c.activites.map((a) => `<li><h3>${esc(a.titre)}</h3><p>${esc(a.texte)}</p></li>`).join('')}</ul></section>
    <section class="bande indigo"><h2>Venir et nous joindre</h2>${coordonnees(c.contact)}
      ${c.contact.aConfirmer ? '<p>Ces coordonnées proviennent d\'annuaires en ligne et restent à confirmer par le centre.</p>' : ''}
      <p><a class="bouton" href="${esc(carte)}" target="_blank" rel="noopener">Ouvrir le plan</a></p></section>
    <section class="bande"><h2>Garder l'application sur son téléphone</h2>
      <p>Sur Android, ouvrez le menu du navigateur puis choisissez « Installer l'application ». Sur iPhone, touchez « Partager » dans Safari, puis « Sur l'écran d'accueil ».</p>${sources(c.sources)}</section>` };
}

const introuvable = () => ({ titre: 'Page introuvable', html: `${entete('Page introuvable', 'Cette page n\'existe pas ou a été retirée.')}<p class="bande"><a href="#/">Retour à l'accueil</a></p>` });

/* ---------- Navigation ---------- */
const pages = { '': accueil, agenda, artistes, patrimoine, ferack, centre };
let tour = 0;
async function afficher(premiere) {
  if (location.hash && !location.hash.startsWith('#/')) return; // ancre interne
  const moi = ++tour;
  const [nom = '', brut] = location.hash.slice(2).split('/');
  let page;
  try {
    const id = brut && decodeURIComponent(brut);
    page = await (id ? (nom === 'agenda' ? evenement(id) : introuvable())
      : Object.hasOwn(pages, nom) ? pages[nom]() : introuvable());
  } catch (e) {
    console.error(e);
    page = { titre: 'Erreur', html: `${entete('Contenu indisponible', 'Vérifiez votre connexion, puis réessayez.')}<p class="bande"><button id="reessayer">Réessayer</button></p>`,
      apres: () => document.getElementById('reessayer').addEventListener('click', () => afficher()) };
  }
  if (moi !== tour) return; // une autre page a été demandée entre-temps
  zone.innerHTML = page.html;
  page.apres?.();
  document.title = page.titre ? `${page.titre} | Culture Kaffrine` : 'Culture Kaffrine';
  document.querySelectorAll('nav a').forEach((a) => {
    if (a.getAttribute('href') === `#/${nom}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (!premiere) { scrollTo(0, 0); zone.focus({ preventScroll: true }); }
}
addEventListener('hashchange', () => afficher());
document.querySelector('.evite').addEventListener('click', (e) => { e.preventDefault(); zone.focus(); });
afficher(true);

/* ---------- Hors ligne et installation ---------- */
const reseau = () => { document.getElementById('horsligne').hidden = navigator.onLine; };
addEventListener('online', reseau); addEventListener('offline', reseau); reseau();

const bouton = document.getElementById('installer');
let invite;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invite = e; bouton.hidden = false; });
addEventListener('appinstalled', () => { bouton.hidden = true; });
bouton.addEventListener('click', () => { invite?.prompt(); bouton.hidden = true; });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
