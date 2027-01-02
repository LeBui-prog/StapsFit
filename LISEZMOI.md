# STAPS Fit : mise en ligne

Même principe que STAPS Polar : des pages sur GitHub Pages et une base Firebase.

| Fichier | Usage |
|---|---|
| `prof.html` | Groupes, membres, Teams, QR codes, protocoles, base anonyme |
| `individuel.html` | Ouvert par le QR code d'un participant |
| `team.html` | Ouvert par le QR code d'une Team |
| `index.html` | Accueil : liens vers les trois applis |
| `geste.html` | Ouvert par le code QR des fiches de test : animation d'un test, sans connexion (`geste.html#saut`, `geste.html#nav`…) |
| `demo.html` | Démonstration des trois applis, données fictives |

`config.js` est déjà relié au projet Firebase StapsFit (`stapsfit-e8d81`). Google Analytics n'est pas utilisé.

## Mettre en ligne

1. Sur GitHub, créer un **nouveau dépôt public**, ici `StapsFit`, séparé de celui de STAPS Polar.
2. Dans ce dépôt : Add file > Upload files. Y glisser **le contenu** de ce dossier (fichiers et sous-dossiers `fiches`, `icons`, `lib`), puis Commit changes.
3. Settings > Pages : Source « Deploy from a branch », branche `main`, dossier `/ (root)`, puis Save. Attendre une à deux minutes.
4. Console Firebase > Authentication > Paramètres > Domaines autorisés : ajouter `lebui-prog.github.io`.
5. Ouvrir `https://lebui-prog.github.io/StapsFit/prof.html` et se connecter avec le compte enseignant. Si la page indique que le compte n'est pas déclaré enseignant, elle affiche l'identifiant à donner au document de la collection `teachers` dans Firestore.
6. Tests > « Créer les tests de départ », puis Membres > « Créer le groupe ».
7. Base de données > Importer : choisir `base-l3-2025-anonyme.csv`. Ne pas déposer ce fichier sur GitHub.

## Repartir d'un autre projet Firebase

1. Créer le projet, activer Authentication « Adresse e-mail/Mot de passe » et créer le compte enseignant.
2. Créer la base Firestore dans une région européenne, coller `firestore.rules` dans Règles, puis publier.
3. Créer la collection `teachers` avec un document dont l'identifiant est l'UID du compte enseignant.
4. Ajouter une application Web et reporter sa configuration dans `config.js`.

## Données

L'enseignant peut saisir les noms et prénoms dans Membres. Ils sont rangés à part (collection « names »), lisibles par lui et par le participant concerné, et n'entrent jamais dans la base anonyme ni dans l'export. Un nom ne s'affiche dans les records des autres applis que si le participant l'accepte dans Profil. Dès que des noms sont saisis, les données du groupe ne sont plus anonymes mais nominatives : informez les participants et supprimez-les quand elles ne servent plus. Le code lisible (G2F2025E1) identifie un participant sans donner accès à ses données ; seul le QR, secret, ouvre son appli.

## Barèmes et records

Le bilan propose deux populations. « Population générale » : Ortega et al. (2023), FitBack, 18 ans, reprise par l'ONAPS (navette, saut, handgrip) ; Tomkinson et al. (2018), Eurofit, 17 ans (souplesse, reprise par l'ONAPS, et flamant) ; Davis et al. (2000) (sprint 30 m). Sources retrouvées par correspondance des valeurs. « Population STAPS » : Grille d'interprétation des résultats Staps de Reims, barème provisoire calculé sur la base L3 2025 en cinq parts à peu près égales (fichier `reference.js`), modifiable dans Prof > Tests.

Assis-debout et marche de 6 minutes (batterie « ONAPS adulte ») : une seule grille, fournie par l'enseignant, dont la source n'est pas retrouvée. Batteries « ONAPS adolescents » (navette, saut, handgrip, sit and reach ; fiches outils ONAPS 2023, par âge), « Aptitudes physiques 6ème » (navette, saut, sprint 30 m) et « Aptitudes physiques 2nde » (navette, saut, sprint 50 m ; Éduscol 2026) : Prof > Tests affiche la grille de la batterie choisie, ou toutes les grilles du test sans batterie choisie. Ces trois grilles sont dans `reference.js`.

