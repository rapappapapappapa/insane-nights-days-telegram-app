  # Changelog

Toutes les modifications notables du projet sont documentées par semaine.

---

## Semaine du 14 au 18 décembre 2026

### Ajouté (profils publics — contact pro et avis organisateur)
- Bouton **« Contact pro · Envoyer une demande »** sur les profils publics DJ, organisateur et lieu. Le message part en notification (une demande par jour) et n’apparaît que sur le profil concerné. `POST /api/contact-requests`.
- Avis organisateur : note après une soirée terminée (billet scanné, lieu qui a accueilli, ou DJ qui a joué). Moyenne et liste sur le profil public, et ligne « Noter l'organisateur » sur l'écran de notation. Table `BookerRating` (migration `20261211100000_booker_rating`).

### Ajouté (collectifs — photo des membres)
- Bureau, bénévoles et DJs hors NOX : photo depuis **Membres du collectif** (toucher l’avatar ou l’icône appareil photo). Un DJ déjà sur NOX garde la photo de son profil. Migration `20261217110000_team_photo_notification_profile`.

### Corrigé (serveur — démarrage Railway)
- Le déploiement plantait au lancement : le client Prisma n’était pas généré dans l’image (`@prisma/client did not initialize yet`). `prisma generate` s’exécute maintenant avant les scripts et `npm start`.
- Le schéma déclarait deux fois `Ticket.bookerRatings`, ce qui faisait échouer `prisma generate` (`P1012`). Le doublon est retiré.

### Modifié (notifications — selon le profil actif)
- Une demande de collaboration n’apparaît que lorsque le compte est sur le **profil lieu**. L’ouvrir depuis un autre profil ne la marque plus comme lue. Le push n’ouvre les demandes que si le profil actif est le lieu.

## Semaine du 8 au 11 décembre 2026

### Ajouté (collectifs — galerie des adhérents)
- Section **« Adhérents »** sur le profil public d’un collectif : photo et pseudo des membres actifs **qui ont accepté d’y apparaître** (toucher ouvre leur profil Communauté). Personne n’y figure par défaut.
- Chaque membre choisit : interrupteur « Apparaître dans la galerie des adhérents » dans **Mes adhésions**, ou bouton « Apparaître dans la galerie » / « Me retirer de la galerie » directement sur le profil du collectif.
- Colonne `CollectifMembership.showOnProfile` (migration `20261204120000_collectif_member_gallery`), route `PUT /api/user/me/collectif-memberships/:id/visibility`, champ `memberGallery` dans `GET /api/booker/:id/public`.

### Modifié (lieux — centre de notifications unique)
- Les lieux utilisent désormais le **même centre de notifications** que la communauté : demandes de collaboration, interactions et notifications système dans un seul écran, avec un filtre **« Demandes »**. L’ancien écran séparé « Notifications lieu » est supprimé (la cloche du tableau de bord ouvre le centre unique).
- Quand un organisateur ajoute un lieu à son événement, le lieu reçoit une **notification et un push** « Nouvelle demande de collaboration » ; toucher le push ouvre les demandes en attente.

## Semaine du 1 au 4 décembre 2026

### Ajouté (collectifs — membres, bouton Adhérer, médias)
- Bouton **« Adhérer au collectif »** dans l’en-tête du profil public (« Membre du collectif » une fois membre) : ouvre une fenêtre avec les formules HelloAsso. La carte d’adhésion n’est plus affichée en dessous du profil.
- Section **« Membres du collectif »** (onglet À propos) : Bureau, DJs du collectif, Bénévoles, avec photo, nom, rôle et « +N » au-delà de 4 ; les DJs présents sur NOX ouvrent leur profil. Carte **« Rejoindre l’aventure »** avec « Nous contacter » (Instagram, sinon site web).
- Nouvel écran **Membres du collectif** (profil public › bouton du même nom) : ajout par groupe, recherche des DJs NOX, nom libre et rôle, retrait. Table `CollectifTeamMember` (migration `20261204110000_collectif_team`), routes `GET/POST/DELETE /api/booker/me/collectif-team`.
- **Médias** : les photos publiées dans le fil par l’organisateur remplissent l’onglet Médias et la bande « Médias récents » de l’onglet À propos.

### Modifié (profil public organisateur — maquette `Nox_Orga_Profil_Public`)
- `GET /api/booker/:id/public` renvoie les vrais compteurs : followers, abonnements, événements publiés, **adhérents** pour un collectif, ainsi que les soirées à venir et passées (avec le lieu), la ville et la date d’arrivée sur NOX. L’onglet Événements ne dépend plus de la liste générale (qui ne contenait que les soirées à venir de tout le monde) : fini « Aucun événement » avec un compteur à 18.
- Statistiques façon maquette : Followers, Adhérents (collectifs), Abonnements, Événements organisés ; la note n’apparaît que s’il y en a une. Les profils publics affichent « 0 » au lieu de « — » pour un compteur à zéro.
- Nouveaux champs **Présentation**, **Site web** et **Instagram** (tableau de bord › Profil) : la présentation s’affiche sous le nom avec « Voir plus » et dans la citation de l’onglet À propos, le site et Instagram sont cliquables. Migration `20261204100000_booker_public_profile`.

### Ajouté (collectifs — diagnostic HelloAsso)
- `GET /api/health` indique `helloAssoConfigured` et l’API utilisée (`sandbox` ou `production`).
- `GET /api/collectifs/:bookerId/adhesion` (sans connexion) : formules HelloAsso d’un collectif, avec `formError` si le formulaire n’a pas pu être lu (clés refusées, lien faux…).

### Modifié (mobile — hub lieu)
- Le hub lieu reprend la carte de `Dashboard_lieu_pro` : followers, événements accueillis, note. Les statistiques tiennent sur une ligne (accueillis, places, note, demandes), sans pourcentages inventés. Le lieu ne crée toujours pas d’événement : cet outil de la maquette n’est pas ajouté.
- `GET /api/user/venue/profile` renvoie `followersCount` et `averageRatingGlobal`.

---

## Semaine du 24 au 27 novembre 2026

### Modifié (collectifs — adhésions gérées sur HelloAsso)
- Le collectif ne saisit plus de nom ni de prix d’adhésion dans NOX : il colle le **lien de son formulaire d’adhésion HelloAsso**. NOX lit les formules (libellé, prix, description) et les affiche sur le profil public, avec un aperçu dans les réglages.
- « Adhérer sur HelloAsso » ouvre la page HelloAsso du collectif. Au retour, ou avec « J’ai déjà adhéré · vérifier », NOX retrouve l’adhésion payée avec l’email du compte et active le badge « Membre » (formule, date de fin selon la validité du formulaire). Le webhook HelloAsso déclenche la même vérification.
- Suppression de l’ancien paiement par checkout HelloAsso à prix fixé dans NOX et de l’adhésion gratuite activée directement par NOX.
- Migration `20261127100000_collectif_helloasso_form_banner` : `UserBooker.helloAssoAdhesionFormSlug`, `CollectifMembership.tierLabel`.

### Ajouté (organisateurs — photo de couverture)
- Tableau de bord organisateur › Profil : choix d’une **photo de couverture** (format 16:9), affichée en haut du profil public. `POST /api/booker/profile/upload-image?type=banner`, colonne `UserBooker.bannerImage`, renvoyée par `GET /api/booker/:id/public`.

### Modifié (communauté — suggestions d’organisateurs)
- Accueil Communauté : « Suggestions collectifs & orgas » affiche les collectifs, agences et indépendants (collectifs en premier), avec leur type en clair. L’onglet Découvrir correspondant devient « Orgas ». Le profil public affiche « Agence » / « Indépendant » au lieu de `AGENCY` / `INDEPENDENT`.

### Ajouté (revente — relance des remboursements vendeur)
- `retryFailedResaleRefunds` (cron, au plus toutes les 30 min) : reprend les ventes dont le remboursement du vendeur a échoué, ou est resté « pending » plus de 15 min après un arrêt du serveur. Vérifie d’abord chez Stripe qu’aucun remboursement n’existe déjà pour l’annonce (pas de double remboursement), sinon retente avec une nouvelle clé d’idempotence. En cas de réussite, le vendeur reçoit « Remboursement effectué ».
- Après 48 h d’échec : `refundStatus = manual` et email d’alerte (`ADMIN_ALERT_EMAIL`, défaut `support@nox.world`) avec l’annonce, le vendeur, le paiement Stripe et le montant à rembourser à la main.

### Ajouté (communauté — écran « Mes adhésions »)
- Nouvel écran **`MyMembershipsPage`** (route `myMemberships`), ouvert depuis le bouton « Mes adhésions aux collectifs » de l’Aperçu du profil Communauté : collectifs dont on est membre, « Membre jusqu’au … » ou « Expirée le … », ouverture du profil du collectif au toucher, lien vers Découvrir › Collectifs si aucune adhésion. S’appuie sur `GET /api/user/me/collectif-memberships`.

### Corrigé (événements — jour enregistré à la création)
- `POST` création d’événement : la date reçue (instant ISO avec l’heure où le sélecteur a été ouvert) est ramenée au **jour choisi à Paris**, stocké à minuit UTC (`normalizeEventDate`). Un événement créé vers minuit ne glisse plus au jour précédent. Corrige aussi les téléphones sans la dernière OTA.

### Modifié (outillage — OTA locale plus légère)
- `metro.config.js` : variable `METRO_MAX_WORKERS` (ex. `1`) pour limiter les processus Metro pendant `eas update` et éviter de saturer la RAM d’un PC modeste. Sans la variable, rien ne change.

### Corrigé (organisateurs — type « Collectif »)
- Le profil organisateur (tableau de bord → Profil) ne proposait que Indépendant / Agence / Lieu : un organisateur déjà inscrit ne pouvait pas devenir « Collectif ». Résultat : aucune « Suggestion collectifs » sur l’accueil Communauté ni dans Découvrir, et adhésions impossibles. Option **Collectif** ajoutée.
- `GET /api/bookers/public?bookerType=` ignore la casse.

### Ajouté (docs — parcours de test nov.)
- **`docs/mobile/PARCOURS_TEST_NOV.md`** : parcours sur téléphone des nouveautés oct.–nov. (bouton NOX, Prévus, page d’achat, détail billet, transfert, revente, jour J, notifications, adhésions, hubs pro) avec comptes et événements de test à préparer et format de remontée des bugs.

### Ajouté (billets — email de confirmation avec QR code)
- Email « Billet confirmé » (`utils/ticketEmail.js`) : soirée, date et heure, lieu, nombre de billets, montant payé (ou « Gratuit ») et QR code de chaque billet intégré au mail (10 max par mail). Envoyé à l’achat (gratuit ou Stripe), à l’achat en revente, et au destinataire d’un transfert (« Billet reçu », sans montant).
- Un seul email par paiement : il part avec la première création de la notification « Billet confirmé » (webhook Stripe et confirmation app ne doublonnent pas).
- Le mail rappelle que le code n’est plus valable après un transfert ou une revente ; le code à jour reste dans l’app. CGV mises à jour en conséquence.
- `mailer.js` : prise en charge des images intégrées (`contentId`, Resend et SMTP).
- **Inactif tant que `RESEND_API_KEY` et `RESEND_FROM` (ou `SMTP_*`) ne sont pas définis sur Railway.**

### Corrigé (serveur — statut des événements le jour J)
- Le cron calculait « En cours » / « Terminé » à ±1 h du champ `date`, qui porte en fait l’heure où l’organisateur a ouvert le sélecteur de date : une soirée pouvait passer « Terminé » l’après-midi même (vente fermée, revente fermée, disparition de « Prévus », note ouverte trop tôt). Le créneau est maintenant le jour de l’événement + `time` (« 19:30 », « 19h30 », « 23h ») à l’heure de Paris, pendant `durationHours` (6 h par défaut) : à venir jusqu’au début, en cours pendant la soirée, terminé ensuite (`utils/eventSchedule.js`, tests `eventSchedule.test.js`).
- Le Wallet lit aussi les heures au format « 19h30 » pour la date du pass.

### Modifié (légal & stores — CGV transfert et revente)
- **CGV** (app `LegalPage` + `server/public/legal/cgv.html`) : nouvelles sections « Transfert à un autre membre » et « Revente via NOX » (acheteur d’origine seulement, prix d’achat sans majoration, QR désactivé pendant la vente, remboursement du vendeur, retrait automatique au début de la soirée, remboursement intégral en cas de conflit). Les billets arrivent dans l’onglet Billets (et non par email). Mise à jour datée du 26 novembre 2026.
- **`store-metadata/`** : descriptions App Store / Play Store et notes de version mentionnent transfert, revente, Prévus et notifications.
- `npm run store:check:node` : tout est OK, seul reste l’avertissement sur le bundle `com.insanenightsdays.mobile` à passer en `com.nox.mobile` avant la sortie publique.

### Modifié (mobile — écran d’achat)
- **`EventCheckoutSection`** : tarifs en lignes à bouton radio (nom, places restantes ou « Complet », fenêtre de vente, lieux couverts, prix à droite), y compris quand il n’y a qu’un tarif ; ligne « Total · 1 billet » ; phrase d’aide neutre (plus en orange façon alerte) adaptée au nombre de tarifs ; sous le bouton, « Coche les CGV pour activer le paiement » tant que la case n’est pas cochée ; annonces de revente au même format avec un bouton « Acheter ».

### Corrigé (billets — revente)
- Soirée commencée sans acheteur : l’annonce est retirée automatiquement, le billet redevient valable (nouveau QR) et le vendeur reçoit « Revente clôturée ». Avant, il restait bloqué « en revente » et refusé au scan.
- Les vendeurs d’un billet en revente reçoivent les annulations et changements d’horaire, gardent la soirée dans leur agenda, et ne reçoivent plus « Prends ta place » la veille.
- Le nombre de places restantes affiché compte aussi les billets scannés et en revente (comme le contrôle à l’achat).

### Modifié (mobile — hubs DJ et organisateur)
- Le hub DJ reprend la carte de `Dashboard_DJ_Pro` : followers, événements, note. Les prochains bookings affichent l’affiche de l’événement. Les statistiques tiennent sur une ligne, sans pourcentages inventés.
- Le hub organisateur aligne le lien « Voir plus » et la même rangée de statistiques sur `Dashboard_Orga_Pro`.
- `GET /api/user/dj/profile` renvoie `followersCount`. `GET /api/dj/bookings` et `GET /api/venue/bookings` renvoient `eventImage`.

### Modifié (docs — écarts maquettes à jour)
- **`ECARTS_FIGMA_VS_APP.md`**, **`MANQUES_APP.md`**, **`DESIGN_FIGMA_REFERENCE.md`** : rattrapage oct.–nov. (pack local `docs/mobile/design-figma/` 01–21, mur/Prévus/billets/feed lieu/Wallet préparés). Source de vérité code : `nox-mobile/screens/`.

### Modifié (mobile — détail billet, maquette 21)
- **`TicketDetailPage`** : ordre et libellés des actions alignés sur la planche 21 (Agenda → Transférer le billet → Revendre le billet), icônes mises à jour ; Wallet / Voir l’événement / Noter conservés ensuite.

### Modifié (mobile — checkout)
- **`EventCheckoutSection`** : titre « Acheter des billets » + phrase d’aide sous le bloc paiement (écran encore sans planche HD dédiée).

---

## Semaine du 17 au 20 novembre 2026

### Corrigé (mobile — bouton NOX sur les pages événement)
- Le bouton rond NOX ne cache plus « Acheter des billets » (détail événement Communauté) ni le bloc « Payer » (page d’achat) : ces pages réservent en bas la hauteur du bouton et la zone sûre de l’écran (`useNoxRadialNavClearance`).

### Ajouté (billets — Apple Wallet / Google Wallet, préparation)
- Serveur : `GET /api/tickets/:ticketId/wallet` renvoie les liens disponibles. Apple : `.pkpass` signé (`passkit-generator`) servi par `GET /api/wallet/apple/:ticketId.pkpass` avec un lien signé valable 10 min, ouvert dans Safari. Google : lien « Enregistrer dans Google Wallet » (JWT RS256, événement et billet créés à l’enregistrement). Images du pass dans `server/assets/wallet`.
- Inactif tant que les certificats Apple (`APPLE_PASS_*`, `APPLE_WWDR_CERT`) ou le compte émetteur Google (`GOOGLE_WALLET_*`) ne sont pas fournis (voir `env.example.txt`). L’identifiant du pass inclut la fin du QR : après un transfert ou une revente, le nouveau détenteur ajoute un nouveau pass, l’ancien n’est plus accepté au scan.
- Mobile : action « Ajouter à Apple Wallet » / « Ajouter à Google Wallet » sur le détail d’un billet valide, affichée seulement si le serveur est configuré. Pas de module natif : livrable par OTA.

### Ajouté (collectifs — adhésions HelloAsso, préparation)
- Réglages d’adhésion sur `UserBooker` (slug HelloAsso, nom, prix, ouverture) et table `CollectifMembership` (migration `20261119110000_collectif_membership`). Routes : réglages et adhérents du collectif (`/api/booker/me/collectif-settings`, `/collectif-members`), offre et adhésion (`/api/collectifs/:bookerId/membership`, `/join`), vérification au retour (`/memberships/:id/sync`, `/helloasso/return`), webhook `/api/webhooks/helloasso` et `/api/user/me/collectif-memberships`.
- Client HelloAsso v5 (`utils/helloAsso.js` : jeton client, checkout, lecture du checkout) inactif tant que `HELLOASSO_ENABLED` et les identifiants ne sont pas fournis (voir `env.example.txt`). Les adhésions gratuites marchent déjà ; les payantes affichent « Adhésions bientôt disponibles ». Le paiement est revérifié auprès de HelloAsso avant activation (webhooks non signés). Adhésion valable un an, notification « Tu es membre de … ».
- Mobile : bloc « Rejoindre le collectif » (ou « Membre jusqu’au … ») sur le profil public d’un collectif, paiement HelloAsso dans le navigateur intégré, et écran « Adhésions du collectif » (réglages + liste des adhérents) pour l’organisateur.

### Ajouté (billets — revente via NOX)
- Nouvelle table `TicketResale` et colonne `Payment.resaleId` (migration `20261119100000_ticket_resale`). Un billet payant, jamais scanné, d’un événement à venir, peut être remis en vente au prix payé par son acheteur d’origine (pas les billets reçus par transfert). Pendant la vente, il passe au statut `on_resale` avec un nouveau QR, refusé au scan.
- Achat : `GET /api/events/:eventId/resale`, `POST /api/resale/:resaleId/intent` (annonce réservée 15 min), `POST /api/resale/confirm` et branche dédiée du webhook Stripe. Le billet passe à l’acheteur avec un nouveau QR, et le vendeur est remboursé du même montant sur son paiement d’origine (remboursement Stripe partiel, sans Stripe Connect). Si l’annonce a été vendue entre-temps, l’acheteur est remboursé en entier. Notifications « Billet revendu », « Billet confirmé » et « Billet déjà revendu ».
- Mobile : « Revendre mon billet » et « Retirer de la revente » sur le détail du billet, badge « En revente » à la place du QR, et bloc « Billets en revente » sous le paiement de la page événement.

### Corrigé (billets — quotas par tarif)
- Les quotas d’un tarif comptent aussi les billets scannés et ceux en revente. Avant, un billet scanné libérait une place du quota.


### Ajouté (profil communauté — onglet « Prévus »)
- Sur son propre profil, l’onglet Events › Prévus liste les soirées à venir marquées « Intéressé » (sans billet), triées par date, avec accès à l’événement et un bouton vers l’agenda. Il remplace le message « disponible prochainement ».

---

## Semaine du 3 au 6 novembre 2026

### Ajouté (billets — transfert à un ami)
- Route `POST /api/tickets/:ticketId/transfer` : un billet valide, jamais scanné, d’un événement non terminé passe gratuitement sur le compte d’un profil Communauté. Il reçoit un nouveau QR code, l’ancien ne passe plus à l’entrée. Le destinataire reçoit une notification « Billet reçu » (avec push), l’expéditeur une confirmation dans l’onglet Événements.
- Mobile : action « Transférer à un ami » sur le détail du billet, avec une feuille de recherche par pseudo et une confirmation avant l’envoi. Pas de revente pour l’instant.

### Ajouté (notifications — Événements et Système)
- Nouvelle table `AppNotification` (migration `20261106100000_app_notification`) et route `GET /api/notifications/app`. Le compteur de non-lues, « marquer lu » et « tout marquer lu » couvrent aussi ces notifications.
- Déclencheurs : billet confirmé (gratuit, webhook Stripe, confirmation), rappel la veille à partir de 10 h pour les détenteurs et les « Intéressé », invitation à noter le lendemain pour les billets scannés, horaire ou adresse modifiés par l’organisateur, événement supprimé, bienvenue pour les comptes de moins de 30 jours. Chaque envoi est dédoublonné et part aussi en push.
- Mobile : les onglets Événements et Système de l’écran Notifications affichent ces messages (image de l’événement, titre, texte). Le toucher ouvre l’événement ou les billets ; le toucher d’un push ouvre l’événement concerné.

### Modifié (profils — publications au format du fil)
- Les murs de profil (DJ, organisateur, lieu, mon mur) affichent les publications avec les mêmes cartes que le fil : photo en plein fond ou fond NOX pour un texte seul, repost avec l’auteur d’origine, encadré J’aime / commentaires / repost. Les cartes ont des coins arrondis pour suivre les marges du profil.
- Toucher une publication du mur ouvre le mode scroll sur les posts de ce profil. Les commentaires s’ouvrent dans la même feuille basse que sur le fil.
- Le mode scroll est désormais un composant partagé (`FeedScrollMode`) entre le fil et les profils.

### Modifié (lieux — Feed)
- La page Feed d’un lieu affiche ses vraies publications au format du fil, avec le bouton « Nouvelle publication », à la place des cartes tirées des réservations.

---

## Semaine du 27 au 30 octobre 2026

### Ajouté (design — communauté)
- Sept maquettes communauté sont dans `docs/mobile/design-figma/` (15 à 21) : accueil et fil, agenda, billets, publication, notifications, historique d’achat, détail de billet. Le catalogue est dans `docs/mobile/DESIGN_FIGMA_REFERENCE.md`. L’accueil envoyé en double n’est gardé qu’une fois.

