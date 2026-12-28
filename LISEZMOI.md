# Condition physique STAPS : mise en ligne

Même principe que STAPS Polar : des pages sur GitHub Pages et une base Firebase.

| Fichier | Usage |
|---|---|
| `prof.html` | Groupes, membres, Teams, QR codes, protocoles, base anonyme |
| `individuel.html` | Ouvert par le QR code d'un participant |
| `team.html` | Ouvert par le QR code d'une Team |
| `index.html` | Accueil : liens vers les trois applis |
| `demo.html` | Démonstration des trois applis, données fictives |

`config.js` est déjà relié au projet Firebase StapsFit (`stapsfit-e8d81`). Google Analytics n'est pas utilisé.

## Mettre en ligne

1. Sur GitHub, créer un **nouveau dépôt public**, ici `StapsFit`, séparé de celui de STAPS Polar.
2. Dans ce dépôt : Add file > Upload files. Y glisser **le contenu** de ce dossier (fichiers et sous-dossiers `fiches`, `icons`, `lib`), puis Commit changes.
3. Settings > Pages : Source « Deploy from a branch », branche `main`, dossier `/ (root)`, puis Save. Attendre une à deux minutes.
4. Console Firebase > Authentication > Paramètres > Domaines autorisés : ajouter `lebui-prog.github.io`.
5. Ouvrir `https://lebui-prog.github.io/StapsFit/prof.html` et se connecter avec le compte enseignant. Si la page indique que le compte n'est pas déclaré enseignant, elle affiche l'identifiant à donner au document de la collection `teachers` dans Firestore.
6. Tests > « Créer les huit tests de départ », puis Membres > « Créer le groupe ».
7. Base anonyme > Importer : choisir `base-l3-2025-anonyme.csv`. Ne pas déposer ce fichier sur GitHub.

## Repartir d'un autre projet Firebase

1. Créer le projet, activer Authentication « Adresse e-mail/Mot de passe » et créer le compte enseignant.
2. Créer la base Firestore dans une région européenne, coller `firestore.rules` dans Règles, puis publier.
3. Créer la collection `teachers` avec un document dont l'identifiant est l'UID du compte enseignant.
4. Ajouter une application Web et reporter sa configuration dans `config.js`.

## Données

Aucun nom n'est demandé. Un participant est un numéro dans un groupe, et son QR contient un code secret. Si vous tenez à part une liste qui relie noms et numéros, les données ne sont plus anonymes mais pseudonymes : gardez cette liste hors de l'appli.
