# EATD AI — connexion Neon et état du backend

## Infrastructure Neon
- Projet : EATD-AI ; PostgreSQL 17 ; région AWS eu-central-1 (Frankfurt).
- Base : eatd_ai ; branche : main.
- Neon Auth (Managed Better Auth) : e-mail/mot de passe, vérification e-mail OTP obligatoire.
- Origine de confiance : https://amosceaf.github.io.
- Neon Data API activée pour le schéma public.
- Neon Object Storage : bucket privé existant `eatd-ai-student-files`.
- Aucune chaîne DATABASE_URL ni aucun secret PostgreSQL ne sont intégrés au frontend.

## Données pédagogiques
- 10 ECUE dans `public.ecues`.
- 10 cours et 40 sections (4 par ECUE).
- Les cours sont en statut `draft` : il s'agit de structures pédagogiques génériques, pas de supports officiels UVCI. Ils ne doivent pas être présentés comme des cours institutionnels validés.

## Connexion déjà intégrée
- `auth.js` initialise le SDK maintenu `@neon/neon-js` et la connexion Neon Auth.
- Un écran d'inscription/connexion apparaît avant l'espace étudiant.
- Inscription avec prénom, nom, e-mail et mot de passe ; connexion ; déconnexion.
- Les comptes doivent valider leur adresse par OTP avant de pouvoir accéder aux données.
- Après connexion, le profil étudiant est créé dans `student_profiles` si nécessaire.
- Le progrès ECUE est restauré depuis `ecue_progress` et synchronisé via Neon Data API.
- La Data API reçoit le JWT de Neon Auth ; les autorisations sont contrôlées par PostgreSQL RLS.

## Sécurité et limites à ne pas masquer
- RLS est activé sur les 20 tables du schéma public.
- Les données personnelles (profils, documents, progression, réglages, conversations, devoirs) sont filtrées par l'identité Neon Auth.
- Les tables de cours/ECUE sont lisibles par les utilisateurs authentifiés ; les cours actuels sont des brouillons.
- Les droits d'insertion et de mise à jour du profil sont limités pour empêcher un étudiant de s'attribuer un rôle administrateur.
- Les tables de questions d'évaluation ne sont pas exposées à l'API étudiante.
- Le contrôle e-mail actuel est provisoire : le formulaire et la règle de profil vérifient la présence de « uvci », mais le suffixe officiel exact n'a pas été fourni. Ce n'est PAS une restriction serveur complète des créations de comptes Neon Auth. Il faut confirmer le domaine officiel puis ajouter un contrôle serveur réellement bloquant.
- Les documents personnels sont encore enregistrés localement dans le navigateur. Le bucket privé est prêt, mais l'envoi/téléchargement depuis l'interface et les URL signées ne sont pas encore intégrés.
- Le forum, les conversations IA, les évaluations et les paramètres ne sont pas encore entièrement reliés à l'API.
- La voix et les agents IA ne sont pas encore connectés.
- Aucune inscription réelle ni aucun test complet à deux comptes n'a été effectué dans cette phase ; le parcours doit être vérifié après déploiement.

## Étapes restantes
1. Confirmer le suffixe exact des e-mails UVCI pour verrouiller l'inscription côté serveur.
2. Tester inscription OTP, connexion, profil et progression avec un vrai compte étudiant autorisé.
3. Migrer les documents vers le bucket privé avec des URL signées et contrôle d'accès.
4. Relier les paramètres, forum, évaluations et conversations à la Data API.
5. Tester l'isolation entre deux comptes, les erreurs d'accès et la restauration de session.
6. Ajouter les supports pédagogiques officiels autorisés, puis faire valider le contenu.

## Règles de sécurité
- Ne jamais committer DATABASE_URL, mot de passe PostgreSQL, clé privée ou secret serveur.
- Ne pas accorder de privilèges anonymes sur les tables étudiantes.
- Toute nouvelle table contenant des données personnelles doit avoir RLS, des politiques adaptées et des privilèges explicites avant exposition via Data API.