### Ajouté (communauté — agenda et « Intéressé »)
- Un membre peut marquer un événement « Intéressé » avec le cœur de la fiche événement. Nouvelle table `EventInterest` (migration `20261029100000_event_interest`), routes `POST`/`DELETE /api/events/:eventId/interest`, et indicateur `interested` sur la fiche et le fil.
- Nouvel écran Agenda (maquette 16), ouvert depuis l’entrée Agenda de la navigation radiale communauté : calendrier mensuel (point plein = billet, anneau = intéressé), onglets Participant / Intéressé, cartes vers la fiche. Données via `GET /api/user/me/agenda`.

### Ajouté (communauté — fil visuel et mode scroll)
- Les publications du fil prennent le format plein cadre de la maquette 15 : photo en fond, auteur et badge de rôle en haut (avec « Repost • ville • date » pour un repost), encadré bas avec l’auteur d’origine du repost, le texte et les actions J’aime / commentaires / repost. Un post sans photo s’affiche sur un fond NOX avec le texte mis en avant.
- Nouveau mode scroll (maquette 18), ouvert par le bouton « Scroll » à côté de Découverte / Abonnements ou en touchant une publication : une publication ou un événement par écran, défilement vertical page par page, barre J’aime / commentaires / reposts en bas.
- Les commentaires s’ouvrent dans une feuille en bas de l’écran, dans les deux modes. Le fil renvoie désormais `repostsCount`.
- Correctif : l’ouverture du fil plantait (« Cannot read property 'length' of null ») car la feuille de commentaires, fermée, lisait une liste encore vide.

### Modifié (billets — wallet et détail du billet)
- La page Billets suit les maquettes 17 et 20 : cartes avec affiche, pastille de date, badge ACTIF ou PASSÉ, date et adresse, puces de genre, encadré de tarif et aperçu du QR. L’historique indique si le billet n’a pas été scanné ou invite à noter la soirée.
- Nouvel écran de détail du billet (maquette 21) : bannière, informations, tarif, QR avec « Voir le QR code en plein écran », lignes Ajouter à mon agenda / Voir l’événement / Noter, et menu « … » pour retirer le billet. Remplace l’ancienne modale QR.  
- `GET /api/user/me/tickets` renvoie aussi `eventImage` et `eventAddress`.

### Modifié (notifications — maquette 19)
- Barre de filtres Toutes / Interactions / Événements / Système, et nouvelles lignes : avatar de l’auteur, nom en gras, extrait du post, date « 5 août à 17:05 », photo du post en fond à droite et pastille ronde du type (repost, cœur, commentaire, suivi, mention) avec point non lu. Les points restent visibles pendant la consultation.
- Les notifications renvoient le nom d’affichage et l’avatar du profil actif de l’auteur (`actor.displayName`, `actor.avatar`).

### Modifié (accueil communauté — maquette 15)
- Les événements du fil s’affichent en plein cadre : affiche en fond, badge ÉVÉNEMENT, titre, date et adresse, prix, cœur « Intéressé » (relié à l’agenda) et bouton de partage.
- Puces Découverte / Abonnements au style de la maquette, anneau bleu autour des avatars, photos des publications plus grandes (format 4:5).

---

## Semaine du 22 au 23 octobre 2026

### Ajouté (événements — parcours sur plusieurs lieux)
- À l'étape « Où ? », **Ajouter un lieu** crée un parcours : la soirée commence dans un lieu puis continue dans un autre. Chaque lieu a ses horaires d'arrivée et de départ (répartis automatiquement, modifiables), sans chevauchement.
- Chaque lieu reçoit sa demande, son chat et son contrat. Le PDF affiche son adresse et son créneau. Un lieu secondaire peut accepter, signer, gérer son staff et être noté.
- Un DJ est rattaché au lieu où tombe son créneau. Son contrat, ses réservations et son chat affichent ce lieu, et la signature attend le contrat de ce lieu.
- La fiche événement, le fil, les billets et le dashboard organisateur montrent le parcours, avec un chat et un paiement par lieu.
- Un billet vaut pour toute la soirée : il est scanné une fois par lieu (`Ticket.scannedVenueIds`) et reste actif jusqu'à la dernière étape.
- Migration `20261023100000_event_multi_venue_slots` (appliquée au déploiement Railway). Avec un seul lieu, rien ne change.

### Modifié (création d'événement — dates de vente des tarifs)
- Début et fin de vente se choisissent avec un sélecteur de date (effaçable) au lieu d'une saisie JJ/MM/AAAA. Pas de date passée, et la vente ne peut pas dépasser le jour de l'événement (bloqué aussi à la création et côté serveur).

### Modifié (création d'événement — DJs par lieu)
- En parcours, l'étape DJ est rangée par lieu : « + Ajouter un DJ à … » sous chaque lieu, et les horaires des DJs sont répartis dans le créneau de leur lieu. Continuer reste bloqué tant qu'un lieu n'a aucun DJ (le serveur le refuse aussi).
- Un même DJ peut jouer dans plusieurs lieux. Il garde une seule invitation et un seul contrat, qui liste ses passages (`EventDj.sets`, migration `20261023120000_event_dj_sets`).
- Bandeau « Sélection multi-DJ · modal intégré » retiré.

### Ajouté (billetterie — tarifs par lieu du parcours)
- En parcours multi-lieux, le prix de la place devient le **pass soirée** (tous les lieux). Chaque autre tarif a une ligne **Valable pour** : toute la soirée, ou seulement certains lieux (ex. « Première partie », « After »).
- À l'achat, chaque tarif indique ses lieux. Le billet ne liste que ses lieux, et le scan le refuse ailleurs (« Ce billet n'est pas valable pour … »). Si un lieu du tarif est remplacé, le billet redevient valable partout.

### Corrigé (notes — participants)
- Noter un DJ ou un lieu exige maintenant un billet **scanné** à l'entrée (avant, c'était l'inverse : un billet scanné ne pouvait plus noter). En parcours multi-lieux, on ne note que les lieux où le billet a été scanné. Les billets passés non scannés l'indiquent au lieu de proposer « Noter ».

### Corrigé (contrats — lieu)
- Le contrat d'un lieu affichait le lieu principal de l'événement au lieu du sien.

### Modifié (mobile — formulaire de contrat)
- Le brouillon et la contre-proposition (lieu, DJ, prestataire) sont rangés en cartes : accord, montant, horaire, matériel, cadre. Les champs et les montants restent les mêmes.

### Modifié (mobile — création d'événement)
- L'assistant organisateur reprend le gabarit NOX : barre de progression, une carte par question, barre fixe Retour / Continuer. Le brouillon s'efface depuis une puce. L'étape détails est rangée en Affiche, Billets et Matériel. Le récap ressemble à une carte d'événement. La logique (validation, brouillon, création) ne change pas.
- Continuer indique en une phrase ce qui manque. Les autres tarifs et le matériel sont repliés. La flèche du haut revient à l'étape précédente, et ne quitte l'assistant que depuis la date. Le récap résume les prix fermes en une ligne. La version d'avant est sur la branche `sauvegarde/wizard-creation-avant-intuitif`.
- Retour en bas de l'assistant retiré : seule la flèche du header recule (ou quitte à l'étape date).

### Corrigé (mobile — changement de profil)
- Si `GET /api/user/profiles` échoue, l’écran ne propose plus de **créer** des profils déjà existants. Il affiche le message du serveur et **Réessayer**.

### Modifié (lieu — chat et accueil)
- **Chat lieu** : le texte des bulles revient à la ligne (largeur bornée), au lieu de dépasser.
- **Accueil lieu** : barre Accueil / + / Profil retirée. Le bouton NX est au même niveau que les autres profils.

### Modifié (dashboards pro — destinations réelles)
- **Organisateur** : tuile Statistiques retirée (les chiffres restent sur le hub). Booking, Lieux, Contrats et Paiements ouvrent **Mes événements** avec un bandeau qui dit quoi faire sur la fiche.
- **Lieu** : chaque tuile ouvre son écran (dispos, planning, demandes, profil, médias, mur, staff, scanner, avis, réglages). Plus de raccourcis vers le mauvais écran.
- **Prestataire** : accueil en grille (Profil / Prestations), retour au hub. Un chat push ouvre directement les prestations.
- **Profil public lieu** : `initialTab` (ex. avis) est pris en compte.

---

## Semaine du 13 au 15 octobre 2026

### Corrigé (mobile — cache au changement de profil)
- Après un basculement de rôle réussi, tout le cache GET du compte est vidé. Les listes (billets, paiements, profil, notifications) repartent du serveur au lieu de resservir une réponse vieille de quelques minutes.

### Corrigé (mobile — échec réseau explicite)
- Une coupure réseau lève `NetworkUnreachableError`. Ce n’est plus une réponse vide, que les écrans prenaient pour « rien à afficher ».
- Au démarrage, si le serveur est injoignable, la session déjà enregistrée sur le téléphone est conservée. Un jeton refusé par le serveur déconnecte toujours.

### Corrigé (mobile — photo du fil)
- L’image choisie dans la galerie envoie le nom et le type fournis par le sélecteur. Une adresse Android `content://` sans extension ne devient plus un nom de fichier invalide.

### Modifié (mobile — menus)
- L’arc et le tiroir partagent les mêmes mots : Accueil, Agenda, Billets, Profil. Le raccourci communauté n’affiche plus « Home » ni « Tickets ».
- Le tiroir est rangé en Mon rôle, Outils, Découvrir, Plus. Le rôle actif en haut ouvre le changement de rôle. Côté organisateur, l’entrée staff ne s’appelle plus « Mes amis ».
- L’arc DJ et organisateur se termine par Profil, comme le lieu et la communauté. Les notifications restent dans le tiroir.

### Modifié (mobile — discussion DJ)
- Dans le chat privé DJ, les messages s’affichent tout de suite. Le contrat est un bouton avec son état (brouillon, envoyé, signé…) et le détail s’ouvre seulement au toucher.

### Modifié (mobile — menus)
- Le tiroir affiche chaque entrée en carte, avec l’écran en cours surligné. Les libellés de l’arc NX sont plus grands et plus lisibles.

### Modifié (mobile — saisie du chat DJ)
- Le champ de message monte avec le clavier. Tant que le clavier est ouvert, la place du bouton NX n’est plus réservée en dessous.

### Corrigé (mobile — fermeture du chat DJ)
- La croix remasque la discussion sans retirer ses vues, comme dans la version qui ne plantait pas. Une fois fermée, la liste n’est plus reconstruite et le rafraîchissement des messages s’arrête. Les messages partent en quittant l’écran.

---

## Semaine du 5 au 9 octobre 2026

### Corrigé (auth — email obligatoire)
- Plus de « Continuer sans valider ». Tant que le code email n’est pas saisi, l’app reste sur l’écran de vérification.
- Le serveur ne renvoie plus le code dans la réponse, même si l’envoi échoue.

### Corrigé (mobile — retour Stripe, cache comptes, relances)
- PaymentSheet revient sur `com.insanenightsdays.mobile://stripe-redirect`, le schéma déclaré dans l’app. Android peut rouvrir Nox après une authentification bancaire.
- Le cache GET est séparé par compte (empreinte du jeton) et vidé à la déconnexion.
- Les relances automatiques ne concernent plus que les lectures. Un achat ou une création n’est pas renvoyé si la réponse réseau se perd.

### Corrigé (auth — choix de rôle bloqué après validation email)
- Après le code email, l’inscription reprend le **rôle déjà choisi** (formulaire de profil), au lieu de réafficher « Choisis ton rôle ».
- Le rôle est mémorisé : les redirections vers la vérif email ne l’effacent plus.
- Compte déjà connecté sans profil : un rôle ouvre le formulaire de profil, plus l’écran login qui renvoyait aussitôt ici.

### Corrigé (auth — formulaire inscription sans rôle retiré)
- `LoginPage` n’affiche plus le formulaire générique « Rejoins le réseau ». L’inscription n’existe qu’après un rôle (`nextScreen`).

### Corrigé (auth — créer un compte depuis la connexion)
- Lien « Créer un compte » sous le login (après « J’ai déjà un compte ») ouvre le **choix de rôle**, plus un formulaire sans type de profil.

### Corrigé (auth — skip vérif email bouclait sur le splash)
- Sans profil actif, « Continuer sans valider » et le splash connecté mènent au **choix de rôle** (`accountType`), plus à une boucle splash → onboarding → splash.

### Corrigé (auth — vérif email sans mailer)
- Envoi OTP : le code est **persisté avant** l’email ; si Resend/SMTP absent ou en échec → plus de mur 500, message clair + `debugCode` si mailer non configuré, et invitation à « Continuer sans valider ».
- Écran `authVerifyEmail` : hint visible quand aucun email n’arrive.

---

## Semaine du 29 septembre au 2 octobre 2026

### Nettoyé (low — API, wallet, UX Stripe, docs)
- Client : retrait `WALLET_CONNECT` / `connectWallet` ; fallback API documenté (`EXPO_PUBLIC_API_BASE` → Railway).
- Commentaire filtres Community Home mis à jour (déjà implémentés).
- Message Stripe contrats (web) aligné sur billets : utiliser l’app iOS/Android + cartes test.
- Docs API : wallet = **410**.

### Sécurisé (suite — QR, sold, bootstrap, Yousign, nav)
- QR billets : **24 hex** (tous chemins buy / Stripe).
- Suppression ticket : **décrémente `sold`** (place libérée).
- Intent Stripe : codes `USE_FREE_BUY` / `AMOUNT_BELOW_STRIPE_MIN` (0 € ou ≥ 0,50 €).
- Bootstrap admin : comparaison **timing-safe** + verrouillage dès qu’un ADMIN existe (`ADMIN_BOOTSTRAP_ALLOW` pour forcer).
- Webhook Yousign : refuse sans secret en **production**.
- Arc NX **PRESTATAIRE** : plus de « Mes posts » / `ownWall`.

### Sécurisé (Stripe billets + auth + PII)
- **Achat payant** : plus de bypass « sans paiement » ; mobile → PaymentSheet Stripe (clés `sk_test_` / `pk_test_` OK) ; `POST /api/tickets/buy` réservé aux **0 €**, capacité atomique.
- **Wallet** `POST /api/wallet/connect` : désactivé (410).
- **OAuth** Google/Apple : plus d’auto-lien sur un email déjà inscrit sans provider lié.
- **`GET /api/user/:userId`** public : plus d’email ni détail billets.
- Contrats **PENDING_PAYMENT** : marquage manuel `PAID` refusé → Stripe obligatoire.

### Sécurisé (billets QR + scan lieux + race scan)
- **`GET /api/tickets/:ticketId/qr`** : auth JWT + ownership (plus de QR public via `ticketId`).
- **Scan** : lieux acceptés (`Event.venueId` / `EventVenue` ACCEPTED) autorisés comme booker/staff ; lecture staff idem.
- Scan **atomique** (`updateMany` si `status ≠ used`) contre double entrée concurrente.
- Notif feed **PRESTATAIRE** : plus de route vers `ownWall` (écran incompatible) → liste notifications.
- Client `getTicketQR(token, ticketId)` ; docs staff/API alignées.

### Modifié (mobile — hubs pro alignés Communauté + fil réservé)
- **Headers hubs** DJ / Orga / Lieu : avatar **48**, cloche **40** (carte comme Communauté), greeting **18** — harmonisé avec `communityHome`.
- **Fil social** : lecture du fil réservée au profil **COMMUNITY** ; `proHome` redirige vers le hub du rôle.
- Accueil BOOKER / PRESTATAIRE → dashboards ; drawer « Fil pro » retiré.
- **Pro peuvent toujours publier** (`createFeedPost`) ; nouvel écran **`ownWall`** (« Mes publications ») pour voir posts + réponses ; notif commentaire/like → mur avec surbrillance ; arc NX « Mes posts ».

---

## Semaine du 22 au 25 septembre 2026

### Sécurisé (scan billets + stockage)
- **Serveur** : `SCAN_TICKET_ALLOW_ANY_DAY` **strict par défaut** (plus d’auto-`true` sur Railway si la var est absente) ; comparaison du secret test en **timing-safe**.
- **Mobile** : bandeau test scan **masqué par défaut** (`EXPO_PUBLIC_SHOW_SCAN_TEST_UI=true` pour staging) ; purge du flag AsyncStorage si UI masquée ; push token local via **SecureStore**.
- Docs / `env.example` alignés.

### Corrigé (mobile — retour sélection DJ/lieu + hub Orga)
- Retour **`selectDj` / `selectVenue`** vers `bookerDashboard` : ouvre **Mes événements** (`highlightEventId` + détection `selectedDjId`/`selectedVenueId`/`action`), aligné sur prestataire.
- Hub Orga : Booking / Lieux mènent à **Mes événements** (choix explicite de l’event) au lieu d’auto-sélectionner le 1er à venir.
- **`selectVenue`** : barre de recherche comme DJ / prestataire.
- **`registerCommunity`** : plus de re-saisie email / naissance si déjà sur le compte ; **`BookerProfile`** sync `initialTab` ; bio prestataire via `inputStyle`.

### Modifié (mobile — backlog adaptables sans maquette HD)
- **`registerCommunity` / `registerPrestataire`** : même shell **`RegisterRoleFormShell`** que DJ/Booker/Venue (étape 2, résumé compte, `NoxInput` / CTA « Activer mon profil… »).
- **`createFeedPost`**, **`eventStaff`**, **`scanTicket`**, **`selectDj` / `selectVenue` / `selectPrestataire`**, **`communityProfileEdit` / `venueProfileEdit`**, **`communityFriends` / `bookerFriends`**, **`switchProfile`** : skin tokens NOX (`NoxScreenHeader`, `NoxInput`/`NoxButton`/`NoxText`/`NoxCard`, SafeArea) — logique API inchangée.
- **Wizard booker** : étapes 1–5 en `NoxText` / `NoxButton` (shell déjà `NoxProDashboardHeader`).
- **Hub Orga** : hints honnêtes — Booking/Lieux/Contrats/Paiements → Mes événements ; Avis → profil public ; Communication → feed.

### Modifié (mobile — édition profils & amis NOX)
- **`CommunityProfileEditPage`** / **`VenueProfileEditPage`** : skin NOX (`SafeAreaView`, `StatusBar` light, `NoxScreenHeader`, `NoxInput`, `NoxButton`, `NoxText`) — logique API inchangée.
- **`CommunityFriendsPage`** / **`BookerFriendsPage`** : même shell + `NoxSearchBar` / `NoxTabs` (amis communauté) — recherche, demandes et listes conservées.

### Modifié (mobile — création post feed NOX)
- **`createFeedPost`** : écran skinné tokens NOX (`NoxScreenHeader`, `NoxInput`, `NoxButton`, `NoxText`, SafeArea) ; logique API / validation inchangée.

### Modifié (mobile — staff événement & scan billets NOX)
- **`EventStaffPage`** / **`ScanTicketPage`** : skin NOX (`SafeAreaView`, `NoxScreenHeader`, `NoxButton`, `NoxText`, `NoxCard`, tokens) aligné sur `LieuxScannerPage`.
- Logique métier inchangée (liste staff, amis, API, QR, toggle test hors jour) ; torche ajoutée sur le scan comme lieux.

### Modifié (mobile — listes sélection wizard NOX)
- **`selectDj` / `selectVenue` / `selectPrestataire`** : shell NOX (`SafeAreaView`, `NoxScreenHeader`, `NoxCard`, `NoxText`) ; recherche via `NoxInput` ; chips note DJ alignées Discover ; logique / params de navigation inchangés.

### Modifié (mobile — onglets profils publics Figma)
- **Artiste** : Feed + signature ; Événements (chips Tous/À venir/Passés, featured + grille, strip passés, CTA notifs) ; Médias (Photos/Vidéos) ; Avis (score + distribution réelle).
- **Orga** : mêmes onglets skinés ; events via feed public filtré `bookerId` si dispo ; Médias / Avis empty states honnêtes (pas d’API).
- Composants : **`PublicProfileFilterChips`**, **`PublicProfileSignature`**.

### Manques Figma / API (profils publics — suite)
- Sets audio / playlists / filtres Sets·Reels·Studio (artiste) : pas d’API → omis.
- Médias / avis organisateur : toujours non exposés côté API.

### Manques Figma / API (hub Orga — suite)
- Écrans dédiés Booking / Lieux / Contrats / Paiements / Avis : toujours absents — tuiles redirigées vers surfaces existantes avec hints clarifiés.

---

## Semaine du 15 au 19 septembre 2026

### Modifié (mobile — profils publics Figma)
- Shell commun **`PublicProfileHero`** + **`PublicProfileTabs`** + **`PublicProfileEventCarousel`** (À propos / Feed / Événements / Médias / Avis).
- **`djProfile`** : hero Figma, onglet **À propos** par défaut (highlights streaming, events, détails, médias), Feed / Events / Médias / Avis dédiés ; mode sélection DJ conservé.
- **`bookerProfile`** / **`venueProfile`** : même shell ; Suivre + partage ; sections absentes d’API laissées honnêtes (pas de faux adhérents / visiteurs).

### Manques Figma / API (profils publics)
- Followers / suivis / adhérents collectif / visiteurs an : absents ou partiels → affichage `—` ou omis.
- CTA « Adhérer au collectif » (Orga) : pas d’API → non implémenté (Suivre conservé).
- Médias / avis organisateur : non exposés sur le profil public booker.

---

## Semaine du 8 au 11 septembre 2026

### Modifié (mobile — dashboard Lieu Figma)
- **`lieuxDashboard` accueil** : layout **`Dashboard_lieu_pro`** — salutation + avatar + cloche, carte hero lieu (« Voir mon profil »), grille **Mes outils** (10 tuiles Figma), carrousel **prochains événements**, bloc **Statistiques** (données réelles).
- **Footer** : `NoxLieuxBottomNav` inchangée (pas la barre 5 items Figma).
- Mapping outils : dispos / events / demandes / profil / médias / `createFeedPost` / settings.

### Manques Figma / API (dashboard Lieu)
- Followers / vues profil / tendances « +X% » : pas encore exposés côté API home venue.
- Sections Finances / Documents / Espaces dédiées : redirigées vers surfaces existantes.

