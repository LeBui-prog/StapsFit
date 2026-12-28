# Condition physique STAPS : mise en ligne

Même principe que STAPS Polar : des pages sur GitHub Pages et une base Firebase.

| Fichier | Usage |
|---|---|
| `prof.html` | Groupes, membres, Teams, QR codes, protocoles, base anonyme |
| `individuel.html` | Ouvert par le QR code d'un participant |
| `team.html` | Ouvert par le QR code d'une Team |
| `index.html` | Démonstration des trois applis, données fictives |

Tant que `config.js` n'est pas rempli, tout fonctionne en démonstration dans le navigateur.

## Activer la base commune

1. Dans la console Firebase, créer un **nouveau projet**, séparé de STAPS Polar.
2. Authentication : activer « Adresse e-mail/Mot de passe », puis créer le compte enseignant.
3. Firestore Database : créer la base, en choisissant une région européenne.
4. Firestore > Règles : coller le contenu de `firestore.rules`, puis publier.
5. Firestore > Données : créer la collection `teachers` avec un document dont l'identifiant est l'UID du compte enseignant.
6. Paramètres du projet > Vos applications : ajouter une application Web et copier sa configuration dans `config.js`, à la place de `null`.
7. Déposer tous les fichiers dans un dépôt GitHub, puis activer Pages.
8. Authentication > Paramètres > Domaines autorisés : ajouter le domaine GitHub Pages.
9. Ouvrir `prof.html`, se connecter, puis Tests > « Créer les huit tests de départ » et Membres > « Créer le groupe ».
10. Base anonyme > Importer : choisir `base-l3-2025-anonyme.csv`. Ne pas déposer ce fichier sur GitHub.

## Données

Aucun nom n'est demandé. Un participant est un numéro dans un groupe, et son QR contient un code secret. Si vous tenez à part une liste qui relie noms et numéros, les données ne sont plus anonymes mais pseudonymes : gardez cette liste hors de l'appli.
