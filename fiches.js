// Consignes des fiches de poste (UFR STAPS Reims), utilisées pour créer les tests de départ.
// Ensuite, les textes se modifient dans l'appli Prof > Tests. mode : hands = moyenne des deux mains, loss = pertes d'équilibre en 1 minute.
window.CP_FICHES = {
  nav: { tr: 1, u: 'paliers', but: "Faire le plus grand nombre d'allers-retours possible entre les deux lignes de plots.",
    roles: "Rotation : coureur, puis juge trajet, puis secrétaire.",
    place: "Deux lignes de plots espacées de 20 mètres. Les plots rouges indiquent le retard maximal autorisé. Coureur et secrétaire au départ, juge trajet en face.",
    cons: "• Augmentez votre vitesse petit à petit grâce au signal sonore. À chaque bip, vous devez arriver au niveau des lignes de plots.",
    stop: "• Il ne faut arriver ni trop longtemps avant le bip, ni trop longtemps après le bip, pour valider chaque trajet.\n• Le test s'arrête quand vous n'arrivez plus à aller aussi vite que les bips (2 retards consécutifs).",
    rem: "Valider le palier uniquement si le coureur est en train de courir au moment de l'annonce audio. Palier 1 à 8,5 km/h, puis 0,5 km/h de plus à chaque palier." },
  saut: { tr: 3, but: 'Sauter pour aller le plus loin possible.',
    roles: "• Sauteur : s'engage pour réaliser la meilleure performance possible en respectant les consignes.\n• Juge appel : s'assure que la performance est réalisée dans le respect des consignes.\n• Secrétaire : note la performance.",
    cons: "• Positionnez-vous juste derrière la ligne, pieds au même niveau, écartés de la largeur des épaules.\n• Pliez les jambes et sautez pour décoller et atterrir pieds joints, en vous aidant des bras (mouvement de balancier).",
    stop: 'Le sauteur reste immobile à la réception et ne touche pas le sol avec ses mains.',
    rem: "La mesure du saut s'effectue entre la ligne et l'arrière du talon le plus proche de cette ligne." },
  grip: { tr: 4, mode: 'hands', but: 'Serrer le dynamomètre le plus fort possible.',
    roles: "• Athlète : s'engage pour réaliser la meilleure performance possible au regard de ses capacités.\n• Juge position : s'assure que la performance est réalisée dans le respect des consignes.\n• Secrétaire : note la performance.",
    cons: "• Tenez-vous debout, pieds écartés de la largeur du bassin, et restez bien droit.\n• Tenez le dynamomètre dans la main, bras tendu le long du corps, paume de main orientée vers vous.\n• Le dynamomètre ne doit pas être en contact avec le corps.\n• Alternez les bras à chaque essai en commençant par la main dominante.\n• Tenez 3 secondes au maximum en conservant la position initiale.",
    stop: 'La position debout, bras tendu le long du corps, est conservée le temps du serrage (maximum 3 secondes).',
    rem: "Vérifier que l'appareil est réglé sur KG avant de démarrer le test. Le résultat est la moyenne du meilleur essai de chaque main." },
  smbt: { tr: 3, but: 'Envoyer le médecine-ball le plus loin possible.',
    roles: 'Rotation : lanceur, puis juge mesure, puis juge position.',
    place: 'Lanceur contre le mur, juge position à sa hauteur, juge mesure le long de la zone.',
    cons: "• Asseyez-vous dos contre le mur, les jambes tendues en contact avec le sol et le médecine-ball au niveau de la poitrine, bras fléchis.\n• Tendez les bras pour lancer le médecine-ball en conservant le bassin et les jambes en contact avec le sol.",
    rem: "Avant le 1er essai, le lanceur réalise une première tentative qui permet au juge mesure de se positionner." },
  v30: { tr: 3, but: 'Courir pour aller le plus vite possible.',
    cons: "• Positionnez-vous debout, pieds décalés, pied avant juste derrière la ligne (1re porte).\n• Le chronomètre démarre dès que vous franchissez la 1re porte. Il s'arrête quand vous franchissez la 2e (arrivée).\n• Ne ralentissez pas avant le passage de la 2e porte." },
  sit: { tr: 3, but: 'Pousser le curseur le plus loin possible.',
    roles: 'Rotation : athlète, puis juge position, puis secrétaire.',
    cons: "• Asseyez-vous sur le sol, sans chaussures, plantes de pieds collées contre la boîte, jambes tendues (les deux genoux doivent être verrouillés et collés au sol).\n• Paumes de mains vers le bas, les mains l'une sur l'autre.\n• Réalisez le mouvement sans à-coups.\n• Maintenez la position maximale 2 à 3 secondes.",
    rem: "La valeur correspondant à l'emplacement des pieds est 0. Les valeurs les plus proches de l'athlète sont négatives, les plus éloignées sont positives." },
  fla: { tr: 1, u: 'pertes', mode: 'loss', but: "Tenir en équilibre sur la poutre avec le moins d'interruptions possible en 1 minute.",
    roles: 'Rotation : flamant, puis assistant position, puis chronomètre.',
    cons: "• Sans chaussures, placez un pied sur la poutre, une main en appui sur l'assistant de position, et saisissez votre pied avec la main : c'est la position « flamant ».\n• Le chronomètre démarre lorsque vous lâchez l'assistant de position.",
    stop: "À chaque perte d'équilibre (pied qui touche le sol ou main qui laisse échapper le pied), le chronomètre est arrêté.",
    rem: "Le chronomètre reprend après remise en position « flamant »." },
  tm6: { tr: 1, but: 'Parcourir en marchant la plus grande distance possible en 6 minutes.',
    roles: "• Athlète : marche 6 minutes à vitesse régulière.\n• Opérateur Consignes : lit les consignes, annonce le temps écoulé et le temps restant, surveille l'apparition de signes anormaux.\n• Opérateur Mesure : chronomètre, compte les allers-retours complets et relève la position à la fin avec la tablette.",
    cons: "• Marchez pendant 6 minutes en allers-retours entre les deux plots, espacés de 30 mètres.\n• Marchez à une vitesse régulière, qui vous permet de parcourir la plus grande distance possible.\n• Passez derrière les plots sans vous arrêter, puis repartez en ligne droite.\n• Vous pouvez ralentir, et même vous arrêter si nécessaire, mais il est préférable de continuer à marcher, même lentement.\n• Au signal de fin, arrêtez-vous et restez sur place.",
    stop: "• Arrêt immédiat en cas de douleur à la poitrine, d'étourdissements, de palpitations ou d'essoufflement anormal.\n• Distance = allers-retours complets (60 m chacun) + mètres parcourus depuis le dernier passage au plot de départ.",
    rem: "Repos assis de 5 minutes avant le test. Un seul participant à la fois, sans encouragement. Fréquence cardiaque et saturation : au repos, à la fin, puis 1 et 2 minutes après. Perception de l'effort (Borg, 1 à 10) : à la fin." },
  ass: { tr: 1, u: 'levers', but: 'Réaliser le plus grand nombre de levers possible en 30 secondes.',
    roles: "• Athlète : se lève et se rassoit le plus de fois possible en 30 secondes.\n• Opérateur Consignes : lit les consignes, donne le signal et vérifie que les bras restent croisés.\n• Opérateur Mesure : chronomètre 30 secondes et compte les levers corrects avec la tablette.",
    cons: "• Asseyez-vous au milieu de la chaise, le dos droit, les pieds à plat sur le sol.\n• Croisez les bras au niveau des poignets, mains posées sur la poitrine pendant toute la durée du test.\n• Au signal, levez-vous, redressé et genoux tendus, puis rasseyez-vous dans la position initiale.\n• Réalisez le maximum de levers pendant 30 secondes.",
    stop: "• Seuls les levers réalisés correctement comptent : bras croisés au niveau des poignets, mains sur la poitrine.\n• Si plus d'un demi-lever est réalisé à la trentième seconde, il est comptabilisé.",
    rem: "Chaise avec dossier, sans accoudoirs, contre un mur ou maintenue immobile. Ne donner aucun encouragement. Arrêter le test en cas de douleur, notamment à la poitrine." }
};
// 3/4 de terrain : mêmes consignes que le sprint 30 mètres, sur 22 mètres (demande de l'enseignant)
window.CP_FICHES.terrain = { cons: window.CP_FICHES.v30.cons, src: 'Consignes du sprint 30 mètres, sur 22 mètres' };

