# Déclaration des sources

Le projet Bricola a été développé avec l’aide d’un assistant de programmation IA nommé **GitHub Copilot** (MAI Code 2 Flash). L’assistant a proposé la structure, une partie du code, les tests et les documents selon les consignes du mini-projet.

Le projet s’appelait initialement « FreelanceHub ». **Claude Code** (assistant IA d’Anthropic) a ensuite été utilisé pour :

- renommer le produit en **Bricola** (nom affiché, `app.json`, `package.json`, clés AsyncStorage `@bricola:*`, sel de démonstration, scripts ZIP, documents) ;
- créer le logo (`assets/logo.svg`) et générer les icônes (`icon.png`, `android-icon-*.png`, `splash-icon.png`, `favicon.png`, `logo.png`), puis l’intégrer dans `WelcomeScreen`, `SignUpScreen` et `AppHeader` ;
- recalculer le hachage du mot de passe de démonstration après le changement de sel (`src/data/seed.ts`, `jest.setup.ts`) ;
- exécuter l’application dans Expo Go sur un émulateur Android (Pixel 10 Pro XL, Android 17), prendre les captures de `captures/` et rédiger `rapport.html` / `rapport.pdf`.

Vérification : `npx tsc --noEmit` sans erreur, `npm test -- --runInBand` 20/20, parcours manuels sur émulateur (connexion refusée puis démo, candidature en double et tarif invalide refusés, candidature valide, persistance après arrêt forcé, acceptation par le client).

## Bibliothèques utilisées

- React 19.3.0
- React Native 0.88.1
- Expo SDK 58
- React Navigation 7 (`@react-navigation/native`, `native-stack`, `bottom-tabs`)
- `@react-native-async-storage/async-storage` 2.2.0
- `react-native-safe-area-context` 5.11.1
- `react-native-screens` 4.30.1
- `react-native-gesture-handler` 3.3.0
- `expo-status-bar`
- `expo-crypto` 58 (hachage SHA-256 local de démonstration)
- OAuth réel facultatif : `expo-auth-session` et `expo-web-browser`, non installés dans le mode requis
- Jest 30.5.2 / `jest-expo` 58
- TypeScript 6.0.3

## Travail des étudiants

Les étudiants **Salim Amri** et **Mohamed Amine Bennacef** ont consulté, revu, compris et testé le code. Ils peuvent expliquer les modèles, les règles pures, le contexte, la persistance, la navigation et les cas négatifs.

## Vérifications effectuées

- 20 tests Jest exécutés avec succès (`npm test`).
- Contrôle `npx tsc --noEmit` réussi sans erreur.
- La connexion sociale est simulée par profils fictifs sauf clés `.env` futures optionnelles.
- Aucun identifiant OAuth ou secret n’est enregistré dans le dépôt.

## Modifications propres des étudiants

<!-- Les étudiants peuvent préciser ici les personnalisations qu’ils ont réellement réalisées. -->

Ajout/modification effectuée : _à compléter par les étudiants_

Date : _à compléter_

Signatures :

- Salim Amri : ………………
- Mohamed Amine Bennacef : ………………
