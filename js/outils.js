// Fonctions sans interface, testées par outils/tests.mjs.

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const lienSur = (u) => (/^https:\/\//i.test(u ?? '') ? u : '');

// Texte comparable : sans accents ni majuscules.
export const simplifier = (t) =>
  String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Date du jour à Kaffrine (AAAA-MM-JJ), quel que soit le fuseau du téléphone.
export const aujourdhui = (maintenant = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Dakar', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(maintenant).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};

export const estPasse = (e, jour) => (e.fin || e.debut) < jour;

export const trier = (evenements, jour) => ({
  aVenir: evenements.filter((e) => !estPasse(e, jour))
    .sort((a, b) => (a.debut + (a.heure || '')).localeCompare(b.debut + (b.heure || ''))),
  passes: evenements.filter((e) => estPasse(e, jour))
    .sort((a, b) => b.debut.localeCompare(a.debut)),
});

const formater = (iso, options) =>
  new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...options }).format(new Date(`${iso}T00:00:00Z`));

export const jourEtMois = (iso) => ({
  jour: formater(iso, { day: 'numeric' }),
  mois: formater(iso, { month: 'short' }),
});

export const dateLisible = (e) => {
  if (e.dateTexte) return e.dateTexte;
  const long = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const texte = e.fin && e.fin !== e.debut
    ? `Du ${formater(e.debut, { day: 'numeric', month: 'long', year: 'numeric' })} au ${formater(e.fin, { day: 'numeric', month: 'long', year: 'numeric' })}`
    : formater(e.debut, long).replace(/^./, (c) => c.toUpperCase());
  return e.heure ? `${texte}, ${e.heure.replace(':', ' h ')}` : texte;
};

// Fichier d'agenda (.ics). Le Sénégal est à l'heure UTC toute l'année.
export const versIcs = (e, maintenant = new Date()) => {
  const t = (v) => String(v ?? '').replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const compact = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const lendemain = new Date(`${e.fin || e.debut}T00:00:00Z`);
  lendemain.setUTCDate(lendemain.getUTCDate() + 1);
  const unJour = !e.fin || e.fin === e.debut;
  const quand = e.heure && unJour
    ? [`DTSTART:${compact(new Date(`${e.debut}T${e.heure}:00Z`))}`]
    : [`DTSTART;VALUE=DATE:${e.debut.replaceAll('-', '')}`,
       `DTEND;VALUE=DATE:${compact(lendemain).slice(0, 8)}`];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Culture Kaffrine//FR', 'BEGIN:VEVENT',
    `UID:${e.id}@culture-kaffrine`, `DTSTAMP:${compact(maintenant)}`, ...quand,
    `SUMMARY:${t(e.titre)}`, `LOCATION:${t(e.lieu)}`, `DESCRIPTION:${t(e.resume)}`,
    'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
};
