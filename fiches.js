// Consignes des fiches de poste (UFR STAPS Reims), utilisées pour créer les tests de départ.
// Ensuite, les textes se modifient dans l'appli Prof > Tests. mode : hands = moyenne des deux mains, loss = pertes d'équilibre en 1 minute.
window.CP_FICHES = {
  nav: { tr: 1, u: 'paliers', but: "Faire le plus grand nombre d'allers-retours possible entre les deux lignes de plots.",
    roles: "Rotation : coureur, puis juge trajet, puis secrétaire.",
    place: "Deux lignes de plots espacées de 20 mètres. Les plots rouges indiquent le retard maximal autorisé.",
    cons: "• Augmentez votre vitesse petit à petit grâce au signal sonore. À chaque bip, vous devez arriver au niveau des lignes de plots.",
    stop: "• Il ne faut arriver ni trop longtemps avant le bip, ni trop longtemps après le bip, pour valider chaque trajet.\n• Le test s'arrête quand vous n'arrivez plus à aller aussi vite que les bips (2 retards consécutifs).",
    rem: "Valider le palier uniquement si le coureur est en train de courir au moment de l'annonce audio. Palier 1 à 8,5 km/h, puis 0,5 km/h de plus à chaque palier.",
    imgs: [{ u: 'fiches/nav-1.png', a: 'Couloir de 20 mètres : coureur et secrétaire au départ, juge trajet en face' }] },
  saut: { tr: 3, but: 'Sauter pour aller le plus loin possible.',
    roles: "• Sauteur : s'engage pour réaliser la meilleure performance possible en respectant les consignes.\n• Juge appel : s'assure que la performance est réalisée dans le respect des consignes.\n• Secrétaire : note la performance.",
    cons: "• Positionnez-vous juste derrière la ligne, pieds au même niveau, écartés de la largeur des épaules.\n• Pliez les jambes et sautez pour décoller et atterrir pieds joints, en vous aidant des bras (mouvement de balancier).",
    stop: 'Le sauteur reste immobile à la réception et ne touche pas le sol avec ses mains.',
    rem: "La mesure du saut s'effectue entre la ligne et l'arrière du talon le plus proche de cette ligne.",
    imgs: [{ u: 'fiches/saut-2.png', a: 'Distance retenue : de la ligne de départ au talon le plus proche' }] },
  grip: { tr: 4, mode: 'hands', but: 'Serrer le dynamomètre le plus fort possible.',
    roles: "• Athlète : s'engage pour réaliser la meilleure performance possible au regard de ses capacités.\n• Juge position : s'assure que la performance est réalisée dans le respect des consignes.\n• Secrétaire : note la performance.",
    cons: "• Tenez-vous debout, pieds écartés de la largeur du bassin, et restez bien droit.\n• Tenez le dynamomètre dans la main, bras tendu le long du corps, paume de main orientée vers vous.\n• Le dynamomètre ne doit pas être en contact avec le corps.\n• Alternez les bras à chaque essai en commençant par la main dominante.\n• Tenez 3 secondes au maximum en conservant la position initiale.",
    stop: 'La position debout, bras tendu le long du corps, est conservée le temps du serrage (maximum 3 secondes).',
    rem: "Vérifier que l'appareil est réglé sur KG avant de démarrer le test. Le résultat est la moyenne du meilleur essai de chaque main.",
    imgs: [{ u: 'fiches/grip-1.png', a: 'Dynamomètre : repère « espace phalange intermédiaire » sur la poignée' }] },
  smbt: { tr: 3, but: 'Envoyer le médecine-ball le plus loin possible.',
    roles: 'Rotation : lanceur, puis juge mesure, puis juge position.',
    cons: "• Asseyez-vous dos contre le mur, les jambes tendues en contact avec le sol et le médecine-ball au niveau de la poitrine, bras fléchis.\n• Tendez les bras pour lancer le médecine-ball en conservant le bassin et les jambes en contact avec le sol.",
    rem: "Avant le 1er essai, le lanceur réalise une première tentative qui permet au juge mesure de se positionner.",
    imgs: [{ u: 'fiches/smbt-1.png', a: 'Lanceur contre le mur, juge position à sa hauteur, juge mesure le long de la zone' }] },
  v30: { tr: 3, but: 'Courir pour aller le plus vite possible.',
    cons: "• Positionnez-vous debout, pieds décalés, pied avant juste derrière la ligne (1re porte).\n• Le chronomètre démarre dès que vous franchissez la 1re porte. Il s'arrête quand vous franchissez la 2e (arrivée).\n• Ne ralentissez pas avant le passage de la 2e porte.",
    imgs: [{ u: 'fiches/v30-1.png', a: 'Départ, pleine vitesse, arrivée, puis zone de ralentissement' }] },
  sit: { tr: 3, but: 'Pousser le curseur le plus loin possible.',
    roles: 'Rotation : athlète, puis juge position, puis secrétaire.',
    cons: "• Asseyez-vous sur le sol, sans chaussures, plantes de pieds collées contre la boîte, jambes tendues (les deux genoux doivent être verrouillés et collés au sol).\n• Paumes de mains vers le bas, les mains l'une sur l'autre.\n• Réalisez le mouvement sans à-coups.\n• Maintenez la position maximale 2 à 3 secondes.",
    rem: "La valeur correspondant à l'emplacement des pieds est 0. Les valeurs les plus proches de l'athlète sont négatives, les plus éloignées sont positives.",
    imgs: [{ u: 'fiches/sit-2.png', a: "Zéro au niveau des pieds, valeurs négatives côté athlète, positives au-delà" }] },
  fla: { tr: 1, u: 'pertes', mode: 'loss', but: "Tenir en équilibre sur la poutre avec le moins d'interruptions possible en 1 minute.",
    roles: 'Rotation : flamant, puis assistant position, puis chronomètre.',
    cons: "• Sans chaussures, placez un pied sur la poutre, une main en appui sur l'assistant de position, et saisissez votre pied avec la main : c'est la position « flamant ».\n• Le chronomètre démarre lorsque vous lâchez l'assistant de position.",
    stop: "À chaque perte d'équilibre (pied qui touche le sol ou main qui laisse échapper le pied), le chronomètre est arrêté.",
    rem: "Le chronomètre reprend après remise en position « flamant ».",
    imgs: [{ u: 'fiches/fla-2.png', a: 'Position « flamant » sur la poutre' }] }
};
// 3/4 de terrain : mêmes consignes que le sprint 30 mètres, sur 22 mètres (demande de l'enseignant)
window.CP_FICHES.terrain = { cons: window.CP_FICHES.v30.cons, src: 'Consignes du sprint 30 mètres, sur 22 mètres' };

// Textes de départ de la navette avant la séparation des règles de validation : remplacés à la lecture s'ils n'ont pas été modifiés
window.CP_ANCIEN = {"cons":"• Augmentez votre vitesse petit à petit grâce au signal sonore. À chaque bip, vous devez arriver au niveau des lignes de plots.\n• Il ne faut arriver ni trop longtemps avant le bip, ni trop longtemps après le bip, pour valider chaque aller-retour.","stop":"Le test s'arrête quand vous n'arrivez plus à aller aussi vite que les bips (2 retards consécutifs)."};
