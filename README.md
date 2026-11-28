# Bricola

## Présentation

Bricola est une application mobile React Native/Expo locale. Elle distingue strictement deux rôles fixes :

- **Client** : publie des missions, consulte ses candidatures et accepte une candidature.
- **Freelance** : consulte les missions, recherche/filtre/trie, puis postule.

Une personne qui veut les deux rôles doit créer deux comptes. Les comptes, sessions, missions et candidatures sont enregistrés localement avec AsyncStorage.

> **Limite importante** : cette application est une démonstration pédagogique. Les comptes locaux ne constituent pas une authentification sécurisée pour la production. Le hachage utilise SHA-256 avec un sel, mais il ne remplace pas bcrypt/PBKDF2/Argon2 ni les protections serveur.

## Environnement

- Node.js recommandé : 20 LTS ou 22 LTS
- Expo SDK 58, React Native 0.88.1, React 19.3.0
- React Navigation 7
- AsyncStorage 2.2.0
- Jest 30.5.2 avec jest-expo
- expo-crypto

## Installation et lancement

1. Extraire le projet.
2. Exécuter `npm install`.
3. Exécuter `npx tsc --noEmit`.
4. Exécuter `npm test -- --runInBand`.
5. Exécuter `npx expo start`, puis scanner le QR code avec l’application Expo Go (téléphone sur le même réseau Wi-Fi) ou appuyer sur `a` pour ouvrir l’émulateur Android.

Aucun fichier `.env` ni aucune clé externe n’est nécessaire.

## Comptes de démonstration

- Client : `client1@demo.tn` / mot de passe fictif `demo1234`
- Freelance : `freelance1@demo.tn` / mot de passe fictif `demo1234`

Sur l’écran de connexion, les puces « Client démo » et « Freelance démo » préremplissent ces identifiants.

## Jeu de test complet

1. Ouvrir **Créer un compte** et créer un nouveau client.
2. Se connecter automatiquement, ouvrir **Publier**, puis remplir une mission valide.
3. Se déconnecter depuis **Profil**.
4. Créer un compte freelance, ou choisir « Freelance démo » puis se connecter.
5. Ouvrir une mission, appuyer sur **Postuler** et envoyer un message avec un tarif positif.
6. Se déconnecter.
7. Se reconnecter avec le client ayant publié la mission.
8. Ouvrir **Mes missions**, sélectionner la mission et accepter la candidature du freelance.

Cette méthode doit produire une mission `Attribuée`, une candidature `Acceptée` et les autres candidatures `Refusées`.

Rechercher / filtrer (freelance) : dans **Missions**, taper « application », choisir la compétence « react native », budget min. 2000, tri « budget » → seules les missions correspondantes s’affichent, de la plus chère à la moins chère.

Cas négatifs :

- **Format invalide** : postuler à une mission avec le tarif « abc » → message « Le tarif proposé doit être un nombre positif. », aucune candidature créée.
- **Doublon** : avec « Freelance démo », postuler à « Intégration maquette e-commerce » (déjà candidat) → message « Vous avez déjà postulé à cette mission. ».

## Authentification sociale

Google et Facebook utilisent par défaut un sélecteur fictif intégré. Il affiche « Mode démonstration — comptes fictifs » et propose des profils avec des adresses `@example.com`. Ces profils ne sont pas réels.

Un premier compte social demande ensuite un rôle. Une seconde connexion social réutilise le même compte. Une adresse déjà utilisée avec un autre fournisseur ou avec un compte local est refusée.

### Mode OAuth réel facultatif

Copier `.env.example` vers `.env` et renseigner uniquement les identifiants autorisés :

- `EXPO_PUBLIC_GOOGLE_CLIENT_ID` depuis Google Cloud Console, client OAuth configuré pour l’application.
- `EXPO_PUBLIC_FACEBOOK_APP_ID` depuis Meta for Developers.

Dans `src/auth/socialAuth.ts`, les clés conditionnelles permettent une évolution vers expo-auth-session et expo-web-browser. Aucun identifiant n’est requis pour le projet, les tests ou la démonstration. Le lancement réel avec Facebook n’est pas fiable dans Expo Go : un développement build Android peut être nécessaire. Le redirect URI exact doit être enregistré dans chaque console fournisseur.

## Navigation et données

- Non connecté : AuthStack (Accueil, Connexion, Création, Choix du rôle social).
- Compte client : onglets Mes missions, Publier, Profil.
- Compte freelance : onglets Missions, Mes candidatures, Profil.

État temporaire : champs de formulaires, filtres et erreurs UI.
État UI : écrans ouverts, chargement et sélection temporaire.
Données sauvegardées : utilisateurs, session, missions et candidatures.

La navigation conserve l’état tant que l’écran reste monté ou que la pile ne change pas. Recharger Expo restaure les données sauvegardées. Fermer complètement l’application restaure la session tant que l’utilisateur n’a pas choisi « Se déconnecter ». Le bouton « Réinitialiser les données de démo » restaure le seed, supprime la session et retourne à l’authentification.

## Limites

- Aucun backend ni serveur : rien ne dépend d’un serveur indisponible, l’application fonctionne hors ligne (seul `npx expo start` doit tourner sur le PC pendant le développement).
- Aucune permission sensible (caméra, localisation…) ni matériel particulier n’est demandé ; un émulateur Android suffit.
- Aucun secret ni véritable compte Google/Facebook requis.
- Les données sont locales à l’appareil.
- Pas d’email vérifié, pas de récupération de mot de passe, pas de paiement, notifications ou messagerie.
- La garde brute-force est limitée à 30 secondes en mémoire dans l’écran de connexion.

## Tests

Exécuter : `npm test -- --runInBand`

La suite couvre les règles historiques T1–T8 et au moins neuf contrôles d’authentification A1–A9 : inscription, rôles, connexion, session, doublons, validations, permissions et social login.

Contrôle TypeScript : `npx tsc --noEmit`

Export éventuel : `npx expo export --platform android`

## Seed enrichi et migration

Les données fictives comprennent 4 clients, 6 freelances, 20 missions et plus de 25 candidatures. Les missions affichent catégories, niveaux, villes, dates relatives et candidatures cohérentes. Une mission attribuée possède exactement une candidature acceptée.

`SEED_VERSION` dans `src/storage/storage.ts` vaut 2. Si la version locale est plus ancienne, l'application réensemence les données une seule fois au démarrage. Les données restent conservées lorsque la version est déjà égale.