### Modifié (mobile — dashboard Organisateur Figma)
- **`bookerDashboard` accueil** : layout **`Dashboard_Orga_Pro`** — salutation + avatar + cloche, carte hero organisateur (« Voir mon profil »), grille **Mes outils** (10 tuiles Figma), carrousel **prochains événements** (statut Publié/Brouillon), bloc **Statistiques** (données réelles).
- **Footer** : inchangé (nav radiale / logo NOX).
- Mapping outils : créer event → wizard ; communication → `createFeedPost` ; booking/lieux/contrats/paiements → Mes événements (choix event) ; avis → profil public ; paramètres → profil.

### Manques Figma / API (dashboard Orga)
- Note moyenne organisateur, CA / tendances « +X% » : pas encore exposés côté API home booker.
- Sections dédiées Booking / Lieux / Contrats / Paiements / Avis : redirigées vers surfaces existantes en attendant des écrans dédiés.

### Corrigé (auth — parcours inscription rôle)
- Clarifie le flux **2 étapes** : choix du rôle → **compte NOX** (étape 1) → **profil métier** (étape 2), sans impression de « recréer un compte ».
- **`LoginPage`** : titres / CTA adaptés au rôle (« Continuer — profil ensuite »).
- **`registerDj` / `registerBooker` / `registerVenue`** : résumé du compte déjà créé ; plus de re-saisie email / pseudo / naissance ; CTA « Activer mon profil… ».
- **`registerCommunity`** + OTP : copy alignée étape 2.
- **API** : `sanitizeUser` expose `birthDate` pour préremplir le profil.

### Modifié (mobile — dashboard DJ Figma)
- **`djDashboard` accueil** : layout **`Dashboard_DJ_Pro`** — salutation + avatar + cloche, carte hero profil (« Voir mon profil »), grille **Mes outils**, carrousel **Prochains événements** (bookings acceptés), bloc **Statistiques** (données réelles, sans faux %).
- **Footer** : inchangé (nav radiale / logo NOX) — pas la barre 5 items de la maquette.
- **`useDjBookings`** : charge aussi les bookings sur l’accueil hub.

### Manques Figma / API (dashboard DJ)
- Followers / vues profil / tendances « +X% » : pas encore exposés côté API home DJ.
- Images d’événements sur les cards hub : fallback icône si pas d’URL booking.

---

## Semaine du 1 au 4 septembre 2026

### Modifié (mobile — inscriptions rôle Figma)
- **`registerDj` / `registerBooker` / `registerVenue`** : shell commun **`RegisterRoleFormShell`** (safe area, header retour, titre Sign Up, **`NoxInput` / `NoxButton`**).
- **`CityAutocomplete`** : tokens NOX (bordure, fond, suggestions).
- Pas de planche HD dédiée par rôle — inspiré **`AUTH / Sign Up`** (`03-onboarding-auth-splash`).

### Manques Figma (inscriptions)
- Aucune maquette « Compte DJ / Orga / Lieu / Communauté / Prestataire » distincte du Sign Up global (shell commun OK depuis sem. 22–25).
- **`registerCommunity`** / **`registerPrestataire`** : skinnés (sem. 22–25) — plus legacy.

### Modifié (mobile — checkout billet Figma)
- **`eventDetail` (`checkoutOnly`)** : récap + section paiement dans une **`NoxCard`**, libellés FR (« Paiement », « Payer X€ », hint Stripe).
- **Composant** : `EventCheckoutSection.js` (tiers, CGV, CTA) — réutilisé sur fiche événement et mode checkout.
- **`purchaseSuccess`** : écran confirmation NOX (`NoxCard`, icône Ionicons, détails montant/quantité).
- **`purchases`** : historique d’achat NOX (`NoxScreenHeader`, cartes `NoxCard`, statuts colorés).

### Manques Figma (checkout — pas de maquette HD dédiée)
- Pas d’écran **`eventCheckout`** séparé dans Figma : flow sur `eventDetail` checkout + confirmation inspirée wallet.
- Sélecteur quantité multi-billets, réductions/promo codes : non maquettés.

### Modifié (mobile — Booker Figma, phase 1)
- **`bookerDashboard`** : hub accueil en **grille 2×N** (Profil / Mes événements / Créer un event), comme le dashboard DJ — plus d’onglets horizontaux legacy.
- **`bookerEventDashboard`** : header **`NoxProDashboardHeader`**, stepper et hints aux tokens NOX.
- **Composant** : `BookerDashboardHomeSection.js`.

### Manques Figma (Booker — pas de maquette HD)
- Écrans **wizard** (étapes 1–5) : shell NOX sur le header/stepper ; formulaires internes encore en styles legacy.
- **Liste événements / chat / contrats** booker : polish tokens à poursuivre (`BookerDashboardPage.styles.js`).

---

## Semaine du 25 au 28 août 2026

### Corrigé (mobile — dashboards pro, safe area)
- **`NoxProDashboardHeader`** : flèche retour respecte la **safe area** (`useSafeAreaInsets`) + zone tactile élargie — DJ, Booker et Prestataire.

### Modifié (Lieux — polish publication & profil)
- **`NoxRadialNav`** (rôle VENUE) : slot **Publier** (`createFeedPost`) à la place des notifs radial (cloche sur le dashboard lieu conservée).
- **`VenueProfilePage`** : avatar `profileImage`, compteurs abonnés / publications, mur **Publications** après la section Médias, retour plus cliquable, capacité `maxCapacity` ou `capacity`.
- **`CommunityOnboardingPage`** : abonnement aux **lieux** sélectionnés à la fin de l’onboarding (comme pour les DJs).
- **`GET /api/venues/public`** : expose `postsCount` et `followersCount` (agrégation Prisma).

### Ajouté (outillage)
- **`npm run store:check:node`** : vérification pré-store sous Windows (sans bash).

### Ajouté (Lieux — publication feed + abonnements)
- **Prisma** : `FeedPost.venueId` + modèle **`FollowVenue`** (migration `20260827140000_feed_post_venue_follow`).
- **API** : création / upload image de posts pour profil **VENUE** ; `POST|DELETE /api/follow/venue/:venueId` ; `GET /api/follow/status?venueId=` ; `GET /api/venue/:venueId/public` ; fil Abonnements et mur (`/api/feed/wall?venueId=`) incluent les lieux.
- **Mobile** : FAB Lieux **Publier** → `createFeedPost` ; `CreateFeedPostPage` accepte VENUE ; badge Lieu sur `NoxFeedPostCard` ; **Suivre** + mur publications sur `VenueProfilePage`.

### Modifié (DJ — hub dashboard en grille)
- **`DjDashboardPage`** : accueil en **grille 2×N** (gros carrés + icônes Ionicons) ; navigation par section avec retour au hub ; deep links `openSection` / bookings conservés.

### Modifié (DJ — accueil dashboard, sans fil)
- Accueil profil **DJ** = **`djDashboard`** (plus `proHome`), arc NX et drawer adaptés ; notifs feed → **Notifications** (fil via profil Communauté).

---

## Semaine du 17 au 23 août 2026

