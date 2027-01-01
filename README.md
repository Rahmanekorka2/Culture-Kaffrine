# Culture-Kaffrine
Le Centre Culturel Régional de Kaffrine en un clic

Application web installable sur téléphone et consultable hors ligne : agenda, artistes, patrimoine, FERACK et centre culturel. Elle n'utilise ni serveur, ni base de données, ni étape de compilation.

## Mettre à jour les contenus

Les textes sont dans le dossier `contenu`. Sur GitHub, ouvrez un fichier, cliquez sur le crayon, modifiez, puis enregistrez.

| Fichier | Contenu |
| --- | --- |
| `evenements.json` | Agenda et rendez-vous annuels |
| `artistes.json` | Annuaire des artistes et troupes |
| `patrimoine.json` | Sites, traditions et galerie photos |
| `ferack.json` | Fédération Régionale des Acteurs Culturels de Kaffrine |
| `centre.json` | Présentation, horaires et coordonnées du centre |

### Ajouter un événement

Copiez ce bloc dans la liste `evenements`, avec une virgule entre deux événements :

```json
{
  "id": "nom-unique-sans-espace",
  "titre": "Titre",
  "type": "Atelier",
  "debut": "2027-03-14",
  "fin": "2027-03-15",
  "heure": "16:00",
  "lieu": "Lieu",
  "tarif": "Entrée libre",
  "resume": "Une ou deux phrases.",
  "photo": "affiche.jpg"
}
```

`fin`, `heure`, `tarif` et `photo` sont facultatifs. L'événement passe seul dans « Déjà passés » après son dernier jour.

### Ajouter une photo

Déposez l'image dans `photos`, puis indiquez son nom dans le champ `photo` d'une fiche. Pour la galerie, ajoutez dans `patrimoine.json` : `"galerie": [{ "photo": "image.jpg", "legende": "Légende", "credit": "Auteur" }]`. Gardez des images de moins de 300 Ko et demandez l'accord des personnes photographiées.

### Coordonnées du centre

Une fois les coordonnées vérifiées, passez `aConfirmer` à `false` dans `centre.json` : l'avertissement disparaît. Les horaires s'écrivent ainsi : `"horaires": ["Lundi au vendredi : 8 h à 17 h"]`.

## Essayer et vérifier

```sh
npm start          # http://localhost:8080
npm run verifier   # signale les erreurs dans les contenus
npm test
```

Aucune installation de paquet n'est nécessaire (Node.js et Python 3 suffisent).

## Publier

Le dossier se dépose tel quel sur un hébergement statique en HTTPS, par exemple GitHub Pages (Settings, Pages, Deploy from a branch). Si un fichier est ajouté à l'application ou renommé, mettez à jour la liste dans `sw.js`.