Batterie « CNOSF adultes » (équilibre sur une jambe, flexion du tronc debout, handgrip assis, assis-debout, marche de 6 minutes) : test d'évaluation de la condition physique, commission médicale du CNOSF, 2012, par tranche d'âge (`CP_CNOSF` dans `reference.js`). Assis-debout et marche : une seule valeur par indice dans le document, un niveau est atteint à partir de sa valeur. Base déjà en service : Prof > Tests > CNOSF adultes > « Ajouter l'équilibre sur une jambe, la flexion du tronc et le handgrip assis ».

Base déjà en service : Prof > Tests > « Ajouter l'assis-debout et la marche de 6 minutes ».

La fiche des seuils (Prof > Tests > « Seuils des niveaux ») s'affiche et s'imprime en A4, avec la source sous chaque tableau. Si un seuil est modifié, elle indique « Seuils saisis par l'enseignant » à la place de la source.

Un résultat qui prend la place d'un autre sur le podium attend la validation de l'enseignant dans Prof > Records avant d'apparaître dans les autres applis.

## Fin de séance

Prof > Résultats : l'interrupteur d'un groupe passe ses applis individuelle et Team en consultation uniquement ; il se rouvre au même endroit. Le blocage est appliqué à l'écran et par la base, à condition d'avoir publié la dernière version de `firestore.rules`. Un résultat saisi sans réseau dans les 12 heures avant la fermeture est encore accepté au retour du réseau.

## Teams constituées par les étudiants

Publier d'abord `firestore.rules` (console Firebase > Firestore > Règles). Prof > Teams : l'interrupteur ouvre la constitution pour une année. Chaque iPad scanne le QR de l'appli Team vierge, toujours le même. Les étudiants choisissent leur groupe et leurs membres, puis valident ; l'enseignant peut toujours modifier, déplacer, renommer ou supprimer. Tant que l'interrupteur est activé, les noms de l'année choisie sont lisibles avec ce QR : le désactiver une fois les Teams faites. Prof > Teams > « Remettre les iPad en mode vierge » ramène les iPad des Teams affichées au choix du groupe : les Teams faites par les étudiants sont dissoutes, celles de l'enseignant sont gardées avec le même QR, tous les résultats sont conservés.

## Importer des groupes avec leurs résultats

Prof > Membres > « Importer des groupes avec leurs résultats » : fichier CSV, une ligne par participant, avec les colonnes `annee`, `groupe`, `nom`, `prenom`, `genre` (F ou G), puis une colonne par test, au nom exact du test. Un « ? » après une valeur la met à vérifier. « Retirer cet import » efface ces groupes et leurs résultats sans toucher à la base anonyme. Ce fichier contient des noms : ne jamais le déposer sur GitHub.

## Installation sur iPhone

Dans Safari et sur iPhone, `individuel.html` et `team.html` ne déclarent pas de manifeste : l'icône ajoutée à l'écran d'accueil doit ouvrir l'adresse affichée, avec le code du QR (après le « # »). Fonctionnement confirmé sur iPhone.

## Évaluation

Publier d'abord `firestore.rules`. Prof > Questionnaires : importer `questionnaires-condition-physique.json` (possible seulement quand la liste est vide), consulter, modifier et organiser les questions. Prof > Résultats > Évaluation : activer l'interrupteur d'un groupe. Les questionnaires s'ouvrent ensemble et sont répartis entre les membres de chaque Team ; constituer les Teams avant d'ouvrir. L'ordre des questions et des réponses change d'un étudiant à l'autre. Désactiver l'interrupteur ferme l'évaluation et affiche à chacun sa note et la correction.

**Ne jamais déposer le fichier des questionnaires sur GitHub : il contient les bonnes réponses.**