### Corrigé (mobile — dashboard DJ crash)
- **`DjDashboardPage`** : import `useEffect` manquant (écran « Property useEffect doesn't exist »).

### Corrigé (serveur — amis / invitations événements)
- **`eventGroupController`** : import de `getMyCommunityId` depuis `communityController` (erreur « getMyCommunityId is not defined » à l’ouverture de la liste d’amis).

### Ajouté (onboarding — guide au 1er lancement)
- **`TutorialPage`** + **`tutorialStorage`** : le guide NOX s’affiche **une fois** après la première connexion (skip ou fin → marqué vu, retour à l’accueil du rôle). Toujours accessible via le drawer.

### Corrigé (notifs feed — deep link vers le post)
- **`CommunityFeedStream`** : consomme `highlightPostId` et `openComments` (depuis **`NotificationsPage`** / `communityNotificationRouting`) — bascule sur le Fil, scroll vers le post, surbrillance temporaire, ouverture des commentaires si besoin.
- **`CommunityHomePage`** / **`ProHomePage`** : transmettent les `routeParams` de notif au fil.

### Corrigé (UX — erreurs réseau homogènes)
- **`networkErrors.js`** : helpers `isNetworkFailure` / `resolveApiErrorMessage`.
- **`useFeedList`** / **`CommunityFeedStream`** : écran d’erreur + Réessayer sur le fil.
- **`CommunityHomePage`** (Recommandations) : message + Réessayer si l’API discovery est injoignable.
- **`LoginPage`** (mot de passe oublié) : message réseau clair si le serveur ne répond pas.

### Modifié (commu — accueil deux niveaux d’onglets)
- **`CommunityHomePage`** : **Recommandations** (events, DJs, collectifs, lieux) et **Fil** en onglets principaux ; dans le Fil, sous-choix **Découverte** (feed global) / **Abonnements** (profils suivis). Filtres style/ville/tri conservés sous l’onglet Recommandations.
- **`NoxTabs`** : variant `subtle` pour les sous-onglets (puces).
- Deep links / legacy `feedTab` (`posts`, `following`, `events`) conservés.

### Corrigé (UX — petits polish)
- **`AuthContext`** : message réseau sans mention Wi‑Fi local — « Vérifie ta connexion Internet » (`constants/networkErrors.js`).
- **`NoxSearchBar`** : raccourci vers Découvrir avec chevron + libellé « Ouvrir Découvrir… » (accueil commu et pro).
- **`DrawerContent`** : entrée **Guide NOX** → écran `tutorial`.
- **`DjDashboardPage`** : `routeParams.openSection` ouvre le bon onglet (tarifs, paiements, etc.).

### Ajouté (accueil communauté — filtres suggestions)
- **`CommunityHomePage`** : puces de filtre sous Recommandations — **Style**, **Ville** (sélecteurs alimentés par les données), tri **Mieux notés** et **Top followers 7 jours**. S'appliquent aux prochains événements, suggestions de DJs et de lieux.
- **`GET /api/djs`** : expose `followersCount` et `weeklyFollowers` (agrégation `FollowDj` sur 7 jours) pour le tri par gain de followers.

### Ajouté (Lieux — gestion des médias)
- **`LieuxMediaPage`** : bouton **+** pour ajouter un média (galerie pour photos/vidéos via `expo-image-picker`, modale URL + titre pour sets/liens) et croix de suppression sur chaque tuile avec confirmation. Les routes serveur existaient déjà, l'écran était en lecture seule.

### Modifié (menu radial NX — arcs par rôle, agenda au centre)
- **`NoxRadialNav`** : entrées différenciées par rôle, **Agenda toujours au centre** (route `events`, résolue par rôle) — COMMUNITY : Home / Tickets / Agenda / Notifs / Profil ; VENUE : Accueil / Demandes / Agenda / Notifs / Profil ; DJ·BOOKER·PRESTATAIRE : Accueil / Booking (dashboard du rôle) / Agenda / Publier / Notifs.

### Ajouté (vérification email — corriger l'adresse sans se déconnecter)
- **Serveur** : `POST /api/user/me/email/change` — change l'email d'un compte **non vérifié** (format validé, unicité vérifiée, code en cours réinitialisé).
- **`AuthVerifyEmailPage`** : bouton « Mauvais email ? Le corriger » → saisie inline de la nouvelle adresse, mise à jour puis renvoi automatique d'un code. La déconnexion reste possible en secours.

## Semaine du 11 au 14 août 2026

### Corrigé (mobile — faux événement affiché en cas d’erreur API)
- **`EventDetailPage`** : suppression du repli sur des données fictives (« Nox Night », janvier 2024) qui s’affichaient — jusqu’au tunnel d’achat — dès que l’API échouait ou que l’`eventId` était absent. Vrai écran d’erreur avec bouton **Réessayer**.
- **`eventDetailPageUtils`** : constante `EVENT_DETAIL_MOCK_EVENTS` retirée.

### Ajouté (organisateur — paiements lieu et prestataire)
- **`BookerEventsSection`** : badge de statut + bouton « marquer payé » sur le lieu et le prestataire, comme pour les DJ (les routes serveur `PUT /api/booker/event-venues/:id/payment` et `.../event-prestataires/:id/payment` existaient sans aucun appel côté mobile).
- **API mobile** : `updateVenueBookingPayment`, `updatePrestataireBookingPayment` ; `useBookerEvents` factorise le marquage des trois types de booking.

### Ajouté (DJ — section Paiements réelle)
- **`DjPaiementsSection`** : remplace le placeholder « bientôt » par les cachets issus de `GET /api/dj/bookings` — totaux encaissé / en attente / à venir, montant, date, facture et date de paiement par booking accepté.

### Ajouté (profils — accès à tous les avis)
- **`DjProfilePage`** : lien « Voir les N avis » vers `djRatings` ; **`VenueProfilePage`** : note moyenne cliquable vers `venueRatings`. Les deux écrans existaient, complets et branchés à l’API, mais n’étaient atteignables depuis aucun parcours.

### Corrigé (commu — visibilité événements)
- **`GET /api/events`** : seuls les événements **`publishedOnFeed`** (publiés par l’orga après validation des contrats) apparaissent dans « Prochains événements » et la page Découvrir.
- **`GET /api/feed/following`** : même filtre pour les annonces événement dans le fil Abonnements (aligné sur le feed principal).
- **`GET /api/events/:eventId`** : la fiche détail échappait au filtre — un événement non publié restait consultable par ID. Visible désormais par ses seules parties prenantes (orga, DJ, lieu, prestataire, staff, détenteur de billet, admin) via `canViewEvent`.
- **`attachUserIfAuthenticated`** : nouveau middleware d’auth optionnelle ; `api.getEventById` transmet le token pour que les pros gardent l’accès à leurs événements avant publication.
- **`CommunityFriendsPage`** : « Voir l’événement » passe par `openEventPreview` (plus de double redirection `eventDetail` → `communityEventDetail`).

### Corrigé (Lieux — retour chat + acceptation contrat)
- **`NavigationContext`** : `goBack` restaure les `routeParams` (plus d’écran « Événement introuvable » en quittant le chat).
- **Acceptation contrat** : alerte si aucun montant (min. 0,50 €) — pas de contrat gratuit ; le bouton PDF n’est plus bloqué par l’aperçu WebView.
- **API** : envoi / contre-proposition lieu refusés sans prix, avec le même message.

### Corrigé (Lieux — contrat dans le chat booking)
- **`LieuxBookingChatPage`** : panneau contrat réintégré (carte, PDF, contre-proposition, acceptation) — le chat NOX n’affichait que les messages depuis la migration Phase B.
- **`useVenueBookingContract`** + **`LieuxBookingContractPanel`** : réutilisation de `VenueContractModals` / `ContractDraftEditorFields`.

### Modifié (accueil communauté — suggestions)
- **`GET /api/djs`** : renvoie `profileImage` (photo profil ou média).
- **API** : `GET /api/venues/public`, `GET /api/bookers/public?bookerType=Collectif`.
- **`CommunityHomePage`** : photos DJ sur les suggestions + rangées **Suggestions collectifs** et **Suggestions lieux**.
- **`CommunityDiscoverPage`** : onglet Collectifs (Voir plus).

### Modifié (mobile — Phase D terminée)
- **`EventsRoutePage`** : route `events` — COMMUNITY → `communityDiscover`, VENUE → `lieuxEvents`, pro → `EventsPage`.
- **Auth Apple / Google** : post-connexion via `resolvePostAuthNavigation` (plus de `navigate('welcome')`).
- **Écrans legacy supprimés** : `HomePage.js`, `FeedPage.js`, `VenueDashboardPage.js` (styles et composants `venueDashboard/*` conservés).
- **Alias permanents** : `home`, `feed`, `welcome`, `venueDashboard` → résolution NOX dans `legacyScreenRedirects` + `NavigationContext`.

### Ajouté (doc — backlog mobile)
- **`docs/mobile/TODO.md`** : backlog court (menu radial, filtres accueil communauté, bouton central artiste) ; **`nox-mobile/todo.md`** pointe vers la doc.

### Corrigé (Lieux — acceptation contrat dans le chat)
- **`LieuxBookingChatPage`** : `<Toast />` pour afficher les erreurs API ; panneau contrat hors `ScrollView` ; modales montées à la racine (`LieuxVenueContractModals`).
- **`ContractPdfPreviewModal`** : bouton « J'ai lu et j'accepte » actif dès que le PDF est chargé (même si l’aperçu WebView échoue) ; spinner pendant l’envoi.
- **`useVenueBookingContract`** : le modal PDF reste ouvert en cas d’échec ; messages d’erreur serveur remontés (ex. montant manquant).

### Corrigé (Lieux — chat booking clignotant)
- **`useVenueBookingChat`** : boucle de rechargement supprimée (`onError` via ref, spinner uniquement au 1er chargement).
- **`LieuxBookingChatPage`** : plus de blocage sur `useLieuxData` — fil de messages et saisie restent utilisables ; métadonnées event passées en `routeParams`.

### Corrigé (CI — tests serveur)
- **`server/package.json`** : script `npm test` — glob `tests/*.test.js` (le pattern `**` n’était pas développé sur GitHub Actions, Node recevait le chemin littéral).

### Modifié (documentation)
- **`README.md`** (racine) et **`nox-mobile/README.md`** : réécriture — stack actuelle, liens doc, démarrage Railway/EAS (suppression contenu obsolète TON / SQLite / wallet mock).
- **`docs/README.md`** : index doc à jour, structure mobile post–Phase D.
- **`PROJECT_CONTEXT.md`**, **`PLAN_MIGRATION`**, **`GUIDE_TEST_NOX`**, **`ECARTS_FIGMA`**, **`DESIGN_FIGMA_REFERENCE`**, **`EXPLICATION_BACKEND`**, **`API_DOCUMENTATION`** : alignement août 2026 (PostgreSQL, `proHome`, écrans legacy supprimés).
- Docs historiques (`STRUCTURE_PROPOSEE`, `EXEMPLE_UTILISATION`, `AMELIORATIONS_SYNTHESE`, `OPTIMISATIONS_RECOMMANDATIONS`) : bannières « snapshot juil. 2026 ».

---

## Semaine du 4 au 7 août 2026

### Modifié (mobile — Phase D + achats/billets)
- **`PurchasesPage` / `TicketsPage`** : tap sur un événement → **`openEventPreview`** (fiche NOX communauté) au lieu de `eventDetail` checkout.
- **Phase D** : plus de `navigate('home')` direct — `splash` si déconnecté, home du rôle via helpers existants.

### Ajouté (mobile — mur profil publications)
- **API** : `GET /api/feed/wall` — liste les posts/reposts d’un compte (`userId`) ou d’un profil DJ / booker.
- **Mobile** : `ProfileWallStream` + hook `useProfileWall` — cartes `NoxFeedPostCard` (likes, commentaires, repost) dans l’onglet **Mur** du profil communauté ; sections **Publications** sur les profils DJ et booker publics.

### Build iOS 17 — bundle NOX embarqué (TestFlight)
- **`eas build` production iOS** : build **17** — JS actuel (NOX bleu, repost, Phase D/E) embarqué dans le binaire ; fin du fallback rouge legacy du build 16.
- **Soumission TestFlight** : `eas submit --latest` (build `178882e0`).

### Corrigé (feed — bouton repost sur ProHome)
- **`ProHomePage`** : le fil pro utilisait une copie de `NoxFeedPostCard` sans repost — remplacé par **`CommunityFeedStream`** (bouton ↻ sur toutes les publications existantes, pas seulement les nouvelles).

### Ajouté (feed — repost artiste / orga)
- **API** : `POST /api/feed/post/:postId/repost` — réservé aux profils **DJ** et **BOOKER** ; le repost apparaît sur leur fil (canal following + feed global).
- **Prisma** : `FeedPost.originalPostId` + migration `20260805140000_feed_post_repost` (un repost par auteur et par publication source).
- **Mobile** : bouton repost sur `NoxFeedPostCard` ; carte embed pour les reposts ; notification type `repost` à l’auteur du post source.

### Corrigé (mobile — slug Expo incompatible EAS)
- **`app.json`** : retour au slug `insane-nights-days-mobile` — le slug `nox-mobile` du rebrand ne correspondait plus au projet EAS (`projectId` inchangé), ce qui bloquait toute publication OTA (`eas update` en erreur). Le nom affiché reste « Nox » ; migrer le slug impliquerait un nouveau projet EAS et de nouveaux builds.

### Corrigé (mobile/web — « Backend inaccessible » après le rebrand)
- **URL API par défaut** : le rebrand pointait vers `https://api.nox.world`, dont le DNS n'existe pas encore (`NXDOMAIN`) → l'appli ne joignait plus rien. Retour à l'URL Railway (qui répond bien) dans `nox-mobile/api/endpointsConfig.js`, `client/src/apiBase.js`, `client/src/api/config.js`, `server/scripts/update-feed-post-image-urls.js` et `verify-store-readiness.sh`. À rebasculer une fois le sous-domaine configuré (custom domain Railway + DNS).

### Modifié (repo — rebrand NOX)
- **Dossier app** : **`nox-mobile/`** (`git mv` depuis l’ancien dossier mobile).
- **Packages npm** : `nox-platform` (racine), `nox-mobile`, `nox-server`, `nox-client`.
- **Expo** : slug `nox-mobile`, nom **Nox** ; bundle TestFlight **`com.insanenightsdays.mobile`** (aligné App Store Connect) ; cible stores **`com.nox.mobile`** documentée dans [PUBLICATION_STORES.md](./docs/mobile/PUBLICATION_STORES.md).
- **API par défaut** : `https://api.nox.world` (configurer DNS ou `EXPO_PUBLIC_API_BASE` / Railway en env).
- **Docs, scripts, client web** : retrait des anciens noms de marque et du dépôt dans le code versionné.
- **Guide** : [RENOMMAGE_REPO_NOX.md](./docs/RENOMMAGE_REPO_NOX.md) — checklist ops GitHub / Railway / stores.
- **Docs (suite)** : guide identifiants NOX et CHANGELOG sans aucune mention des anciens noms de marque ou bundle.

### Modifié (mobile — bundle TestFlight conservé)
- **`app.json`** : retour **`com.insanenightsdays.mobile`** (scheme, iOS, Android, merchant Stripe) pour continuer TestFlight sur la fiche ASC existante (**Nox** / Apple ID `6758730347`).
- **Cible stores** : migration **`com.nox.mobile`** documentée dans [PUBLICATION_STORES.md](./docs/mobile/PUBLICATION_STORES.md) (obligatoire avant 1ʳᵉ soumission publique).
- **Serveur** : défaut `APPLE_IOS_BUNDLE_ID` → `com.insanenightsdays.mobile` ; `store:check` avertit si le bundle n’est pas encore `com.nox.mobile`.

### Modifié (mobile — Phase D nettoyage legacy + Phase E accueil pro)
- **`proHome`** : remplace `welcome` comme home DJ / Booker / Prestataire — fil events + raccourcis dashboard NOX (`NoxCard`).
- **Redirections legacy** : `venueDashboard` → `lieuxDashboard`, `home` / `feed` / `welcome` résolus dans `NavigationContext` via `legacyScreenRedirects.js` + `LegacyScreenRedirect`.
- **`eventDetail`** : mode `checkoutOnly` pour l’achat billet ; profil COMMUNITY sans ce flag → `communityEventDetail` (`openEventPurchase`).
- **Drawer** : entrées Accueil par profil (`proHome` / `communityHome`), Discover dynamique (`getDiscoverScreen`).
- **Dashboards pro** : en-tête unifié `NoxProDashboardHeader` (DJ, Booker, Prestataire).
- **Supprimé** : `MenuPageOld.js` ; routes `home` / `feed` / `venueDashboard` retirées du parcours nominal.

### Ajouté (mobile — écran vérification email non bloquant)
- **`authVerifyEmail`** : bouton « Continuer sans valider » (le compte reste non vérifié, skip valable pour la session, OTP reproposé à la prochaine connexion et accessible depuis le profil) + bouton « Mauvais email ? Se déconnecter » pour ne plus être coincé si on s'est trompé d'adresse à l'inscription.
- **`AuthContext.logout`** : reset du skip de vérification pour ne pas le propager à un autre compte.

### Corrigé (serveur — vérification email en erreur 500)
- **`accountController`** : `require('../utils/mailer')` cassé depuis le déplacement du fichier dans `controllers/user/` (résolvait vers `controllers/utils/mailer`, inexistant) → `MODULE_NOT_FOUND` attrapé par le catch → « Erreur serveur » sur l'écran du code à 6 chiffres dès l'envoi du code. Chemin corrigé en `../../utils/mailer`.

---

## Semaine du 28 au 31 juillet 2026

### Modifié (mobile — wallet / compte / notifs / welcome pro)
- **`TicketsPage`** : copy Figma wireframe (« Mes billets », « Historique d’achat »), carte QR type wallet, tier « Entrée générale », retrait moins agressif.
- **`ProfilePage`** : hub Compte inspiré réglages Lieux — raccourcis Billets / Notifs / Switch / Légal ; stats réelles (plus de badges hardcodés « 3 »).
- **`NotificationsPage`** : point non-lu à gauche (Figma 08), header épuré.
- **`WelcomePage`** (accueil DJ/Booker/Prestataire) : onglets FR, cartes events aux tokens NOX (pas de maquette ARTIST/ORGA dédiée → **inspiré** wireframe communauté).

### Manques Figma à noter (pas de maquette HD dans `docs/mobile/design-figma/`)
- **COMMUNAUTÉ / 04_Tickets** & **Ticket QR** : uniquement wireframe 05 — skin wallet livré par inspiration ; pas de hi-fi.
- **COMMUNAUTÉ / 05_Profile** (social) : couvert par `CommunityProfileShell` ; le hub **Compte** (`ProfilePage`) n’a pas de maquette settings communauté dédiée → calqué sur `08_Reglage` Lieux.
- **Dashboards / home ARTIST (DJ) & ORGANIZER (Booker)** : absents du pack → `WelcomePage` + dashboards legacy restent provisoires (tokens NOX seulement).
- **03_Artist / Venue / Collective Profile** (labels Figma) : profils publics skinnés le 31 juil. sans planche HD dédiée.
- **Repost / mur profil** (wireframe 05 WALL) : feature non démarrée (volontairement après Figma).
- **Apple/Google Wallet « Add to wallet »** : non branché — agenda appareil en substitution.

### Modifié (mobile — profils publics Figma)
- **`DjProfilePage`** : habillage NOX (top bar, hero bannière/avatar, `NoxCard` / `NoxButton` / `NoxText`, tokens Spacing/Radius) ; retrait des fallbacks Unsplash.
- **`VenueProfilePage`** : même shell NOX (plus de fond Unsplash), sélection booker conservée, infos + médias en cartes Figma.
- **`BookerProfilePage`** : shell NOX + follow / édition ; plus de placeholder Unsplash.

### Modifié (mobile — nav radiale)
- **Bouton central** : logo NOX à la place du texte « NX » (`NoxRadialNav`), en **plein cercle** (cover + clip) avec bordure bleue.

### Corrigé (mobile — OTA retombée design rouge)
- **`PurchaseSuccessPage`** : import `Colors` manquant après Phase D → `ReferenceError` à l’évaluation du module, crash au boot OTA et retour au bundle intégré rouge. Même classe de bug que `Radius.pill` (29 juil.).

### Modifié (mobile — alignement tokens Figma NOX)
- **`constants/colors.js`** : palette réalignée sur les variables Figma — Primaire `#2852E8` (au lieu de `#4DA3FF`), Background `#0A0A09`, textes `#FEFEFD` / `#D9D9D9`, ombres bleues `#206ED1`. S'applique à toute l'appli NOX via les tokens.
- **`constants/theme.js`** : rayons Figma — cartes r25, boutons pill, inputs r25.
- **`NoxCard`** : spec carte Figma (bordure 0.5 `#FEFEFD`, ombre `rgba(114,194,244,0.5)`).
- **`NoxButton` / textes sur fond bleu** : libellés blancs (Figma) au lieu de noirs — bouton primaire, bulle chat, scanner, dispos, nav radiale.
- **`lieuxDashboard`** : bloc stats conforme à 08_Dashboard (« Revenus estimés / Taux de participation / Events réalisés », valeurs en bleu Primaire, libellé au-dessus) ; util `getRealizedEventsCount`.

### Corrigé (mobile — crash au boot des OTA depuis le 18 juil.)
- **`LieuxBookingChatPage`** : `Radius.pill` utilisé sans importer `Radius` (`constants/theme`) → `ReferenceError` à l'évaluation du module, crash au lancement de chaque bundle OTA publié depuis `bb039cf`. expo-updates blacklistait l'update et retombait sur le bundle intégré (ancien design rouge) — symptôme « appli revenue au design d'avant » sur iOS.
- **Outils diagnostic** : `scripts/check-imports.js` (imports relatifs + exports nommés) et `scripts/fetch-ota-bundle.js` (télécharge/inspecte le bundle réellement servi par EAS Update).

### Ajouté (mobile — Lieux Figma 08_DEMANDES)
- **`lieuxDemandes`** : liste des propositions organisateurs avec filtres En attente / Confirmé / À négocier / Refusé (`lieuxDemandesUtils.js`).
- **Navigation** : dashboard Lieux (bandeau pending), réglages, dispos et notifs → `lieuxDemandes` ; détail confirmé → `lieuxEventDetail`, sinon → `lieuxRequestDetail`.
- **Push notifs VENUE** : chat → `lieuxBookingChat`, demandes → `lieuxDemandes` (plus de passage par `venueDashboard`).

### Modifié (mobile — Phase D navigation legacy)
- **`noxNavigation`** : `navigateToHome()` + discover selon profil sur **Tickets**, **Purchases**, **PurchaseSuccess**, **Welcome** (plus de `welcome` / `events` en dur).
- **`venueDashboard`** : déjà marqué deprecated ; push VENUE et home Lieux passent par stack `lieux*`.

### Ajouté (mobile — Auth Figma splash + OTP)
- **`splash`** : logo NOX + glow, auto → onboarding.
- **`authVerifyEmail`** : OTP 6 chiffres (`sendEmailVerificationCode` / `confirmEmailVerificationCode`) après inscription ou login si email non vérifié.
- **Flux** : splash → onboarding → accountType → login/register → OTP → profil / home.
- **Guide test** : `docs/mobile/GUIDE_TEST_NOX.md`.

### Corrigé (mobile — onboarding communauté)
- **Pseudo demandé 3 fois** : inscription compte → profil communauté (affiché en lecture seule si déjà saisi) → étape « Quel est ton nom ? » **supprimée** si le pseudo existe déjà ; onboarding démarre sur la photo.
- **Artistes / lieux à suivre** : plus de mock Figma (Amelie Lens, Le Sucre…) — suggestions depuis **`api.getDjs()`** et **`api.getVenues()`** ; follow DJ réel via `followDj` à la fin.

--- 

## Semaine du 21 au 24 juillet 2026

### Modifié (mobile — Option A Lieux : B5–B7, B9)
- **`lieuxSettings`** : hub réglages NOX (profil, dispos, médias, scanner, notifications, légal).
- **`lieuxScanner`** : scan QR skin NOX avec sélecteur d’événement confirmé (`useLieuxData`).
- **`lieuxCreateEvent`** : formulaire brouillon local (`useLieuxEventDrafts` + onglet Brouillons).
- **`lieuxNotifications`** : centre de notifs métier lieu dérivé des bookings.
- **Dashboard / profil Lieux** : cloche → `lieuxNotifications`, engrenage → `lieuxSettings`, quick actions mises à jour ; FAB « Créer un événement » activé.

### Modifié (mobile — Phase C Communauté : C1–C5)
- **`communityMyProfile`** : profil NOX avec onglets Aperçu / Events / Mur / Amis (`CommunityProfileShell`).
- **NX Profil (COMMUNITY)** → `communityMyProfile` ; tap avatar Home → profil.
- **`communityPushOptIn`** : opt-in push Figma (1× après onboarding) ; stockage `@nox_community_push_optin_v1`.
- **Notifications feed** : deep link → `communityHome` (posts) pour profil COMMUNITY (`communityNotificationRouting.js`).
- **`CommunityProfilePage`** : shell NOX lecture seule ; **`events` legacy** redirige COMMUNITY → `communityDiscover`.
- **Bookmarks** retirés (Discover + détail event) — pas d’API favoris.
- **Script OTA** : `EAS_SKIP_AUTO_FINGERPRINT=1` + `--platform` par canal (publication allégée).

### Modifié (mobile — Polish Figma Lieux + Communauté)
- **Dashboard Lieux** : pills statut booking + stats dernier event (fill rate, genre) ; API bookings enrichie (`eventGenre`, `eventSold`, `eventCapacity`).
- **Profil Lieu** : stats Capacité / Surface / Sound system ; liens Feed & Médias.
- **Event detail COMMUNITY** : cartes organisateur + lieu (`NoxEntityCard`).
- **Profil communauté** : stats Events / Abonnements / Amis ; sous-onglets Events (À venir / Passés / Prévus).
- **`lieuxFeed`** : publications événements confirmés (posts lieu = prochaine API).
- **`lieuxStaff`** : staff par événement + onglet accès scanner.
- **Disponibilités** : bloquer/débloquer des dates (stockage local `useLieuxBlockedDates`).
- **Notifs** : labels typés feed ; notifs lieu refusées/confirmées.
- **Chat booking Lieux** : fond sombre, bulles pill Figma.

### Corrigé (mobile — Lieux : pas de création d’événement)
- **Retrait `lieuxCreateEvent`** et brouillons locaux : seuls les **organisateurs/bookers** créent les événements.
- **Dashboard / FAB Lieux** : action « Disponibilités » à la place de « Créer un event ».
- **`lieuxEvents`** : onglet renommé « Brouillons orga » (demandes côté booker), libellés clarifiés.
- **Nav NX Lieux** : bouton NX réaffiché sur dashboard et écrans Lieux (au-dessus de la barre basse), masqué seulement sur le chat booking.
- **Nav globale** : politique centralisée (`shouldShowRadialNav` / `shouldShowDrawerMenuButton`) — NX sur la plupart des écrans connectés ; bouton **MENU** (drawer) en secours sur wizards, chat et scan quand NX est masqué.

---

## Semaine du 15 au 17 juillet 2026

### Modifié (mobile — Phase B migration NOX : Lieux métier B1–B4)
- **`lieuxBookingChat`** : chat plein écran orga ↔ lieu (`useVenueBookingChat`, plus de repli `venueDashboard` depuis Lieux).
- **`lieuxEvents`** : liste événements avec onglets À venir / Passés / Brouillons.
- **`lieuxEventDetail`** : détail event côté lieu (line-up, staff, chat).
- **`lieuxAvailability`** : calendrier alimenté par les bookings API + navigation mois.
- **`lieuxEventUtils.js`** : catégorisation bookings + grille calendrier.
- **NX Discover (VENUE)** → `lieuxEvents` ; `venueDashboard` marqué deprecated.

### Modifié (mobile — Phase A migration NOX : quick wins navigation)
- **`noxNavigation.js`** : routage Discover / preview event / achat selon profil actif.
- **`NoxRadialNav`** : Discover → `communityDiscover` pour profil COMMUNITY.
- **Communauté** : Home, Feed, Discover → `communityEventDetail` ; achat seul via `eventDetail`.
- **Lieux** : FAB menu création (`NoxCreateSheet`), quick actions Figma, dispos `focusPending`, plus de lien « Gérer réservations » ; chat repli `openChatEventVenueId`.
- **`PLAN_MIGRATION_NOX_LEGACY.md`** : plan de bascule NOX ↔ legacy.

### Ajouté (docs — référence maquettes Figma NOX)
- **`docs/mobile/DESIGN_FIGMA_REFERENCE.md`** : catalogue des 14 écrans Figma (design system, auth, communauté, lieux) avec liens vers le code mobile.
- **`docs/mobile/design-figma/`** : images PNG versionnées (onboarding, wireframes, dashboards, notifications…).
- Liens ajoutés dans `docs/README.md` et `SYNTHESE_REFONTE_NOX_JUIN2026.md`.

### Modifié (mobile — navigation par rôle, accueil vs dashboard pro)
- **`noxRoleNavigation.js`** : DJ / Booker / Prestataire → home **`welcome`** (fil discover) ; `getProDashboardScreen()` et `getPostAuthScreen()` pour dashboards secondaires et post-login.
- **`NavigationContext`** : `setBackFallback()` — retour sans historique ramène au home du rôle actif (plus toujours `onboarding`).
- **`App.js`** : fallback retour selon auth + profil ; double appui Android « quitter » sur le home du rôle ; notif push → home du profil.
- **`NoxRadialNav`** : bouton NX visible sur les **dashboards pro** (DJ, Booker, Venue legacy, Prestataire retirés de `HIDE_RADIAL_NAV_PAGES`).
- **Dashboards pro** (`Dj`, `Booker`, `Venue`, `Prestataire`) : bouton retour masqué quand l’écran est le home du rôle.
- **`DrawerContent`** : entrée dashboard via `getProDashboardScreen()` ; lieu → **`lieuxDashboard`** (libellé « Espace lieu »).
- **Auth** (`LoginPage`, registers DJ/Booker/Prestataire) + **`SwitchProfilePage`** : redirection via `getPostAuthScreen()` / home du rôle choisi.
- **Lieu** : liens drawer/menu → `lieuxDashboard` ; `venueDashboard` conservé pour réservations / chat legacy (`LieuxMedia`, `LieuxRequestDetail`).

---

## Semaine du 7 au 11 juillet 2026

### Modifié (mobile — accueil COMMUNAUTÉ : 3 onglets + fil social + bouton NX)
- **`CommunityHomePage`** : onglets **Événements / Publications / Abonnements** ; fil API avec likes/commentaires (`CommunityFeedStream`) ; bouton **NX** radial réactivé (retrait `NoxBottomNav` sur l’accueil).
- **`CommunityFeedStream`** : composant partagé feed posts + événements publiés (style Twitter/NOX).
- **`NoxRadialNav`** : visible sur `communityHome` et `communityDiscover` (plus masqué sauf onboarding).

### Modifié (mobile — branchement backend écrans COMMUNAUTÉ & LIEUX)
- **`CommunityHomePage`** : profil communauté, événements (`getEvents`), DJs (`getDjs`), fil abonnements (`getFeedFollowing`), navigation vers détail / profils / discover.
- **`CommunityDiscoverPage`** : liste événements & DJs API, recherche + filtres genre, liens `eventDetail` / `djProfile`.
- **`CommunityEventDetailPage`** : détail événement via `getEventById`, achat via `eventDetail`.
- **`CommunityOnboardingPage`** : sauvegarde pseudo/genres (`updateCommunityProfile`) + upload photo/cover.
- **Bloc LIEUX** (`LieuxDashboard`, `LieuxProfil`, `LieuxAvailability`, `LieuxRequestDetail`, `LieuxMedia`) : profil lieu, bookings, médias, acceptation/refus invitations (`useLieuxData`).
- **`EventsPage`** : suppression du fallback mock en cas d’erreur API.
- **Utils** : `noxDiscoverUtils.js`, hook `useLieuxData.js`.

### Corrigé (mobile — bouton NX toggle fermeture)
- **`NoxRadialNav`** : ré-appui sur NX referme bien le menu radial (couche orbite séparée, `pointerEvents` quand fermé, bouton NX au-dessus en z-index/elevation).
- **`NoxRadialNav`** : rotation horaire du bouton NX à l’ouverture (~42°), retour droit à la fermeture ; correction désync (une seule valeur `menuAnim`, interpolations mémoïsées, `stopAnimation` avant chaque transition).

### Modifié (mobile — refonte NOX phase 3 : parcours événements & profil)

Refonte UI des écrans **production** (API réelle) alignée maquettes Figma / `components/nox`, sans régression fonctionnelle.

| Écran | Changements UI | Logique conservée |
|-------|----------------|-------------------|
| **`TicketsPage`** | Satoshi, onglets **Mes tickets / Historique**, modal QR plein écran, badges Actif/Passé | API tickets, calendrier, notation, suppression temporaire |
| **`EventDetailPage`** | Hero image, sections Infos / Description / Line-Up / Organisateur / Lieu | Achat multi-tarifs, CGV, groupes amis, calendrier, notation |
| **`EventsPage`** (Discover NX) | Segment **Événements / DJs**, filtres date + genre, listes `NoxCard` | `getEvents`, `getDjs`, recherche debouncée, pull-to-refresh |
| **`ProfilePage`** | `NoxScreenHeader`, cartes NOX, bascule profils simplifiée, RGPD / sécurité | Multi-profils, email, mot de passe, export / suppression compte |
| **`NotificationsPage`** | Groupes **Aujourd'hui / Hier / Cette semaine**, cartes NOX, point non-lu | Feed notifications API, mark-as-read |

### Modifié (mobile — branchement flux NOX par rôle)

- **`utils/noxRoleNavigation.js`** : routage home / profil selon `activeProfileType` (COMMUNITY → `communityHome`, VENUE → `lieuxDashboard`, DJ/BOOKER/PRESTATAIRE → dashboards, défaut → `welcome`).
- **`NoxRadialNav`** : Home et Profil dynamiques selon le profil actif.
- **`App.js`** : redirection post-login vers le home du profil actif (plus systématiquement `welcome`).
- **Inscription** : Community → `communityOnboarding`, Venue → `lieuxDashboard`.
- **`CommunityHomePage` / `CommunityDiscoverPage`** : liens Discover / profil / création branchés vers `events`, `profile`, `createFeedPost` (API réelle).

Fichiers styles extraits : `EventDetailPage.styles.js`, `EventsPage.styles.js`, `NotificationsPage.styles.js`, `ProfilePage.styles.js` refondu.

### Ajouté (écrans design NOX — LIEUX & COMMUNAUTÉ, UI-first)
- **Nouveau composant `NoxBottomNav`** : barre de navigation basse (Accueil / bouton central `+` / Profil) alignée au design Figma, exportée depuis `components/nox`.
- **Bloc LIEUX** (`screens/lieux/`, données mockées `mockData.js`, à brancher au backend plus tard) :
  - `LieuxDashboardPage` — Dashboard « Hello Le Sucre » (demandes en attente, actions rapides, événements à venir, stats).
  - `LieuxProfilPage` — Profil lieu « MacBar » (bannière, stats capacité/surface/son, genres, prochains événements).
  - `LieuxAvailabilityPage` — Disponibilités (calendrier Juin 2026 + légende de statuts, événements, « Bloquer des dates »).
  - `LieuxMediaPage` — Media (onglets Photos / Vidéos / Sets / Liens + grille).
  - `LieuxRequestDetailPage` — Détail demande de collab « Vico Collective » (infos, message, décisions Confirmé/À négocier/Refusé).
- **Bloc COMMUNAUTÉ** (`screens/community/`, données mockées `mockData.js`) :
  - `CommunityOnboardingPage` — flux 8 étapes (nom, photo, genres, villes, artistes, lieux, types d’événements, bienvenue).
  - `CommunityHomePage` — Home/Feed « Hello Clara » (recherche, onglets Events/Following, événement mis en avant, prochains événements, suggestions de DJs).
  - `CommunityEventDetailPage` — Détail événement « VOID WAREHOUSE » (infos, description, line-up, organisateur, lieu).
  - `CommunityDiscoverPage` — Discover (recherche, segment Événements/DJs, filtres de genres, listes).
- **Navigation** : nouvelles routes enregistrées dans `App.js` (`lieux*`, `community*`) et ajoutées à `HIDE_RADIAL_NAV_PAGES` (barre de nav dédiée / plein écran).

### Modifié (UI NOX — nav flottante)
- **Bandeau debug OTA retiré** : suppression de `OtaDebugBanner` (haut d’écran) et du composant associé.
- **Bouton NX** : appui pour déployer les icônes, **ré-appui pour les masquer** (toggle).
- **Bouton NX masqué quand le tiroir (drawer) est ouvert** : l’état d’ouverture du drawer est remonté dans `App.js` et transmis à `NoxRadialNav` (se masque + referme sa nav radiale).

### Résolu ✅ — Crash iOS / OTA qui ne s’appliquaient pas
- **Problème réglé** : sur iOS, l’UI restait bloquée sur l’ancien affichage rouge et les OTA ne s’appliquaient jamais (retour au bundle embarqué). Idem crash au splash des builds natifs 11–15.
- **Cause racine** : `utils/installGlobalErrorHandlers.js` importait `{ ErrorUtils } from 'react-native'` — or `ErrorUtils` est un **global du runtime**, pas un export → `undefined` → crash dans `index.js` **avant le montage de l’app**, suivi d’un rollback OTA vers le bundle rouge.
- **Correctif** : lecture via `globalThis.ErrorUtils` + garde-fou (no-op si absent) ; appel enveloppé dans un `try/catch` dans `index.js`.
- **Validé** : NOX bleu démarre correctement en local (Expo Go, iOS), puis OTA publiées avec le fix sur `production` (iOS) et `preview` (Android) — commit `9942c46`.
- **Bonus fiabilité** : auto-apply des OTA (`reloadAsync` au boot + bouton « Vérifier ») et `fallbackToCacheTimeout: 10000` ; publication OTA allégée avec `--platform` + `EAS_SKIP_AUTO_FINGERPRINT=1` (évite la surcharge PC).

---

## Semaine du 30 juin au 4 juillet 2026

### Corrigé (mobile — reprise base build 10 stable)
- **Git** : retour à **`994c20a`** (dernier commit du build TestFlight **10** stable) ; retrait des refontes NOX builds 11–15 (crash splash au boot natif).
- **Build iOS 16** : repart de cette base prouvée ; refonte NOX à réintroduire commit par commit avec validation TestFlight.
- **Build Android production** : même base **`994c20a`** / canal **`production`** (AAB v2) ; **v3** en cours avec code NOX aligné iOS (`e7fd09c`).

### OTA (mobile — NOX bleu sans rebuild natif)
- **Code NOX** réintégré depuis **`e353fd4`** (30 juin) ; publication OTA canal **`production`** (iOS).
- **Drawer « Vérifier »** : télécharge l’OTA sans `reloadAsync` — fermer puis rouvrir l’app pour appliquer (comme au boot `ON_LOAD`).
- **Bandeau test OTA** : `OtaDebugBanner` — marqueur visible **« MARQUEUR OTA · B · 3 juil. 14h25 »** + état embedded/OTA/update ID pour diagnostiquer les blocages cache.

### Corrigé (mobile — CRASH iOS au boot, cause racine trouvée)
- **Cause racine du crash splash iOS** (builds 11–15) **et du rollback OTA vers le rouge** : `utils/installGlobalErrorHandlers.js` faisait `import { ErrorUtils } from 'react-native'` — or **`ErrorUtils` est un GLOBAL du runtime, pas un export de `react-native`** → `undefined` → `ErrorUtils.getGlobalHandler` plante dans `index.js` **avant même le montage de l’app**. Reproduit en local (Expo Go : `[runtime not ready] Cannot read property 'getGlobalHandler' of undefined`).
- **Fix** : lecture via `globalThis.ErrorUtils` + garde-fou (no-op si absent) ; appel enveloppé dans un `try/catch` dans `index.js` pour ne jamais bloquer le démarrage.
- **Impact** : fichier absent du build 16 rouge stable (d’où sa stabilité) ; présent dans le code NOX → expliquait crash natif iOS **et** OTA NOX qui retombait sur le bundle embarqué rouge.
- **Validé** : NOX bleu démarre correctement en local (Expo Go, iOS).

### Corrigé (mobile — OTA qui ne s’appliquaient pas)
- **Cause racine** : livraison OTA correcte (canal `production`, runtime `1.0.0`, iOS, sans code signing) mais **jamais appliquée** — `App.js` et le bouton « Vérifier » téléchargeaient sans `reloadAsync`, et `fallbackToCacheTimeout: 0` fait toujours démarrer sur l’ancien bundle. Sur iOS, « fermer » = arrière-plan (process en mémoire) → la MAJ téléchargée ne basculait jamais.
- **Boot `App.js`** : après `fetchUpdateAsync` réussi, `reloadAsync()` appliqué **dans la fenêtre de bootstrap** (avant montage navigation/auth → pas de boucle de crash). Compatibilité native vérifiée : seul delta = `expo-font`, déjà lié via `@expo/vector-icons`.
- **Drawer « Vérifier »** : applique désormais la MAJ immédiatement (`reloadAsync` après téléchargement, rollback auto d’Expo si plantage).
- **`app.json`** : `fallbackToCacheTimeout` **0 → 10000** — au cold start, applique une OTA déjà téléchargée au lieu de démarrer d’office sur l’ancien bundle.
- **Marqueur OTA** : **« MARQUEUR OTA · C · 7 juil. (auto-reload) »** pour valider visuellement la prochaine OTA.

### Ajouté / Refonte (design system NOX — Figma, phase 0)
- **Palette globale** : accent **bleu `#4DA3FF`** (Figma) remplace le rouge cyberpunk ; fond `#000` ; helper `primaryAlpha()` ; remplacement des `rgba(255,23,68,…)` codés en dur dans les styles.
- **Typographie Satoshi** : polices Fontshare dans `assets/fonts/` ; chargement via `expo-font` + `useNoxFonts` au boot ; presets Figma dans `constants/typography.js`.
- **Tokens layout** : `constants/theme.js` (Spacing, Radius, Layout).
- **Composants de base** : `components/nox/` — `NoxText`, `NoxButton`, `NoxInput`, `NoxCard`, `NoxScreenHeader` (pour la refonte écran par écran).
- **Typo Satoshi** appliquée sur Login, EmptyState, ErrorBoundary (premiers écrans partagés).

### Ajouté / Refonte (design system NOX — écrans principaux, phase 1)
- **Onboarding** : 3 slides Figma (`OnboardingPage`) — point d’entrée non connecté ; boutons Continuer / Terminer ; lien « J’ai déjà un compte ».
- **Auth** : `LoginPage` sans vidéo de fond, copy « Accède au réseau » / « Rejoins le réseau », boutons `NoxButton`, retour onboarding.
- **Choix de rôle** : `AccountTypePage` refondu (grille 2×2 Figma — Artiste, Organisateur, Lieu, Communauté + Prestataire).
- **Feed connecté** : `WelcomePage` — header « Hello {name}! », barre recherche `NoxSearchBar`, onglets Events feed / Following feed, fond noir sans vidéo.
- **Composant** : `NoxSearchBar` dans `components/nox/`.
- **Navigation** : écran `onboarding` (boot) ; drawer « Fil d’actualité » → `welcome` ; déconnexion → onboarding.

### Affiné (design system NOX — fidélité Figma phase 1b)
- **Onboarding** : titre aligné à gauche 32px, compteur d’étape, chevron retour, CTA + dots ancrés en bas.
- **Login** : champs `NoxInput` avec icônes (mail, user, lock), titres alignés à gauche sans carte, lien bascule connexion/inscription, glow bouton primary.
- **Choix de rôle** : cartes `NoxRoleCard` teintées par rôle (icône Ionicons, fond dégradé simulé).
- **Feed** : header Figma (Hello + icônes circulaires), recherche pleine largeur, onglets `NoxTabs` alignés à gauche.
- **Composants** : `NoxTabs`, `NoxRoleCard` ; `NoxInput` avec slot droit (œil mot de passe).

### Ajouté (design system NOX — phase 2 : feed, rôles, nav NX)
- **Cartes rôle** : zone visuelle type photo Figma (`NoxRoleCard` — orbes teintées + icône).
- **Posts feed** : composant `NoxFeedPostCard` (carte arrondie, avatar 44px, actions like/commentaire).
- **Nav NX** : `NoxRadialNav` — bouton **NX** central en bas, arc Discover / Home / Tickets / Notifs / Profil ; appui long → drawer latéral ; `Drawer.js` en `forwardRef` + `useImperativeHandle`.

### Corrigé (mobile — crash « Oups une erreur » au lancement / feed)
- **`NoxTabs`** : `NoxText` utilisé sans import → `ReferenceError` dès l’écran Welcome (utilisateur connecté redirigé au boot).
- **Outil anti-régression** : `scripts/find-unbound-refs.js` détecte aussi les identifiants JSX (`JSXIdentifier`).

### Corrigé (mobile — nav NX radiale)
- **`NoxRadialNav`** : second appui sur **NX** referme bien le menu (le backdrop ne recapturait plus le tap en même temps que le bouton) ; arc plus aéré (rayon + angles élargis).

### Ajouté (doc mobile — reprise refonte NOX)
- **`docs/mobile/SYNTHESE_REFONTE_NOX_JUIN2026.md`** : synthèse étape par étape (phases 0–2, correctifs, commits, commandes git/OTA depuis un autre poste).

### Ajouté (debug crash — détails erreur à l’écran)
- **`ErrorBoundary`** : message, stack JS et composant affichés en prod (texte sélectionnable) + logs `console.error`.
- **`installGlobalErrorHandlers`** : handler global JS + promesses rejetées (`index.js`).
- **`App.js`** : ErrorBoundary par écran (`Écran: onboarding`, etc.), log `[NOX Boot]`, erreur polices Satoshi visible.

---

## Semaine du 16 au 19 juin 2026

### Corrigé (wizard événement — créneaux DJ multiples, régression)
- **2ᵉ DJ n’écrase plus le 1ᵉʳ** : priorité au `slotIndex` vers un créneau vide (`resolveDjSlotTargetIndex`) ; fusion slots/formData conserve les créneaux vides ajoutés ; sync formulaire à l’ajout d’un créneau ; nettoyage des `routeParams` après sélection.
- **Correctif définitif multi-DJ** : `assignDjToSlotAtIndex` (mode `fill` / `replace`) ; brouillon AsyncStorage **ne réécrase plus** la grille au retour selectDj ; `djSlotsLayout` préservé ; token `pickToken` anti double-traitement.
- **UX étape 3 refaite** : sélection DJ via **modal in-app** (`BookerEventDjPickerModal`) — plus de navigation selectDj/profil ; `assignDjToWizardSlot` dans le contexte ; sync `djSlots` → `formData` par effet dédié.
- **Multi-DJ garanti (v2)** : création API et récap lisent **`djSlots`** via `djSlotsToFormDjFields` (plus `formData.djIds` seul) ; brouillon chargé **une seule fois** au montage ; clé AsyncStorage **v2** ; badge « modal intégré (v2) » étape 3 pour confirmer la mise à jour OTA.
- **Brouillon + retour lieu** : réhydratation AsyncStorage au retour selectVenue (fusion sans écraser date/lieu live) ; `flushDraftNow` avant navigation lieu ; créneaux horaires DJ visibles dès qu’un `djId` est posé ; recalc auto des heures si manquantes.
- **Régression multi-DJ** : grille **`djSlotsLayout`** persistée dans le contexte événement ; réhydratation depuis le brouillon AsyncStorage au retour selectDj/profil DJ ; handler routeParams attend la fin du chargement brouillon (`draftGate`).
- **Grille créneaux dans le provider** : **`djSlots`** vit désormais dans **`EventFormContext`** (plus de state local perdu au démontage) ; le brouillon ne réécrase plus une grille contexte plus récente que le debounce 700 ms (`pickDjSlotsBase`).

### Corrigé / Ajouté (wizard création événement — date et sélecteurs)
- **« Invalid Date » étape 1** : `eventDateTime` n’était pas exposé par le hook `useBookerEventWizard` (donc `undefined` → `new Date(undefined)`). Ajouté au retour ; affichage de la date avec repli défensif sur `formData.date`.
- **Sélecteur DJ (modale)** : bouton **« 👁 Profil »** par DJ (ouvre le profil, le brouillon est sauvegardé avant navigation) ; scroll fiabilisé (liste `flexShrink` + zone tap dédiée).
- **Sélecteur lieu uniformisé** : nouvelle **modale in-app** `BookerEventVenuePickerModal` (recherche, profil, sélection) à l’étape 2, à la place de la navigation vers une page séparée — même UX que le sélecteur DJ.

### Corrigé (mobile — crashs « Oups une erreur est survenue » des dashboards, post-refactor)
- **Dashboard organisateur** : `BookerChatModal` recevait les setters mais pas les valeurs `selectedChatEventDjId/VenueId/PrestataireId` (`ReferenceError`) ; `cancellationPolicyLabel` non importé. Valeurs passées + import ajouté.
- **Dashboard lieu** : `useVenueDashboard` retournait `handleDeleteMessage` jamais défini (crash à l’ouverture) — fonction implémentée ; `VenueChatModal` : `Colors`/`cleanText` non importés, `selectedChatEventVenueId`/`contractBooking` manquants, et helpers (`dealTypeLabel`, `PAYMENT_TERMS_OPTIONS`…) déstructurés des props masquaient les imports ; `VenueBookingsTab` : `Colors` non importé.
- **Dashboard DJ** : `DjProfilSection` n’exposait pas `openDjStreamPreview` (aperçu SoundCloud/Spotify).
- **Création d’événement** : `BookerEventStep4Details` n’avait pas `setCoverImageUri` (retrait image de couverture) — exposé par le hook wizard.
- **Détail événement** : `unitPriceForPurchase` non retourné par le hook d’achat (crash bouton « Acheter ») ; appel orphelin `setInvitingGroupId` retiré.
- **Outil anti-régression** : `scripts/find-unbound-refs.js` détecte tout identifiant référencé mais non lié (import/prop/déclaration manquants), y compris dans les composants.

### Corrigé (mobile — crash au démarrage, build 9 / cause racine)
- **`ReferenceError` à l’évaluation des styles** : le découpage automatique des écrans en `*.styles.js` avait laissé des références **`Platform`** (`BookerDashboardPage.styles.js`) et **`width`** (`VenueDashboardPage.styles.js`, `DjProfilePage.styles.js`) **non importées/non définies** au niveau module. Comme `App.js` importe tous ces écrans, le bundle plantait dès l’évaluation → **fermeture instantanée sur iOS et Android** (Metro ne détecte pas ces erreurs). Imports/`Dimensions` ajoutés.
- **Garde-fou** : `scripts/find-module-scope-refs.js` détecte les identifiants référencés au niveau module mais non liés (anti-régression de ce type de crash).

### Corrigé (mobile — crash boucle OTA TestFlight)
- **Démarrage** : plus de `reloadAsync()` automatique au lancement (`App.js`) — téléchargement OTA en arrière-plan seulement ; application via menu **Mises à jour (OTA) → Vérifier** (évite boucle crash si OTA incompatible).
- **Rollback OTA production iOS** : retour au bundle embarqué du build TestFlight si une OTA provoquait un crash au redémarrage.

### Corrigé (contrats — visibilité paiement Stripe booker)
- **Paiement in-app uniquement** (organisateur) : bandeau + scroll auto dans le chat booker ; chip **« 💳 Payer (chat) »** sur la liste événements si `PENDING_PAYMENT` ; message explicite côté DJ (pas de lien email pour payer).

### Ajouté (publication stores — checklist & infra)
- **Checklist publication** : `docs/mobile/PUBLICATION_STORES.md` (App Store + Play Store, OTA post-lancement, commandes).
- **Référentiel légal (quoi / où)** : `docs/mobile/INFORMATIONS_LEGALES_A_COMPLETER.md` — formulaire éditeur + tableau des emplacements (code, HTML, stores).
- **EAS Submit** : section `submit.production` dans `eas.json` ; scripts npm `build:store:*`, `submit:store:*`, `store:check`.
- **Pages légales publiques** : `server/public/legal/` (privacy, CGU, CGV, mentions) servies sur **`GET /legal/*`** — URLs requises par les stores.
- **Mobile** : `constants/legalConfig.js` (email support, placeholders éditeur) ; `store-metadata/` (descriptions FR brouillon).

### Modifié (contrats — paiement Stripe avant signature Yousign)
- **Nouveau flux** : les deux parties acceptent → statut **`PENDING_PAYMENT`** → le **booker paie via Stripe** → envoi **Yousign** (`PENDING_SIGNATURE`) → webhook → **`SIGNED`**. Plus d’envoi Yousign tant que le paiement n’est pas reçu.
- **Facture par email** : dès le paiement Stripe enregistré, envoi d’une **facture / reçu PDF** (`contractInvoicePdf.js` + `contractInvoiceEmail.js`) à l’organisateur et au prestataire (DJ / lieu / prestataire) — distinct de l’email **contrat signé** (après Yousign).
- **Serveur** : statut Prisma **`PENDING_PAYMENT`**, champ **`stripePaymentIntentId`** (3 modèles, migration `20260612160000`), util **`contractPayment.js`**, orchestration dans **`contractSignature.js`** (`afterBothPartiesAccepted`, `fulfillContractPaymentAndStartSignature`, retry signature si refus après paiement).
- **API Stripe** : `POST /api/payments/create-contract-intent`, `POST /api/payments/confirm-contract-payment`, webhook Stripe `metadata.type=contract`, routes **`retry-signature`** (booker). Fallback sans Yousign : paiement → **`SIGNED`** direct.
- **Mobile** : bouton **« Payer avec Stripe »** dans le chat booker (`PENDING_PAYMENT`), relance signature si paiement déjà reçu ; libellés **« En attente paiement »** côté DJ / lieu / prestataire.
- **Tests serveur** : 6 nouveaux tests (`contractPayment`, `contractInvoice`) — **32 au total**.

---

## Semaine du 9 au 12 juin 2026

### Corrigé (wizard événement booker — créneaux DJ multiples)
- **Ajouter plusieurs DJs ne supprime plus le précédent** : la fusion des créneaux (`mergeDjSlotsWithForm`) est désormais une **union** state local + formulaire — un DJ présent dans le formulaire ne peut plus disparaître quand l'écran est remonté pendant la navigation vers la sélection (slot vide ajouté, ordre décalé…).
- **Sélection par identité** plutôt que par index : `replaceDjId` (DJ actuel du créneau visé) est propagé `Step3 → SelectDjPage → DjProfilePage → wizard` ; au retour, le remplacement cible ce DJ et l'ajout va dans un créneau vide — un index décalé n'écrase plus un autre DJ. Retrait d'un créneau aussi par identité ; re-sélection d'un DJ déjà choisi ne crée plus de doublon.

### Ajouté (contrats — signature électronique Yousign)
- **Signature électronique** des contrats (DJ / lieu / prestataire) via **Yousign** : statut intermédiaire **`PENDING_SIGNATURE`**, emails de signature, webhook **`signature_request.done`** → **`SIGNED`** (+ notif chat, email PDF) ; refus / expiration → retour négociable. **Sans `YOUSIGN_API_KEY`, fallback** acceptation directe. *(Le flux complet acceptation → paiement → signature est détaillé en semaine 16–19.)*
- **Serveur** : client API v3 **`utils/yousign.js`** (sandbox par défaut, multipart natif, HMAC webhook), orchestration **`utils/contractSignature.js`**, webhook **`POST /api/webhooks/yousign`** (body brut + vérif `x-yousign-signature-256`), **smart anchors** `{{s1/s2|signature}}` (texte blanc) dans les PDF pdfkit (option `signatureAnchors`, preview / email inchangés).
- **Prisma** : statut **`PENDING_SIGNATURE`** + champ **`yousignSignatureRequestId`** (+ index) sur `EventDj` / `EventVenue` / `EventPrestataire` (migration `20260610170000`).
- **Mobile** : statut « Signature en cours » + hint explicatif dans les 4 modales chat ; toast « signature électronique envoyée par email » à l'acceptation.
- **Config** : `YOUSIGN_API_KEY`, `YOUSIGN_API_BASE_URL`, `YOUSIGN_WEBHOOK_SECRET` documentées dans `env.example.txt`. **5 nouveaux tests** (27 au total).

### Refactorisé (mobile — dashboard DJ, fin du découpage)
- **`DjDashboardPage.js`** (~2 380 → **~545** lignes) : logique → hooks **`useDjProfile`**, **`useDjBookings`**, **`useDjMessaging`** ; modales → **`DjChatModal`**, **`DjContractModals`**, **`DjMediaModals`** ; **`PAYMENT_TERMS_OPTIONS`** dans **`utils/djDashboardUtils.js`**.
- **Scripts** de maintenance : **`extract-dj-hooks.js`**, **`extract-dj-modals.js`**, **`build-dj-dashboard-thin.js`**.

### Refactorisé (mobile — dashboard prestataire)
- **`PrestataireDashboardPage.js`** (~860 → **~170** lignes) : hooks **`usePrestataireProfile`**, **`usePrestataireBookings`**, **`usePrestataireMessaging`** ; sections + modales sous **`components/prestataireDashboard/`** ; styles **`PrestataireDashboardPage.styles.js`**.

### Refactorisé (mobile — wizard événement booker)
- **`useBookerEventWizard.js`** (~1 060 → **~780** lignes) : brouillon AsyncStorage → **`useBookerEventWizardDraft`** ; matériel / paliers extra → **`useBookerEventWizardRental`**.

### Refactorisé (mobile — chat / contrats booker)
- **`useBookerMessaging.js`** (~740 → **~310** lignes) : éditeur iOS → **`useBookerContractEditor`** ; flux contrats DJ / lieu / prestataire → **`useBookerContractFlows`**.

### Refactorisé (mobile — page détail événement)
- **`EventDetailPage.js`** (~1 570 → **~770** lignes) : styles → **`EventDetailPage.styles.js`** ; achat billet / paliers → **`useEventDetailPurchase`** ; groupes amis → **`useEventDetailGroups`** ; mocks → **`utils/eventDetailPageUtils.js`**.

### Refactorisé (mobile — feed d’actualité)
- **`FeedPage.js`** (~1 400 → **~280** lignes) : styles → **`FeedPage.styles.js`** ; reducer / dates → **`utils/feedPageUtils.js`** ; chargement onglets → **`useFeedList`** ; likes / commentaires → **`useFeedPostEngagement`** ; signalement → **`useFeedReport`** ; cartes → **`FeedPostCard`**, **`FeedEventCard`**, **`FeedReportModal`**.

### Complété (billetterie multi-tarifs — liste événements)
- **`GET /api/events`** : **`hasMultipleTicketPrices`** + prix minimum des paliers (aligné feed / détail).
- **`EventCard`**, **`EventsPage`** (mobile + web) : badge **« dès X € »** via **`utils/eventPriceUtils.js`** ; filtre date **À venir / Passés / Tous** sur la liste mobile.

### Refactorisé (assainissement post-audit — mobile + serveur)
- **`HomePage.js`** (~1 600 → **~715** lignes) : duplication feed supprimée — branche les hooks partagés **`useFeedList`** (+ état d'erreur / annulation au démontage), **`useFeedPostEngagement`**, **`useFeedReport`** et les composants **`FeedPostCard`** (+ prop `onDeletePost` auteur), **`FeedEventCard`**, **`FeedReportModal`** ; garde-fou chargement > 20 s conservé.
- **`EventsPage.js`** (mobile) : ~150 lignes de styles morts supprimées (rendu déjà dans `EventCard`), `getAvailabilityColor` dupliqué retiré, mocks dédupliqués via **`EVENT_DETAIL_MOCK_EVENTS`**.
- **Extraction styles** : **`DjProfilePage`** (~1 605 → ~860), **`WelcomePage`** (~1 485 → ~995), **`ProfilePage`** (~1 345 → ~840), **`LoginPage`** (~835 → ~575) → fichiers `*.styles.js` (script **`extract-screen-styles.js`**).
- **`userController.js`** (serveur, ~1 700 lignes) → agrégateur + 5 contrôleurs par domaine sous **`controllers/user/`** (account, djProfile, community, venue, eventGroup) ; API `require` inchangée.
- **Nettoyage** : 29 `console.log` de debug supprimés (script **`strip-console-logs.js`**) ; `Alert.alert` informatifs → **Toast** dans `usePrestataireProfile` / dashboard prestataire ; `formatDate` dupliqué de `WelcomePage` → **`formatFeedRelativeDate`**.

### Ajouté (billetterie — phases de vente + TTC / commission)
- **Phases de vente** par palier : champs optionnels **`saleStart` / `saleEnd`** sur **`ticketTiers`** (early bird → standard → last minute) ; serveur (**`isTierOnSale`**, code **`TIER_NOT_ON_SALE`** à l'achat Stripe / démo, **`onSale`** exposé sur le détail, « dès X € » basé sur les paliers **en vente**) ; wizard booker (dates **JJ/MM/AAAA** par tarif, validation) ; **`EventDetailPage`** (paliers hors fenêtre désactivés + hint « dès le… / jusqu'au… / vente terminée »).
- **TTC / commission Nox** : prix saisis **TTC** ; récap wizard avec détail **HT / TVA 20 %**, **commission Nox 10 %** déduite du reversement organisateur et **reversement estimé** par billet (**`utils/ticketPricingUtils.js`**) — indicatif, le prix acheteur ne change pas.
- **Tests serveur** : 5 nouveaux tests phases (`normalizeTicketTiersInput`, `isTierOnSale`, `resolvePurchaseTier`, `minTierPriceEUR onlyOnSale`) — 22 au total.

---

## Semaine du 2 au 5 juin 2026

### Refactorisé (serveur — routes et `index.js` allégés)
- **`server/index.js`** : point d’entrée réduit ; enregistrement des routes via modules dédiés (**`registerEventPublicRoutes`**, **`registerDjPublicRoutes`**, **`registerProfileRoutes`**, **`registerRatingRoutes`**, **`registerMiscRoutes`**, etc.).
- **Booker** découpé sous **`server/routes/booker/`** : contrats, CRUD événements, paiements, ressources (DJs / lieux / prestataires), staff / scan.
- **Feed** sous **`server/routes/feed/`** : liste, posts, engagement (likes / commentaires), follow.
- **Chat** sous **`server/routes/chat/`** : conversations, privé, groupes, non-lus.
- **Médias / bookings** sous **`server/routes/media/`** : upload, public, invitations, listes bookings.
- **Utilitaires** extraits : **`contractHelpers.js`**, **`ratingCalculations.js`** ; **`server/lib/prisma.js`** (singleton Prisma partagé).
- **Scripts** d’extraction / découpage (`split-index-routes.js`, `split-booker-routes.js`, etc.) pour maintenance du découpage.

### Refactorisé (mobile — dashboard DJ)
- **`DjDashboardPage`** : logique éclatée en **7 sections** (`components/djDashboard/sections/` : profil, tarifs, médias, matériel, bookings, paiements, avis) + **`DjDashboardPage.styles.js`** + **`utils/djDashboardUtils.js`**.

### Refactorisé (mobile — dashboards organisateur, wizard événement & lieu)
- **`BookerDashboardPage.js`** (~4 500 → **~500** lignes) : styles → **`BookerDashboardPage.styles.js`** ; UI → **`components/bookerDashboard/`** ; logique → hooks **`useBookerProfile`**, **`useBookerEvents`**, **`useBookerMessaging`**, **`useBookerDjVenueRoute`** + **`utils/bookerDashboardUtils.js`**.
- **`BookerEventDashboardPage.js`** (~3 000 → **~210** lignes) : wizard → **`useBookerEventWizard`**, **5 étapes** sous **`components/bookerEventWizard/sections/`**.
- **`VenueDashboardPage.js`** (~2 260 → **~185** lignes) : onglets **`components/venueDashboard/sections/`** ; **`useVenueDashboard`** + **`utils/venueDashboardUtils.js`**.

### Corrigé (mobile — bundle dashboards booker & lieu / EAS)
- **`VenueChatModal`**, **`BookerEditEventModal`** : commentaires JSX orphelins avant **`<Modal>`** (échec export Metro).
- **`useBookerProfile`** : **`useEffect`** dupliqué / **`try`** incomplet après extraction du hook.
- **`BookerChatModal`**, **`BookerContractModals`**, **`BookerEditEventModal`** : chemins d’import corrigés depuis **`components/bookerDashboard/`**.

### Déployé (mobile — EAS Update OTA)
- **`npm run update:both`** : canaux **preview** (Android) et **production** (iOS) — *Refactor dashboards booker, wizard et lieu* ; runtime **1.0.0**.

### Ajouté (serveur — tests unitaires)
- **`npm test`** (`node --test`) : **`tests/validation.test.js`**, **`ticketTiers.test.js`**, **`contractHelpers.test.js`**, **`ratingCalculations.test.js`**.

### Ajouté (qualité — CI GitHub Actions)
- **`.github/workflows/ci.yml`** : sur push/PR **`railway-phase1`** / **`main`** — **`npm ci`** + **`npm test`** + **`node --check index.js`** dans **`server/`**.

### Documentation
- **`docs/AMELIORATIONS.md`** : backlog aligné sur l’état réel (multi-tarifs MVP, multi-DJ, modularisation serveur + DJ) ; **CI** tests serveur.

### Corrigé (mobile — classement DJs)
- **Menu** : entrée classement pointe vers l’écran **`ranking`** (page dédiée) au lieu d’un mauvais routage.
- **`RankingPage`** : données branchées sur **`GET /api/djs/ranking`** avec mapping API cohérent.
- **`DjRatingsPage`** : plus de chargement infini lorsqu’aucun **`djId`** n’est fourni.

### Corrigé (mobile — build dashboard DJ / EAS)
- Suppression de **JSX orphelin** après extraction des sections DJ (bundle Metro / export EAS).
- Retrait d’un **`require`** vidéo locale absente (**`gogg-tracer.mp4`**) qui cassait le bundling.

### Corrigé (mobile — création événement booker, multi-DJs)
- **`BookerEventDashboardPage`** : au retour du sélecteur DJ, **réhydratation de `djSlots`** depuis **`formData`** pour ne plus perdre les DJs / créneaux déjà choisis (remontage d’écran).

### Modifié (déploiement Railway)
- **`server/railway.json`** : démarrage avec **`npx prisma migrate deploy`** (au lieu de **`db push --accept-data-loss`**) avant **`npm start`**.

---

## Semaine du 26 au 29 mai 2026

*Suite de la billetterie multi‑tarifs (création, achat, feed — voir semaine **19–22**) ; entrées ci‑dessous = livraisons **de cette semaine** uniquement.*

### Ajouté (billetterie — palier lisible sur Mes tickets)
- **Serveur** : **`server/utils/ticketTierDisplay.js`** — **`tierLabelForTicket`** (résolution **`tierId` → libellé** via **`parseTicketTiersFromDb`** sur **`Event.ticketTiers`**).
- **API** : **`GET /api/user/me/tickets`** et **`GET /api/user/:userId/tickets`** enrichissent chaque billet avec **`tierId`** et **`tierLabel`** (null si billet legacy ou palier inconnu).
- **Mobile** : **`TicketsPage`** — ligne **« Tarif : … »** / **« Tier: … »** sous le prix lorsque **`tierLabel`** est présent ; style **`ticketTierHint`**.

### Corrigé (mobile — Mes profils, scroll Android)
- **`ProfilePage`** et **`SwitchProfilePage`** : **`paddingBottom`** du scroll basé sur **`useSafeAreaInsets`** (barre de navigation Android / edge-to-edge) pour atteindre le dernier profil (**Prestataire**, etc.) sans contenu masqué en bas.

### Documentation
- **`docs/STACK.md`** — référentiel stack (Expo/RN, Express, Prisma/PostgreSQL, Stripe, R2, Railway, variables d’env.,  client web CRA).
- **`docs/guides/WORKSHOP_PALIER_SUR_MES_TICKETS.md`** (+ corrigé **`*_SOLUTION`**) — parcours pas à pas pour la feature Mes tickets (fichiers de travail, hors CHANGELOG détaillé).

### Ops (base PostgreSQL Railway)
- **`prisma migrate deploy`** : application des migrations **`20260520103000_user_venue_max_capacity`** et **`20260520120000_event_ticket_tiers`**.
- **Dérive corrigée** : migration **`20260519200000_event_equipment_rental`** déjà appliquée en base (colonne **`equipmentRental`** existante) — marquée **`migrate resolve --applied`** puis enchaînement des migrations suivantes ; **`prisma generate`** côté serveur.

---

## Semaine du 19 au 22 mai 2026

### Ajouté (billetterie — multi‑tarifs, produit visible)
- **Serveur** (déjà en place dans cette phase) : `Event.ticketTiers`, achat Stripe / démo avec **`tierId`**, quotas par palier **`maxSold`** (voir **`server/utils/ticketTiers.js`**, **`registerTicketsAndPayments`**, **`GET /api/events/:id`** avec **`ticketTiers`** enrichi et **`hasMultipleTicketPrices`**).
- **Mobile organisateur** : wizard **`BookerEventDashboardPage`** — étape 4 : autres paliers (`label`, prix, quota optionnel), envoi **`ticketTiers`** à **`POST /api/booker/events`**, bloc récap étape 5.
- **Mobile public** : **`EventDetailPage`** — pastille prix « **dès X €** » si plusieurs tarifs, choix du palier, **`buyTicket`** / **`createTicketPaymentIntent`** avec le bon **`tierId`** ; **`FeedPage`** — préfixe **dès / from** sur les cartes événement quand **`hasMultipleTicketPrices`**.

### Ajouté (Phase 2 produit — capacité événement plafonnée par le lieu)
- **Prisma** : **`UserVenue.maxCapacity`** (`Int?`, optionnel) — capacité d’accueil max déclarée par le propriétaire du lieu ; **migration** **`20260520103000_user_venue_max_capacity`** (`prisma migrate deploy` / `prisma generate`).
- **Serveur** : **`POST /api/profile/venue`** et **`GET` / **`PUT`** `/api/user/venue/profile`** exposent **`maxCapacity`** ; export RGPD utilisateur enrichi ; **`GET /api/booker/venues`** renvoie **`maxCapacity`** ; **`POST /api/booker/events`** refuse la création si la capacité de l’événement (**`capacity`**, défaut 100 si absent) **`>`** au **`maxCapacity`** du lieu (HTTP **400**, code **`EVENT_CAPACITY_EXCEEDS_VENUE`**).
- **Mobile** : inscription **`RegisterVenuePage`**, édition **`VenueProfileEditPage`** (`maxCapacity`), API **`createVenueProfile`** / **`updateVenueProfile`** ; wizard organisateur (**`BookerEventDashboardPage`**) — texte d’aide sous le champ capacité, préremplissage si le champ est vide et que le lieu a un plafond, validation avant envoi alignée avec l’API.

### Modifié (mobile — profil Prestataire, texte disponibilités)
- **Disponibilités** (`PrestataireGenreAndAvailabilityFields`) : aide sans référence « comme un DJ », formulation centrée prestataire / réservations.

### Corrigé (mobile — bascule de profil : Lieu à nouveau proposé)
- **`SwitchProfilePage`** : la liste des types incluait **Prestataire** mais plus **Lieu (VENUE)** — impossible de repasser sur le profil lieu depuis cet écran. **Lieu** est réintégré **en plus** de Prestataire (ordre : … Organisateur → Lieu → Prestataire).

### Corrigé (serveur — démarrage `userController`)
- **`getUserProfiles`** : accolade / parenthèses manquantes après le champ **`rentalEquipmentInventory`** du profil booker — le fichier ne se chargeait plus (**`SyntaxError: Unexpected token ';'`**), bloquant tout chargement de **`userRoutes`**.

### Ajouté (serveur + mobile — profil Prestataire, MVP)
- **Modèle Prisma `UserPrestataire`** (nom commercial, téléphone pro, champs optionnels ville / pays / bio / visuels, **genres multiples**, **disponibilités**) ; **un seul profil prestataire par utilisateur** (`@@unique([userId])`).
- **API** : **`POST /api/profile/prestataire`** (création), **`PUT /api/prestataire/profile`** (mise à jour) ; **`GET /api/user/profiles`** et **`POST /api/user/switch-profile`** prennent en charge le type **`PRESTATAIRE`**.
- **Signalement** : valeur d’énumération **`PRESTATAIRE_PROFILE`** pour les cibles de signalement.
- **Mobile** : écran d’inscription **`RegisterPrestatairePage`**, entrée **Prestataire** sur **choix du type de compte**, section **Profil** + menu latéral (libellé + accès tableau de bord), méthodes **`api.createPrestataireProfile`** / **`api.updatePrestataireProfile`** ; voir aussi le flux **booking + chat + contrat** dans la sous-section ci-dessous.

### Ajouté (serveur + mobile — événement : location de matériel, catalogue NOX + inventaire booker)
- **Objectif** : à la création d’événement booker, proposer une **liste indicative** de matériel en location — **catalogue NOX par défaut (presets)** + **matériel personnel réutilisable** (inventaire booker persisté), avec sélection pour **cet événement** (presets, lignes organisateur, notes). **Aucune facturation / paiement en ligne** associé à ce bloc dans l’app (modalités hors plateforme, contrats, lieu, prestataires).
- **Prisma** :
  - **`Event.equipmentRental`** (`Json` optionnel) : snapshot après normalisation côté serveur, du type **`{ enabled, presetIds, organizerLines, notes?, snapshotAt }`** (structure exacte alignée sur **`normalizeEquipmentRentalForStorage`**).
  - **`UserBooker.rentalEquipmentInventory`** (`Json` optionnel) : liste d’articles **`{ id?, label, qty }`** pour le catalogue perso du booker.
  - **Migration** : **`20260519200000_event_equipment_rental`** — à appliquer avec **`prisma migrate deploy`** puis **`prisma generate`** selon la politique du projet.
- **Serveur** :
  - Utilitaire **`server/utils/rentalEquipment.js`** : presets serveur (**`PRESET_ITEMS`**), exposition API par langue, **`normalizeEquipmentRentalForStorage`**, **`normalizeBookerRentalInventory`**.
  - Dans **`server/routes/registerBookerOrganizerRoutes.js`** : **`GET /api/booker/rental-equipment-presets`** (query **`lang`** `fr` | `en`) ; **`PUT /api/booker/profile/rental-inventory`** (corps **`{ items }`**) ; **`POST /api/booker/events`** : accepte **`equipmentRental`**, normalise et persiste si non vide ; **`PUT /api/booker/events/:eventId`** : si la clé **`equipmentRental`** est présente dans le body, mise à jour ou **`null`** pour effacer ; **`GET /api/booker/events`** : chaque événement enrichi inclut **`equipmentRental`**.
  - **`GET /api/user/profiles`** ( **`server/controllers/userController.js`** ) : le profil booker expose **`rentalEquipmentInventory`** pour préremplir l’app.
- **Mobile booker** :
  - **`nox-mobile/api/endpointsConfig.js`** : constantes **`BOOKER_RENTAL_PRESETS`**, **`BOOKER_RENTAL_INVENTORY`**.
  - **`nox-mobile/api/methods/bookerEvents.js`** : **`getRentalEquipmentPresets`**, **`saveBookerRentalInventory`**.
  - **`nox-mobile/contexts/EventFormContext.js`** : champs **`equipmentRentalEnabled`**, **`equipmentRentalPresetIds`**, **`equipmentRentalOrganizerLines`**, **`equipmentRentalNotes`** (+ reset avec le formulaire).
  - **`nox-mobile/screens/dashboard/BookerEventDashboardPage.js`** : chargement presets + inventaire après levée du brouillon (**`draftGate`**) ; **étape détails** — toggle activation, puces presets NOX, édition du catalogue perso + bouton enregistrer le profil, chips pour inclure le matériel sur l’événement, lignes ponctuelles « cet événement seulement », notes ; **`handleCreateEvent`** envoie **`equipmentRental`** lorsque activé ; **étape récap** : section « Location de matériel » texte via **`summarizeEquipmentRentalBlurb`** + rappel non contractuel ; styles dédiés (toggle, puces, catalogue).

### Ajouté (serveur + mobile — événement : prestataire optionnel, chat, contrat)
- **Prisma** : lien **`EventPrestataire`** (comme lieu / DJ) ; messages et contrats dédiés ; migration **`20260519140000_event_prestataire_chat_contract`** (à appliquer avec **`prisma migrate deploy`** / politique du projet).
- **API** : sélection **`GET /api/booker/available-prestataires`**, rattachement à l’événement, **chat** `event-prestataire`, **contrat** (brouillon, envoi, contre-proposition, acceptation, PDF / e-mail) et côté prestataire **bookings** + **invitations**.
- **Mobile booker** : flux type DJ (**`SelectPrestatairePage`** optionnel, ligne sur la carte événement, chat + contrat dans **`BookerDashboardPage`**).
- **Mobile prestataire** : **`PrestataireDashboardPage`** — liste des bookings, modal **chat & contrat**, contre-proposition avec les mêmes champs **`ContractDraftEditorFields`** (mode DJ) + modales modalités de paiement / annulation / fin de prestation.

### Modifié (profil Prestataire — genres multiples & disponibilités type DJ)
- **Schéma** : **`prestationGenres`** (`String[]`, au moins une valeur côté API), **`availableDays`** (JSON comme DJ), **`availableStatus`** ; suppression du champ texte unique **`serviceType`** après migration **`20260519180000_prestataire_genres_availability`**.
- **API** : **`GET /api/booker/available-prestataires`** filtre **`availableStatus === true`** ; invitation **`POST …/prestataires`** refusée si le prestataire est **indisponible** ; rétrocompat corps **`serviceType`** (une chaîne) acceptée comme **un seul** genre.
- **Mobile** : composant **`PrestataireGenreAndAvailabilityFields`** ; inscription + édition depuis **`PrestataireDashboardPage`** ; PDF contrat : ligne **« Genres / prestations »**.

---

## Semaine du 13 au 15 mai 2026

### Modifié (mobile — dashboard DJ, médias)
- **Onglet Médias** : suppression de la section **AUDIO (MP3)** (upload / lecteur intégré) ; message invitant à renseigner **Spotify / SoundCloud** dans **Profil artiste** — pas de fichiers audio hébergés sur la plateforme (droits d’auteur).

### Ajouté / modifié (mobile — Spotify / SoundCloud, lecteur intégré)
- **`BuiltInStreamPlayerModal`** + **`react-native-webview`** : lecture **dans l’app** via embed Spotify officiel et widget SoundCloud, à partir des URLs stockées en profil ; ouverture dans **Spotify / SoundCloud / navigateur** reste **optionnelle** (bouton secondaire sur la fiche DJ publique).
- **Sans module audio natif supplémentaire** : déployable en **OTA** ; utilitaires **`utils/streamingEmbedUrl.js`** (`spotifyOpenUrlToEmbedUrl`, `soundcloudUrlToWidgetUrl`, **`resolveStreamingEmbed`**).
- **Fiche DJ publique** (écran **`DjProfilePage`**) : libellé principal **« Écouter dans l’app (lecteur intégré) »** ; court texte d’intro sous la section **Musique** ; si l’URL ne peut pas être convertie en embed → **alerte** avec choix (plus de **redirection silencieuse** vers le navigateur).
- **URLs Spotify** reconnues pour l’embed : pistes, albums, playlists, **artistes**, **shows / podcasts**, URI `spotify:…`, certains liens **www.spotify.com**.
- **Modal** : hauteur augmentée (~54 % de l’écran, max 560 px) ; **WebView** : **`originWhitelist`**, **`mixedContentMode`** (Android).
- **Dashboard DJ → Profil artiste** : rappel sur la lecture intégrée + boutons **« Tester la lecture intégrée (SoundCloud / Spotify) »** sous les champs correspondants (prévisualisation du même lecteur que sur la fiche publique).

### Ajouté (mobile — agenda système)
- **`expo-calendar`** : permission + plugin EAS ; **`buildNumber` iOS 7** ; export **Android** (lecture/écriture calendrier).
- **Fiche événement** & **Mes tickets** : bouton **« Ajouter à mon agenda »** — crée un événement dans le calendrier par défaut (synchro Google / iCloud selon le compte du téléphone). Fin d’événement via **`durationHours`** (sinon défaut **4 h**).

### Ajouté (API — événements / tickets)
- **`GET /api/events/:id`** : champ **`durationHours`** pour le client agenda.
- **`GET /api/user/me/tickets`** et **`GET /api/user/:userId/tickets`** : **`eventDurationHours`**.

### Ajouté (auth — connexion Apple)
- **Prisma / User** : **`appleId`** optionnel unique + migration **`20260513140000_user_apple_oauth`** (à déployer : `prisma migrate deploy`).
- **Serveur** : **`POST /api/auth/apple`** (corps **`identityToken`**) ; vérification JWKS **`appleid.apple.com`** ; **`jwks-rsa`** ; audience **`APPLE_IOS_BUNDLE_ID`** (sinon défaut **`com.nox.mobile`**).
- **Mobile (iOS)** : **`expo-apple-authentication`** ; **`AppleSignInSection`** sur l’écran connexion/inscription ; **`ios.usesAppleSignIn`**, **`buildNumber` 6** ; pas de bouton Apple sur Android (comportement natif Expo).

### Modifié (auth)
- Message erreur connexion mot de passe : compte **Google / Apple** sans MDP.

### Ajouté (auth — connexion Google)
- **Serveur** : **`POST /api/auth/google`** (corps **`idToken`**) ; vérification du jeton avec **`google-auth-library`** ; champs **`User.googleId`**, **`User.password`** optionnel (migration **`20260507140000_user_google_oauth`**) ; compte email existant : **liaison** `googleId` si absent ; inscription Google : même règles **âge / CGU** que **`/register`** ; connexion mot de passe refusée si **`password`** absent (pointer vers Google).
- **Mobile** : **`expo-auth-session`** / **`GoogleSignInSection`** ; boutons **Continuer avec Google** / **S'inscrire avec Google** si les **`EXPO_PUBLIC_GOOGLE_*_CLIENT_ID`** sont définis ; schéma d’URL **`com.nox.mobile`** dans **`app.json`**.

### Modifié (outillage dépôt)
- **`.gitignore`** : **`scripts/local-time.js`** — script perso **`node scripts/local-time.js`** pour afficher l’heure système ; modèle versionné **`scripts/local-time.example.js`** (`cp scripts/local-time.example.js scripts/local-time.js`).

### Documentation
- **`docs/AMELIORATIONS.md`** — **Phase 1 = rebuild en premier** (cycles store les plus longs ; regroupement dans un même binaire), puis phases **OTA** ; backlog inchangé (billetterie, wizard, prestataire *à trancher*, etc.).

---

## Semaine du 5 au 7 mai 2026

### Corrigé (serveur — contrats, même compte organisateur + lieu)
- **Accept / contre-proposition** (**`/api/contracts/event-venues/...`** et **EventDj** en miroir) : le rôle n’est plus **`isBooker ? BOOKER : …`** (qui forçait toujours BOOKER si les deux profils partagent le même `userId`). On déduit la partie qui doit répondre depuis **`contractSentBy`** (celui qui n’a pas envoyé la dernière version) — l’acceptation **lieu** après envoi **organisateur** fonctionne à nouveau.
- **Symptôme corrigé** : en dashboard **lieu**, après avoir coché la case, **Accepter** déclenchait une erreur (toast **« Erreur contrat »** / HTTP 400 côté API car le serveur pensait que le booker « acceptait » sa propre proposition).

### Corrigé (serveur — diagnostic « tout vide » sans log métier)
- **Contexte** : feed et messages qui ne se chargent plus alors que les logs Railway ne montraient pas d’erreur SQL évidente — pistes **429** (rate limit) et **réseau** côté app.
- **`GET /api/health`** : réponse enrichie avec **`db: true|false`** (ping Prisma) ; si **`db: false`**, PostgreSQL / `DATABASE_URL` est en cause.
- **Rate limiting** : défaut **2000** req / 15 min / IP (au lieu de 500) pour réduire les **429** qui vident le feed / les messages sans erreur SQL ; log **`[rateLimit] 429`** ; variable **`RATE_LIMIT_MAX`** documentée dans **`env.example.txt`**.

### Modifié (client mobile — requêtes API)
- Échec réseau **`Network request failed`** : log **`logger.error`** avec **`endpoint`** et **`url`** (plus visible que le simple warn).

### Modifié (outillage EAS)
- **`eas.json`** : contrainte **`cli.version`** portée à **`>=18.11.0`** (alignement avec la CLI recommandée par Expo).
- **`package.json`** : **`eas-cli`** en **`^18.11.0`** (devDependency) — **`npx eas-cli build`** utilise la même génération que le message « upgrade available » ; le bandeau « Proceeding with outdated version » disparaît après `npm install` dans **`nox-mobile`**.

### Ajouté (client + serveur — notifications push chat, MVP)
- **Serveur** : modèle Prisma **`PushDevice`** (token Expo par utilisateur) ; migration **`20260506120000_add_push_device`** ; utilitaires **`server/utils/expoPush.js`** / **`server/utils/chatPush.js`** ; routes **`POST /api/push/register`**, **`POST /api/push/unregister`** ; envoi push après **`POST`** message **DJ/booker**, **lieu**, **groupe** (`registerChatRoutes`).
- **Mobile** : **`expo-notifications`** + **`expo-device`** ; plugin dans **`app.json`** ; hook **`useExpoPushRegistration`** (permission, canal Android, enregistrement token) ; **`App.js`** : ouverture du bon dashboard + chat au **tap** sur la notification (y compris cold start via **`getLastNotificationResponseAsync`**) ; **`AuthContext`** : **`unregister`** à la déconnexion ; API **`registerExpoPushToken`** / **`unregisterExpoPushToken`**.

**Déploiement** : appliquer la migration DB (`prisma migrate deploy` sur Railway) ; **rebuild natif** (EAS) — les push ne passent pas par un simple **OTA** seul à cause du module natif.

### Modifié (client mobile — chat, quasi temps réel)
- **Booker / DJ / Lieu** : pendant que le **modal de chat** est ouvert, **rafraîchissement silencieux** des messages (~2,8 s, `useChatPoll`) — le **destinataire** voit les nouveaux messages **sans fermer la conversation** ; pas de spinner ni toast en boucle ; **scroll** vers le bas seulement si la liste a changé (évite de tirer l’utilisateur quand il remonte l’historique sans nouveau message).

### Modifié (client mobile — scan & staff, retour visuel)
- **`ScanTicketPage`** : après lecture d’un QR, **plein écran assombri** + **carte résultat** plus lisible (icône plus grande, texte multiligne) avec **animation spring** ; **viseur** en **quatre coins** façon lecteur pro (plus de rectangle plein).
- **`StaffEventsPage`** : **état vide** enrichi (icône QR, titre, texte d’aide) au lieu d’une seule ligne.

---

## Semaine du 28 au 30 avril 2026

### Modifié (client mobile — Android, aperçu PDF contrat)
- **PDF.js hors ligne** : plus de chargement depuis jsDelivr dans **`ContractPdfPreviewModal`** — bundles **`pdfjs-dist`** embarqués dans **`assets/pdfjs/`** (extensions **`.pdfjs`**), **`metro.config.js`** (`assetExts`), script **`scripts/copy-pdfjs-assets.js`** exécuté en **`postinstall`** ; copie unique vers le cache Expo puis **`file://`** pour le worker et le rendu canvas (texte d’aide **`pdfOfflineHint`** aligné sur l’embarqué).

### Modifié (client mobile — wizard « Créer un événement » booker)
- **`BookerEventDashboardPage`** : brouillon AsyncStorage **rechargé sans alerte** (plus de dialogue *Brouillon / Reprendre / Effacer / Plus tard*) ; lien **« Nouvel événement — effacer le brouillon »** sous l’aide d’étapes → reset du formulaire, suppression de la clé locale, toast de confirmation (FR/EN) ; après **`createEvent`** réussi, le brouillon est **systématiquement** effacé du stockage (comportement explicite dans le code).
- **Sélection DJ / lieu dans le wizard** : correction d’une **course critique** au retour depuis le profil — **`applyEventDraft`** ne s’exécute plus si **`routeParams`** indiquent un retour sélection (**`isReturnFromVenueOrDjPicker`**) ; l’init des **créneaux** à l’étape 3 ignore ce retour pour ne pas écraser le **`useLayoutEffect`** ; **`hasInitializedSlots`** est posé après application DJ depuis les **`routeParams`** (évite la perte du DJ choisi).

### Corrigé (serveur — billets / Stripe)
- **`registerTicketsAndPayments`** : injection de **`stripePublishableKey`** depuis **`index.js`** dans **`deps`** (variable utilisée pour **`POST /api/payments/create-ticket-intent`** mais absente du module → **`ReferenceError`** et **500** « Erreur serveur » à l’achat).

### Ajouté (scan billets — mode test « any day »)
- **Serveur** : **`POST /api/events/:eventId/scan-ticket`** — si **`SCAN_TICKET_TEST_SECRET`** (≥ 8 car.) est défini et le body contient **`scanTestSecret`** identique, la contrainte **jour de l’événement** est contournée (en complément de **`SCAN_TICKET_ALLOW_ANY_DAY`** / **`ONGOING`** / même jour UTC). Documenté dans **`server/env.example.txt`**.
- **Serveur (Railway)** : si **`SCAN_TICKET_ALLOW_ANY_DAY`** est **absent**, le scan hors jour est **autorisé** lorsque l’API tourne sur Railway (détection **`RAILWAY_PUBLIC_DOMAIN`** / **`RAILWAY_ENVIRONMENT`** / **`RAILWAY_SERVICE_NAME`**) ; en **local** sans ces variables, comportement **strict** (sauf secret test / **`ONGOING`** / même jour UTC). **`SCAN_TICKET_ALLOW_ANY_DAY=false`** dans les variables Railway restaure la contrainte jour.
- **Mobile** : **`ScanTicketPage`** — interrupteur *« Test : scan hors jour événement »* (bandeau visible sauf **`EXPO_PUBLIC_HIDE_SCAN_TEST_UI`** ; switch actif si **`EXPO_PUBLIC_SCAN_TICKET_TEST_SECRET`** ≥ 8 car. aligné serveur) ; envoi du secret via **`api.scanTicket`** ; persistance AsyncStorage ; correction constante **`BOOKER_EVENTS_REFRESH_FLAG`** pour le refresh dashboard. **`docs/FEATURE_STAFF_QR.md`** mis à jour.

### Corrigé (client mobile — scan billets)
- **`ScanTicketPage`** : ouverture de l’écran → **ErrorBoundary** (*« Oups »*) causée par des identifiants manquants (**`shouldShowScanTestToggle`**, **`SCAN_TEST_SECRET`**, **`SCAN_ANY_DAY_TEST_STORAGE`**, **`BOOKER_EVENTS_REFRESH_FLAG`**) — déclarations rétablies en tête de fichier.
- **Bandeau « test scan hors jour »** : invisible sur **build prod / OTA** car **`__DEV__`** était faux et aucune variable Expo n’était posée — le bandeau est **affiché par défaut** sur l’écran scan (interrupteur actif seulement si secret Expo + serveur alignés) ; masquage opt-in via **`EXPO_PUBLIC_HIDE_SCAN_TEST_UI=true`**.

### Corrigé (serveur — prévisualisation PDF contrats / chat)
- **`server/utils/contractPreview.js`** : **`normalizeContractPayload`** (JSON sain, pas de tableau racine ni structure exotique) ; résolution du profil DJ par **`userId: ed.djId`** avec repli sur **`UserDj.id`** si besoin ; e-mail DJ via **`djProfile.userId`** ; objets **`eventDjPreview`** / **`eventVenuePreview`** limités aux champs utiles au PDF (suppression du spread du row Prisma complet qui pouvait provoquer *« Erreur génération PDF »*).
- **`server/routes/registerBookerOrganizerRoutes.js`** : **`require('../utils/contractPreview')`** et **`require('../utils/contractEmail')`** (chemins corrects depuis **`routes/`** ; **`./utils/...`** provoquait **`MODULE_NOT_FOUND`**, **500** sur **`POST …/preview-pdf`** et e-mails contrat signé). Logs **`preview-pdf`** (DJ & lieu) avec **`message`** et **stack** pour diagnostic Railway.

### Modifié (config build)
- **`nox-mobile/app.json`** : **`ios.buildNumber`** porté à **4**.

---

## Semaine du 21 au 24 avril 2026

### Corrigé (client mobile — stabilité & feed)
- **Crash au lancement** (« Oups ! Une erreur est survenue » / ErrorBoundary) : **`WelcomePage`** et **`FeedPage`** utilisaient encore **`useFocusEffect`** sans import valide et sans **`NavigationContainer`** (navigation custom). Bloc retiré ; **cache-bust** des avatars sur **pull-to-refresh** (`fetchFeed(true)`) ; **`HomePage`** alignée.
- **Changement de profil** : **`api/methods/coreAuth.js`** — ajout des imports **`logger`** et **`apiCache`** utilisés dans **`switchProfile`** (invalidation cache après succès), supprimant l’erreur du type *property 'logger' doesn't exist*.
- **Création de post avec image** : **`CreateFeedPostPage`** — import **`Toast`** en **export default** (plus de **`{ Toast }`**) ; correction de l’erreur *Element type is invalid… undefined* à l’affichage du toast.
- **Upload image feed** : **`api/methods/feed.js`** — import **`logger`** pour **`uploadFeedPostImage`** (logs / catch cohérents avec le reste de la couche API).
- **Toasts invisibles** : **`DrawerContent`** (OTA, erreurs menu) et **`RatingModal`** — montage du composant **`Toast`** + **`hideToast`** ; fragment JSX corrigé dans **`RatingModal`**.

### Modifié (client mobile — affichage des images de posts)
- **`api/normalizeMediaUrl.js`** : pour les URLs **`/uploads/`**, réécriture vers l’origine de **`API_CONFIG.BASE_URL`** lorsque l’hôte est **`localhost` / `127.0.0.1`** ou différent de l’API (fichiers servis par le backend, inaccessibles depuis le téléphone avec une ancienne base d’URL). **`trim`** des chaînes ; logique tunnel **`trycloudflare.com`** conservée.
- **`HomePage`**, **`WelcomePage`**, **`FeedPage`** : image de post **`normalizeMediaUrl(item.imageUrl || item.image)`** pour tolérer un éventuel champ **`image`**.

### Note (hors code)
- **Build iOS / EAS** : erreur Apple **403 — PLA Update available** : acceptation du **Program License Agreement** (et accords App Store Connect en attente) sur le compte **Apple Developer** / **Account Holder** ; pas de correctif dans le dépôt.

### Modifié (refactor — dette technique)
- **Client mobile — couche API** : le monolithe `api/config.js` est découpé en **`endpointsConfig.js`**, **`http.js`** (requêtes, cache, retry), **`normalizeMediaUrl.js`**, **`apiMethods.js`** (assembleur) et le dossier **`api/methods/`** (`coreAuth`, `emailPassword`, `profiles`, `bookerEvents`, `bookerStaff`, `chat`, `feed`, `admin`). Les imports applicatifs restent **`from '.../api/config'`** ; comportement des appels inchangé.
- **`getBookerProfile`** : utilise directement **`apiRequest(USER_PROFILES)`** au lieu de **`api.getUserProfiles`** (suppression de la dépendance circulaire lors du chargement du module).
- **Méthodes booker** : suppression d’un doublon **`publishEventToFeed`** dans l’objet API (deux entrées identiques ; seule la version avec **`API_CONFIG.ENDPOINTS.BOOKER_EVENTS`** est conservée).

### Modifié (refactor — serveur)
- **Validation créneaux DJ** : **`parseHmClock`** et **`djSlotFitsEventWindow`** sont déplacés dans **`server/utils/djSlotWindow.js`** ; **`server/index.js`** les importe (comportement identique).
- **`server/lib/prisma.js`** : instance unique **`PrismaClient`** partagée par **`index.js`** et les modules de routes (plus de second **`new PrismaClient()`** dans l’entrée serveur).
- **Routes extraites de `index.js`** : **`routes/registerAdminAndReports.js`** (bootstrap, seed démo, **`/api/admin/*`**, **`POST /api/reports`**, modération signalements / événements / feed) et **`routes/registerChatRoutes.js`** (tous les **`/api/chat/*`**, constante **`MAX_CHAT_MESSAGE_LENGTH`** locale au module). Enregistrement juste après le healthcheck ; chemins HTTP inchangés.
- **Suite refactor serveur** : **`routes/registerTicketsAndPayments.js`** (achat billets classique, webhook Stripe, intents / confirmation, **`/api/payments/me`**, tickets utilisateur), **`routes/registerFeedRoutes.js`** (feed, follow, notifs feed, upload image post — chemins fichiers via **`SERVER_ROOT`**), **`routes/registerBookerOrganizerRoutes.js`** (disponibilités booker, événements organisateur, contrats DJ/lieu, staff, scan, amis, etc.). Enregistrement après **`eurosToCents`** / multer selon les dépendances ; **`index.js`** nettement raccourci, comportement API inchangé.

---

## Semaine du 14 au 17 avril 2026

### Ajouté
- **Organisateur — participants (billets)** : composant **`BookerTicketHoldersSection`** (`components/BookerTicketHoldersSection.js`) — filtre par nom (champ affiché dès **plus de 3** porteurs), compteur si le filtre réduit la liste, message si aucun résultat.
- **Android — quitter l’app** : double appui sur **Retour** depuis **Accueil** ou **Bienvenue** (~2,5 s) pour **`exitApp`**, avec toast « Appuyez encore pour quitter » / équivalent EN (`App.js`).
- **Aperçu PDF contrat (Android)** : texte d’aide **`pdfOfflineHint`** — rappel que l’aperçu peut dépendre du réseau (PDF.js) ; en cas d’écran vide, utiliser ouvrir / partager (`ContractPdfPreviewModal`).

### Modifié
- **`BookerEventDashboardPage`** : le composant **`Toast`** est monté (comme sur les autres écrans) — les erreurs de validation et de création d’événement s’affichent au lieu de sembler « sans effet » ; contrôle explicite du **token** avant envoi.
- **`BookerDashboardPage`** : bloc liste des porteurs de billets délégué à **`BookerTicketHoldersSection`** (mêmes styles `ticketHoldersBlock` / lignes) ; **tirer pour actualiser** la liste **« Mes événements »** (`RefreshControl` + `getBookerEvents`, indicateur de chargement en **`Colors.primary`**).
- **Accessibilité** : **`WelcomePage`** / **`HomePage`** / **`FeedPage`** — modales **signalement** et **suppression de post** ; cartes **post** (profil, j’aime, commentaires, partage indisponible, signalement / suppression) ; **champ commentaire** et **envoi** ; cartes **événement** ; **`EventDetailPage`** (retour, signalement, liens lieu / DJ / organisateur, groupe d’amis, CGV, achat, notation, modal d’invitation) ; **`TicketsPage`**, **`PurchasesPage`**, **`ScanTicketPage`**, **`StaffEventsPage`** — `accessibilityRole` / `accessibilityLabel` (et `accessibilityState` / `accessibilityHint` le cas échéant) sur retour et actions principales.
- **`FeedPage`** : le bouton **signaler** n’est affiché que si le post **n’est pas** le vôtre (aligné avec l’écran d’accueil).
- **`WelcomePage`** : suppression du **code mort** de l’ancien **menu bas** (déjà remplacé par le drawer latéral) — plus de `{false && …}`, d’animation `translateY` ni de styles associés.

### Scan billets → présence (participants)
- **Backend** (`POST /api/events/:eventId/scan-ticket`) : fenêtre de scan élargie — **même jour (UTC)** **ou** événement **ONGOING** **ou** override **`SCAN_TICKET_ALLOW_ANY_DAY=true`** ; réponse enrichie avec **`ticket.holderDisplayName`** et **`entered: true`**.
- **Mobile** : après scan réussi, flag **AsyncStorage** pour rafraîchir la liste événements / porteurs au retour sur **`BookerDashboardPage`** ; **`ScanTicketPage`** affiche le nom du participant validé.

### Création d’événement — délai minimal (7 jours)
- **Backend** (`POST /api/booker/events`) : la date de l’événement doit être **au moins 7 jours après aujourd’hui** (calendrier, même logique que le contrôle « date passée »). Variable **`EVENT_MIN_LEAD_DAYS`** (`0` = désactiver, défaut `7`). Documenté dans **`server/env.example.txt`**.
- **Mobile** (`BookerEventDashboardPage`) : **date minimum** sur les sélecteurs, validation avant envoi, texte d’étape 1. **`EXPO_PUBLIC_EVENT_MIN_LEAD_DAYS=0`** dans l’environnement de build pour désactiver côté UI (aligné avec le serveur pour tests type « événement aujourd’hui »).
- **Suppression événement (booker)** : variable **`BOOKER_ALLOW_DELETE_WITH_TICKETS=true`** sur le serveur pour lever le blocage « ticket(s) déjà vendu(s) » (cleanup de test uniquement) ; suppression des **DjRating / VenueRating** liés à l’événement avant effacement. Documenté dans **`server/env.example.txt`**.
- **`BookerEventDashboardPage`** : correction bouton **Suivant** / **Confirmer et créer** — le prix **0 €** (ou `price` numérique `0` depuis un brouillon) ne doit pas désactiver le bouton (`!price` est vrai pour `0` en JavaScript).
- **`BookerEventDashboardPage`** / **`EventFormContext`** : retour depuis la sélection **lieu** ou **DJ** — l’étape du formulaire ne repart plus à l’**étape 1** alors que la sélection est conservée (étape initiale depuis `routeParams`, **étape du wizard persistée** dans le contexte si les params ne sont pas fiables au 1er rendu, brouillon « Reprendre » qui ne réécrase plus l’étape ni le lieu en cas de retour avec sélection, action **`replaceVenue`** prise en charge comme **`select`**).

---

## Semaine du 7 au 10 avril 2026

### Ajouté
- **EAS Update (OTA)** : vérification au **lancement** de l’app en build production (`EASUpdateOnLaunch` dans `App.js`) — si une mise à jour est disponible : `fetchUpdateAsync` puis `reloadAsync` (même logique que le bouton « Vérifier » du tiroir). Inactif en mode développement (`__DEV__`).
- **Liste des participants (billets) pour l’organisateur** : `GET /api/booker/events` enrichi avec **`ticketHolders`** (nom affichable depuis le profil Communauté / username, statut, indicateur d’entrée). Sur **`BookerDashboardPage`**, bloc **« Participants (billets) »** sous Staff / Scanner pour faciliter le contrôle à l’entrée.

### Modifié
- **Emails contrat** (`server/utils/contractEmail.js`) : libellés **« contrat accepté »** (objet, titre HTML, corps, pied de page) à la place de « contrat signé », alignés sur l’acceptation dans l’app NOX ; versions FR / EN.
- **Build iOS** : synchronisation du **`expo.ios.buildNumber`** dans `app.json` avec EAS (`autoIncrement` après builds / soumissions).
- **Création d’événement (organisateur)** : (`BookerEventDashboardPage`, `EventFormContext`, `BookerDashboardPage`)
  - Libellés **étape 5** : plus de « Paiement » — **récapitulatif** avec précision *aucun Stripe à cette étape* ; fil d’étapes « Récap ».
  - **Avertissement** sur le bloc « coûts » : montants **indicatifs** (lieu estimé, DJ via contrats).
  - **Brouillon** AsyncStorage (`@nox_booker_event_creation_draft_v1`) : reprise / effacement / « plus tard » au premier chargement ; sauvegarde différée tant que le formulaire n’est pas vide.
  - **Image de couverture** (optionnelle, étape Détails) : choix galerie → **upload après** `POST /api/booker/events` (`uploadEventImage`).
  - **Modal succès** : rappel des prochaines étapes (chats, contrats) ; CTA **Voir mes événements** avec `highlightEventId` sur le dashboard ; correction **`setShowMyEvents`** inexistant → **`setActiveSection('events')`**.
  - **Rappel des champs requis** sous l’indicateur d’étapes (par étape).

### Corrigé
- **Aperçu PDF contrat (Android)** : écran gris dans le WebView — l’iframe `data:application/pdf` n’est pas rendue par Chrome WebView. **`ContractPdfPreviewModal`** : sur Android, rendu des pages en **canvas via PDF.js** (scripts jsdelivr + worker) à la place de l’iframe.

### Modifié (UI/UX — lot 1)
- **Jetons de couleur** : `constants/colors` utilisé davantage (**`App`**, tiroir, **`BookerDashboardPage`**, **`EmptyState`**, **`ContractPdfPreviewModal`**).
- **Android — bouton Retour** : `NavigationContext` : historique initial vide + **`tryHardwareBack`** ; dans **`App`**, `BackHandler` appelle **`tryHardwareBack`** (sinon comportement système, ex. quitter l’app). **`Drawer`** : Retour ferme le menu en priorité.
- **Menu latéral** : libellés **FR/EN** selon la langue, **icônes Ionicons** à la place des emojis pour les entrées, liens légaux et boutons OTA / déconnexion ; **`accessibilityRole` / `accessibilityLabel`** sur les entrées principales ; bouton flottant menu et fermeture avec libellés accessibles bilingues.
- **Aperçu PDF** : bouton **« Ouvrir / partager le PDF (autre appli) »** via **`expo-sharing`** (repli si WebView / réseau défaillants).
- **Dépendance** : **`expo-sharing`**.

### Modifié (UI/UX — lot 2)
- **Palette** : Migration **`#FF1744` / `#0b0b0e`** → **`Colors.*`** sur l’essentiel de l’app mobile (écrans profils, événements, auth inscription, welcome, composants `EventCard`, `Logo`, `ErrorBoundary`, lecteurs média, etc.) ; seule **`constants/colors.js`** conserve les hex sources.
- **Accessibilité** : **`HomePage`** / **`FeedPage`** (actualiser, notifications, poster, réessayer, onglets « Pour tous / Abonnements ») ; **`LoginPage`** (modes connexion / inscription, mot de passe oublié, afficher le mot de passe, boutons principaux) ; **`AccountTypePage`** (retour, cartes type de compte).

---

## Semaine du 31 mars au 4 avril 2026

### Corrigé
- **Modale édition / contre-proposition contrat (iOS)** : Touches inactives sur les champs, listes (modalités, type d’accord, etc.) et boutons — dû notamment à **plusieurs `Modal` empilés** (éditeur + PDF ou éditeur + pickers) et à un **`ScrollView` sans hauteur bornée** dans un overlay centré.
  - **Éditeur** : sur iOS, contenu dans des `View` (sans `KeyboardAvoidingView` sur l’overlay), carte à **hauteur fixe** (~88 % de l’écran), `ScrollView` en `flex: 1`, `nestedScrollEnabled` / `removeClippedSubviews={false}` selon les cas.
  - **Aperçu PDF** : fermeture de l’éditeur avant d’ouvrir le PDF ; **réouverture de l’éditeur** si l’utilisateur annule l’aperçu (délai sur iOS).
  - **Listes (paiement, deal, annulation, fin d’événement)** : sur iOS, **masquage temporaire de l’éditeur** le temps du sous-modal, puis réaffichage à la fermeture — évite deux modales plein écran simultanées.
  - Fichiers : `BookerDashboardPage.js`, `DjDashboardPage.js`, `VenueDashboardPage.js`.
- **`ContractPdfPreviewModal`** : alignement avec Expo SDK 54 (`expo-file-system/legacy`), états de chargement cohérents ; **Android** : affichage PDF via document HTML + iframe `data:application/pdf;base64` lorsque l’affichage direct fichier/WebView échoue.
- **Dashboard DJ** : crash / erreur React (« hooks ») — les `useMemo` (`contractEventEndOptions`, `contractEventWindowHint`) étaient après un `if (loading) return`, donc **pas appelés** au premier rendu puis appelés ensuite. Déplacés **au-dessus** du retour « chargement » ; les `useState` (`processingInvitation`, modales de refus) déjà regroupés **avant** tout `useEffect`.
- **Chat — carte contrat (iOS)** : un **`Pressable` englobait toute la carte** (résumé + boutons « Voir le PDF », « Envoyer », etc.), ce qui pouvait faire **jouer l’animation de pression sans exécuter** le `onPress` des boutons. Désormais : **`TouchableOpacity` uniquement sur le bloc résumé** (titre, détails, mentions) pour ouvrir l’éditeur ; les **actions sont en dehors**, au même niveau dans la carte (`BookerDashboardPage`, `DjDashboardPage`, `VenueDashboardPage`).
- **Aperçu PDF depuis le chat (iOS)** : **deux `Modal` plein écran** (conversation + aperçu PDF) provoquaient des **touches inactives** et, après **Accepter** ou **Envoyer**, retour sur le dashboard avec sensation de **fenêtre invisible** — le flag **`reopenChatAfterContractRef`** n’était pas consommé. Sur iOS : **fermer le modal chat** avant d’ouvrir le PDF ; à la **fermeture** ou la **confirmation** du PDF, **rouvrir le chat** si besoin (sans réouvrir l’éditeur le cas échéant). Le bouton **Accepter** envoie aussi un **`previewPayload`** cohérent (Booker, DJ, Lieu).

### Modifié
- **EAS / soumission iOS (TestFlight)** : `eas.json` — profil **production** avec `distribution: "store"` ; `cli.appVersionSource: "local"` (prérequis CLI à venir) ; `ios.autoIncrement: true` sur le profil production pour limiter les erreurs *duplicate build* ; `app.json` — `expo.ios.buildNumber` porté à **2** après rejet App Store Connect (*build 1* déjà utilisé pour la version **1.0.0**).
- **Flux contrat (mobile)** : bouton **« Voir le contrat (PDF) »** avant la **case à cocher** (lecture confirmée) ; mode **`previewOnly`** dans `ContractPdfPreviewModal` (fermeture après lecture) ; brouillon organisateur avec libellé dédié et **Envoyer** désactivé tant que la case n’est pas cochée ; libellés d’acceptation alignés sur la lecture du PDF (`contractPayload.js`).
- **UI — Organisateur / Lieu** : en-têtes (titres sans coupures absurdes, `minWidth` / taille), **ligne DJ** sur les cartes événement (nom + chat sur une ligne, **badges** sur une deuxième ligne avec `flexWrap`), **onglets** du dashboard lieu en **`ScrollView` horizontal** (plus de `flex: 1` sur chaque onglet), cartes **réservations** (titre sur plusieurs lignes si besoin, distinction **Chat** plein / **Annuler** en contour).

---

## Semaine du 24 au 27 mars 2026

### Ajouté
- **Infos légales (contrats)** : Champs légaux sur les profils Organisateur (`UserBooker`), Lieu (`UserVenue`) et DJ (`UserDj`) — raison sociale, adresse, SIRET, représentant légal / nom civil selon le type, etc.
  - Backend : migration Prisma, création et mise à jour des profils ; **édition autorisée une seule fois** tant que les champs légaux sont vides, puis lecture seule
  - API : `getUserProfiles` expose ces champs ; `phonePro` inclus pour le mapping booker
- **Inscription** : Section optionnelle « Infos légales (pour les contrats) » sur les formulaires Organisateur, Lieu et DJ
- **Édition de profil** : Section « Infos légales » sur BookerDashboard, VenueProfileEditPage et DjDashboardPage ; **bannière** lorsque les champs sont encore vides pour inciter à les compléter

### Corrigé
- **VenueProfileEditPage** : La sauvegarde du profil lieu n’envoyait pas les champs légaux au backend — corrigé dans `handleSave` ; rechargement du profil après enregistrement

### Modifié
- **PDF des contrats** : Contenu et articles alignés sur les modèles `docs/contract-templates/` (prestation DJ et lieu/organisateur) — commission NOX 10 % sur cachet DJ, articles 1–11 / 1–12, typologie `dealType` pour le contrat lieu (`fixed_rent` par défaut si non renseigné) ; emails des parties injectés dans le PDF ; champs optionnels via `contractPayload` (`eventEnd`, `equipment`, `dealType`, parts, `noxFee`, etc.)
- **UI contrats (mobile)** : `constants/contractPayload.js` + `ContractDraftEditorFields` / `DealTypePickerModal` — brouillon et contre-propositions enrichis (type d’accord lieu, fin de prestation, matériel, clause financière, partages %, minimum garanti, accord personnalisé, commission NOX optionnelle) ; Booker, Lieu et DJ envoient le JSON complet au backend pour alimenter le PDF
- **`.gitignore`** (racine) : exclusion de fichiers locaux non nécessaires au runtime (`RESEND_CONFIGURATION_PATRON.txt`, `Untitled-1`, `client/build/`, `docs/contract-templates/`)

### Ajouté
- **Création d’événement — créneaux DJ** : Pour chaque DJ, plage horaire (début / fin en `HH:mm`) dans la fenêtre « heure de début + durée » de l’événement. Répartition automatique du temps quand plusieurs DJs, modifiable via pickers ; récap affiche nom + créneau.
  - **Prisma** : `EventDj.slotStart`, `EventDj.slotEnd` (optionnels) ; migration `20260324130000_event_dj_slot_times`
  - **API** : `POST /api/booker/events` accepte `djSlotAssignments` (même ordre que `djIds`) ; validation serveur des créneaux par rapport à `time` + `durationHours`
  - **Mobile** : `BookerEventDashboardPage`, `EventFormContext` (`djSlotAssignments`, synchro avec `addDj` / `removeDj`)
- **Navigation sélection DJ (création événement)** : Même logique que pour le lieu — passage de `returnTo: 'bookerEventDashboard'` jusqu’à `DjProfilePage` (`navigate(returnTo || 'bookerDashboard', …)`) pour revenir au formulaire sur l’étape DJs après choix du profil (`SelectDjPage`, `DjProfilePage`).

### Corrigé
- **Validation créneaux DJ** : `slotFitsEventWindow` renvoyait un objet `{ ok }` alors que l’app testait `if (!slotFitsEventWindow(…))` — toujours truthy, donc aucune validation. Retour **booléen** ; validation immédiate au choix d’heure dans le picker.
- **Aperçu PDF avant envoi du contrat** : Expo SDK 54 — `expo-file-system` sans `/legacy` fait **échouer** `writeAsStringAsync` → « PDF indisponible ». Import **`expo-file-system/legacy`** ; normalisation du base64 ; repli **data URL** si pas de `cacheDirectory` ; état **préparation** du fichier.
- **Crash des dashboards (ErrorBoundary « Oups ! Une erreur est survenue »)** : `ContractPdfPreviewModal` utilisait **`showSpinner`** non défini (merge incomplet). Ajout de **`filePreparing`**, **`showSpinner = loading || filePreparing`** et **`canConfirm`** cohérent.

---

## Semaine du 17-19 mars 2026

### Ajouté
- **Staff & scan de billets** : Les organisateurs peuvent ajouter des profils Communauté comme amis, les assigner comme staff sur des événements (rôle scan QR) et scanner les billets à l'entrée
  - Backend : modèles `BookerCommunityFriend`, `EventStaff`, champ `Ticket.scannedAt` ; endpoints `GET/POST /api/booker/friends`, `GET /api/community/booker-friend-requests`, `PUT /api/booker/friends/:id/respond`, `GET/POST/DELETE /api/events/:eventId/staff`, `POST /api/events/:eventId/scan-ticket`, `GET /api/community/staff-events`
  - Scan autorisé uniquement le jour de l'événement (vérification date)
  - Mobile : BookerFriendsPage (amis organisateur), CommunityFriendsPage onglet « Orga » (demandes reçues), EventStaffPage (liste staff + ajout parmi les amis), ScanTicketPage (caméra QR), StaffEventsPage (événements où je suis staff)
  - Navigation : boutons « Staff » et « Scanner billets » sur chaque carte d'événement (BookerDashboard) ; entrée menu « Scanner billets » pour profil Communauté (événements staff)
- **Envoi des contrats signés par email** : Quand un contrat (Organisateur ↔ DJ ou Organisateur ↔ Lieu) est signé par les deux parties, un email récapitulatif est envoyé automatiquement à chacun (événement, montant, acompte, modalités de paiement)
  - Backend : `server/utils/contractEmail.js`, appelé depuis les endpoints accept contrat
- **Contrats en PDF** : Lorsqu'un contrat est signé par les deux parties, un PDF formaté est généré et joint à l'email envoyé à l'organisateur et au DJ/lieu
  - Contrat DJ : sections Organisateur (nom, raison sociale, adresse, SIRET), DJ (nom d'artiste, nom civil, adresse, SIRET, TVA), objet (événement, date, lieu), conditions financières, annulation, notes, signatures
  - Contrat Lieu : sections Organisateur, Lieu (raison sociale, représentant légal, adresse, SIRET), objet, conditions financières, annulation, notes, signatures
  - Backend : `server/utils/contractPdf.js` (pdfkit), `server/utils/mailer.js` (support pièces jointes)

### Modifié
- **Sécurité** :
  - JWT_SECRET requis en production (pas de fallback) — `utils/jwtConfig.js`
  - Quantité tickets : validation entière + plafond 50 par achat — `parseTicketQuantity`
  - Rate limit admin bootstrap/seed : 5 req/heure par IP
  - Messages chat : limite 5000 caractères (anti-abus)
- **Emails transactionnels rebrandés Nox** : Sujets (contrats, vérification, mot de passe oublié) et `RESEND_FROM` utilisent « Nox »
- **Affichage DJ** : Correction du bug « [object Object] » sur la ligne DJ (EventCard, EventDetailPage, EventsPage client) — support du format `djs` en objets `{ artistName }`

### Corrigé
- **Sécurité** : JWT_SECRET obligatoire en prod, validation quantité tickets, rate limit admin, limite longueur messages chat (voir Modifié)
- **Config Resend** : `env.example` et `.env` mis à jour pour `noreply@nox.world` (domaine vérifié)

---

## Semaine du 10-13 mars 2026

### Ajouté
- **Refus / annulation avec raisons** : Menu déroulant de raisons (indisponible, tarif non adapté, déjà engagé, lieu non adapté, genre non adapté, autre) pour DJ et Lieu lors d’un refus ou d’une annulation
- **Annulation après acceptation** : DJ et Lieu peuvent annuler un booking déjà accepté (statut CANCELLED), avec sélection de raison
- **Remplacement après annulation** : L’organisateur peut remplacer un DJ ou un lieu annulé/refusé — bouton « Remplacer le lieu » quand le lieu a annulé, bouton « + Ajouter / Remplacer un DJ » pour les slots libérés
  - Backend : endpoint `POST /api/booker/events/:eventId/venues`, `getBookerEvents` retourne `venueNeedsReplacement` et `djIds` (actifs uniquement)
- **Ajout de DJ à tout moment** : Le bouton « + Ajouter / Remplacer un DJ » est visible pour tous les événements (même sans DJ), permettant d’ajouter des DJ après la création de l’événement
- **Noms cliquables sur la page détail événement** : Clic sur le nom du DJ → profil DJ ; organisateur → profil organisateur ; lieu → profil lieu
  - Backend : `GET /api/events/:eventId` retourne `djs` (tableau `{ userId, djId, artistName }`), `booker: { id, name }`, `venue: { id, venueName }`
- **Publication sur le feed** : Choix explicite de publier un événement sur le feed — possible uniquement après validation de tous les contrats (DJ et lieu)
  - Backend : champ `publishedOnFeed` sur Event, endpoint `POST /api/booker/events/:eventId/publish-to-feed`, feed filtré sur `publishedOnFeed=true`
  - Mobile : bouton « Publier sur le feed » dans BookerDashboard (affiché quand tous contrats signés), badge « Publié sur le feed »
- **Contrat + chat Organisateur ↔ Lieu** : Même système que DJ ↔ Organisateur (EventVenue, négociation contrat, chat privé, notifications)
  - Backend : routes chat/contrat EventVenue, unread-count et mark-all-read incluant les messages lieu
  - Mobile : BookerDashboard (bouton chat lieu sur chaque événement), VenueDashboard (onglet Réservations + modal chat/contrat)
  - Notifications : navigation vers le chat lieu depuis les notifications push (openChatEventVenueId)

### Modifié
- **Rate limiting** : Passage de 100 à 500 requêtes / 15 min par IP pour éviter le blocage du Feed

### Corrigé
- **Modalités paiement (DJ)** : Contre-proposition — sélection des modalités en section déroulante inline (évite les modals imbriqués qui bloquaient les touches)
- **Sélection lieu (création event)** : Retour correct vers le formulaire de création (bookerEventDashboard) au lieu du dashboard principal ; reste sur l’étape Lieu pour afficher la sélection

---

## Semaine du 3-6 mars 2026

### Ajouté
- **Version web** : Client React avec WelcomePage, auth, feed, événements, profil, tickets
- **Blocage mineurs** : Date de naissance + case "Je certifie avoir 18 ans" à l'inscription
- **Préparation sortie** : Pages légales (CGU, CGV, mentions, confidentialité), case CGU obligatoire à l'inscription
- **RGPD** : Export des données et suppression de compte dans ProfilePage
- **Sécurité backend** : Helmet, CORS, rate limiting

### Modifié
- **Booker → Organisateur** : Remplacement de "Booker" par "Organisateur" dans toute l'interface (labels, titres, descriptions)
- **Drawer** : Un seul bouton "Connexion" (inscription via onglet sur la page login)
- **LoginPage** : Suppression du bouton "Créer un compte" (amenait à AccountType avant compte, redondant avec onglet Inscription)
- **Notifications contrat** : Message dans le chat quand une offre est proposée, une contre-proposition envoyée ou un contrat accepté/signé (déclenche la notification push existante)

### Modifié
- **Contrats** : Le statut de paiement passe à « Paiement en attente » (PENDING) après validation du prix (contrat signé)
- **Accompte** : Passage en pourcentage (%) au lieu d'un montant fixe en €
- **Modalités de paiement** : Menu déroulant avec les options — jour booking, j-1 prestation, j+1 prestation, j+15, j+30
- **Page négociation (iPhone)** : Contenu scrollable pour éviter que le clavier masque les champs (KeyboardAvoidingView + ScrollView)

### Corrigé
- **validation.js** : Suppression du bloc d'export dupliqué (SyntaxError)

---

## Semaine du 24-27 février 2026

### Ajouté
- **Système d'amis (Communauté)** : API + page "Mes amis" avec recherche par pseudo, onglets Amis/Demandes
- **Mes Profils** : Hub central pour gérer tous les profils (Communauté, DJ, Organisateur, Lieu)
- **Profil Communauté** : Édition avec photo, bannière, pseudo et genres (chips)
- **Profil Lieu (Venue)** : profileImage, bannerImage, API, page VenueProfileEditPage
- **Groupes d'événements** : Créer groupe, inviter amis, accepter/refuser invitations
- **Mailer** : Support Resend (3000/mois gratuit) + SMTP
- **Vérification email** : Envoi code, confirmation, mot de passe oublié
- **Bouton Feed** : Accès rapide au feed depuis le menu drawer

### Modifié
- **Drawer** : "Mon Profil" → "Mes Profils", ajout "Mes amis" (profil Communauté)
- **ProfilePage** : Hub avec boutons "Modifier" par type de profil
- **getUserProfiles** : Ajout profileImage pour DJ et Venue

### Corrigé
- **CommunityProfileEditPage** : Layout (avatar écrasé, overlap bannière)
- **Inscription Gmail** : Logs, sanitization email, affichage erreurs
- **Login/inscription** : Colonne username manquante, script ensure-user-username
- **Feed Prisma** : select+include incompatibles sur relation dj
- **Photos profil DJ** : Sync UserDj + fallback DjMedia
- **Anti-spam vérif email** : Bypass si code expiré, délai 30s
- **Feed loading loop** : Correction boucle infinie
- **Recherche amis** : Debounce, feedback, section "Ajouter un ami"
- **Toast** : Remplace Alert à l'inscription

---

## Semaine du 18-21 février 2026

### Ajouté
- **Abonnements** : Suivre / ne plus suivre un profil DJ ou Organisateur
- **Feed Abonnements** : Onglets "Pour tous" | "Abonnements" (style X)
- **Profils Organisateur publics** : Page publique avec bouton Suivre

### Modifié
- **Toast** : Remplace Alert.alert pour les messages simples

### Corrigé
- **Navigation** : Lien vers profil DJ/Organisateur depuis le feed
- **Feed following** : Parenthèse en trop dans la requête

---

## Comment maintenir ce fichier

À chaque fin de semaine (ou quand tu fais un push important), ajoute une entrée sous **Semaine du … au …** :

- **Ajouté** : Nouvelles fonctionnalités
- **Modifié** : Changements dans des fonctionnalités existantes
- **Corrigé** : Corrections de bugs

Si aucune section pour la semaine en cours n'existe, crée-la en haut du fichier.
