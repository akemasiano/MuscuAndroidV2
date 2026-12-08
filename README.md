# MuscuAndroidV2 — PWA

Migration web de [MuscuAndroid](../MuscuAndroid). Cette PWA conserve les trois vues et les données de l’app Android : séances par jour, bibliothèque d’exercices et suivi des biceps gauche/droit et des épaules. Les 40 illustrations d’exercices Android sont incluses. Elle fonctionne sur téléphone et ordinateur et peut être installée depuis un navigateur compatible.

## Parité avec l’application Android

Les trois vues principales reprennent l’organisation mobile de MuscuAndroid :

- **Semaine** : numéro ISO, série hebdomadaire, navigation par semaine, sélection du jour, coches de séances et indicateurs de hausse, cartes illustrées avec dernière performance et saisie actuelle. Le lien d’export JSON reste sur cet écran comme dans l’APK.
- **Ajouter à la séance** : choix de l’exercice avec son ancienneté, aperçu des positions Départ et Fin, rappel de la dernière performance, séries/répétitions/poids préremplis, commandes +/− et aperçu actualisé avant enregistrement. Les séries et répétitions évoluent par pas de 1 ; le poids évolue par pas de 0,25 kg et son bouton + répète au maintien (50 ms après l’appui long). Cliquer sur une entrée permet de la modifier ou de la supprimer.
- **Mes exercices** : recherche insensible aux accents, vignette, dernière performance et ancienneté ; création et modification conservent les deux images facultatives.
- **Mensurations** : cartes des biceps gauche/droit et des épaules, dernière valeur et date relative, variation et courbe lorsque plusieurs dates sont disponibles, puis historique modifiable. Les boutons + et − répètent au maintien par pas de 0,1 cm.

La navigation mobile conserve les trois onglets fonctionnels Android et ajoute un onglet Compte en bas pour l’import/export JSON et la déconnexion. Les formulaires s’adaptent à l’écran tactile ; l’authentification, les comptes partagés, la file de synchronisation hors ligne et le bouton de mise à jour restent ceux de la PWA.
## Connexion et données partagées

La connexion utilise Supabase Auth avec le même projet et les mêmes comptes que `limpiezaCasa` et `DomesticInventory`. La table Auth existante `auth.users` est partagée ; aucun compte ni table `users` supplémentaire n’est créé. L’accès aux données Muscu est isolé par identifiant de compte : un compte autorisé dans les autres apps peut se connecter, mais ne voit que son suivi Muscu.

Le schéma déjà exécuté crée les tables `public.muscu_exercises`, `public.muscu_workout_entries` et `public.muscu_measurements`, ainsi que le bucket privé `muscu-exercise-images`. La PWA utilise directement ces tables, leurs règles RLS, et la colonne `source_id` pour les séances et mensurations. Il n’est pas nécessaire d’exécuter un second script de création. La connexion Auth réutilise `auth.users` ; les lignes métier sont filtrées par le compte connecté.
La configuration publique est dans [`supabase-config.js`](supabase-config.js). Elle contient une clé publishable du projet partagé, jamais une clé `service_role`. Le code d’accès à la table est protégé par les politiques RLS.

## Migrer depuis Android

1. Dans la dernière version de MuscuAndroid, ouvrir **Semaine** puis **Exporter toutes mes données pour la version web**.
2. Enregistrer `muscu-sauvegarde.json` sur l’appareil utilisé pour la PWA.
3. Se connecter avec son compte existant, ouvrir **Données**, puis choisir ce fichier.
4. Vérifier le nombre d’exercices, séances et mensurations, puis confirmer l’import.

Le format `muscu-android-backup-v1` est conservé. L’import reprend les identifiants, dates, séries, répétitions, charges, mesures et images exportées. Il remplace le suivi Muscu du compte connecté ; il est donc conseillé de faire un export JSON avant import si ce compte contient déjà des données. L’export depuis la PWA produit le même format pour sauvegarde.

## Déploiement et synchronisation

Le workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) publie automatiquement le site sur GitHub Pages à chaque push sur `main` et peut aussi être déclenché depuis GitHub Actions. Dans **Settings → Pages**, sélectionner **GitHub Actions** comme source. Le workflow publie les fichiers nécessaires, les illustrations et le client Supabase, puis attribue un cache versionné à chaque publication. Lorsqu’une nouvelle version est détectée, Muscu affiche un bouton **Mettre à jour**. Après le clic, le service worker active cette version, supprime les anciens caches Muscu et recharge l’application. Les autres caches du navigateur, les changements en attente dans le stockage local et les données Supabase ne sont pas effacés.

Après une modification, la PWA enregistre une copie locale en attente et tente la synchronisation Supabase après 500 ms. Si le réseau est indisponible, elle conserve la file par compte dans le stockage local du navigateur et la renvoie au retour en ligne. Elle vérifie aussi les changements partagés toutes les 15 secondes lorsque l’application est visible, puis au retour dans l’application. Un problème de stockage local ou une réponse Supabase refusée apparaît dans le statut de synchronisation.
## Lancer localement

Servir le dossier par HTTP sur `localhost` (un serveur statique suffit), puis ouvrir l’adresse dans un navigateur. Le service worker nécessite HTTPS ou localhost. Une première connexion et synchronisation demandent Internet. Les données privées restent sur Supabase et ne sont jamais mises dans le cache du service worker.

Pour publier, héberger le contenu du dossier à la racine d’un site HTTPS. Tous les chemins sont relatifs pour autoriser un hébergement dans un sous-répertoire. Le workflow GitHub Pages versionne automatiquement le cache de chaque publication.