// Sprint 50 mètres (batterie 2nde) : sur le modèle du sprint 30 mètres ; une course, comme dans le guide de passation
window.CP_FICHES.v50 = { tr: 1, but: window.CP_FICHES.v30.but, cons: window.CP_FICHES.v30.cons, src: 'Consignes du sprint 30 mètres, sur 50 mètres' };

// Textes de départ de la navette avant la séparation des règles de validation : remplacés à la lecture s'ils n'ont pas été modifiés
window.CP_ANCIEN = {"place":"Deux lignes de plots espacées de 20 mètres. Les plots rouges indiquent le retard maximal autorisé.","cons":"• Augmentez votre vitesse petit à petit grâce au signal sonore. À chaque bip, vous devez arriver au niveau des lignes de plots.\n• Il ne faut arriver ni trop longtemps avant le bip, ni trop longtemps après le bip, pour valider chaque aller-retour.","stop":"Le test s'arrête quand vous n'arrivez plus à aller aussi vite que les bips (2 retards consécutifs)."};

window.CP_FICHES.eq1 = { tr: 2, u: 's', but: "Tenir en équilibre sur une jambe le plus longtemps possible, 60 secondes au maximum.", roles: "• Athlète : s'engage pour réaliser la meilleure performance possible au regard de ses capacités.\n• Opérateur Consignes : s'assure du respect des consignes grâce à la fiche.\n• Opérateur Mesure : chronomètre avec la tablette.", cons: "• Tenez-vous sur une jambe, les yeux ouverts. Choisissez la jambe qui vous convient le mieux.\n• Placez le talon de l'autre pied contre la face interne du genou de la jambe d'appui.\n• Gardez les bras relâchés de chaque côté du corps.\n• Tenez le plus longtemps possible, jusqu'à 60 secondes. Deux essais sont possibles.", stop: "• Le chrono démarre dès que la position est correcte.\n• Il s'arrête dès que vous bougez ou que le pied quitte le genou.", src: 'CNOSF (2012)' };
window.CP_FICHES.flx = { tr: 1, but: "Descendre les mains le plus bas possible, jambes tendues.", roles: "• Athlète : s'engage pour réaliser la meilleure performance possible au regard de ses capacités.\n• Opérateur Consignes : s'assure du respect des consignes grâce à la fiche.\n• Opérateur Mesure : relève sur la tablette le point le plus bas atteint.", cons: "• Tenez-vous debout, jambes tendues.\n• Fléchissez le tronc vers l'avant et amenez les mains le plus bas possible.\n• Descendez progressivement, sans secousse et sans plier les jambes.", stop: "• Le résultat est le point le plus bas atteint par les mains, jambes tendues.", src: 'CNOSF (2012)' };
window.CP_FICHES.gra = { tr: 4, mode: 'hands', but: 'Serrer le dynamomètre le plus fort possible, en position assise.', roles: "• Athlète : s'engage pour réaliser la meilleure performance possible au regard de ses capacités.\n• Opérateur Consignes : s'assure du respect des consignes grâce à la fiche.\n• Opérateur Mesure : reporte chaque performance de serrage sur la tablette.", cons: "• Asseyez-vous sur une chaise.\n• Posez l'avant-bras du côté testé sur la cuisse, paume de la main vers le haut.\n• Gardez le bras et le coude en contact avec le corps.\n• Au signal, serrez le dynamomètre le plus fort possible.\n• Réalisez deux essais par main, en alternant.", stop: "• L'avant-bras reste posé sur la cuisse, le bras et le coude contre le corps.\n• Le résultat est la moyenne du meilleur essai de chaque main, à 0,5 kg près.", src: 'CNOSF (2012)' };
