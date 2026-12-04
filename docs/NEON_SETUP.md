# EATD AI — connexion Neon et état du backend

## Infrastructure vérifiée
- Projet Neon : EATD-AI (PostgreSQL 17, région AWS eu-central-1 / Frankfurt).
- Base : eatd_ai ; branche par défaut : main.
- Neon Auth (Better Auth) est provisionné.
- Authentification e-mail/mot de passe activée avec vérification e-mail obligatoire (OTP).
- Origine de redirection autorisée : https://amosceaf.github.io
- La base contient les tables de profils, ECUE, cours, sections, ressources, documents étudiants, progression, évaluations, forum et conversations IA.

## Données pédagogiques initialisées
- 10 ECUE déjà présents dans public.ecues.
- 10 espaces de cours créés dans public.courses.
- 40 sections de cours créées dans public.course_sections (4 par ECUE).
- Les cours sont au statut draft : il s'agit de plans de travail génériques, pas de supports officiels UVCI. Ils doivent être complétés et validés à partir des documents pédagogiques autorisés.

## Limite importante : le site n'est pas encore connecté à la base
Le dépôt actuel déploie un site statique GitHub Pages (HTML/CSS/JavaScript). Le navigateur ne doit jamais recevoir une chaîne DATABASE_URL ni un mot de passe PostgreSQL. Le JavaScript existant conserve encore plusieurs données dans localStorage/IndexedDB. Neon Auth est provisionné mais le formulaire d'inscription/connexion du site n'est pas encore relié au SDK d'authentification. Les opérations de base de données doivent passer par un backend/API sécurisé.

## Étapes techniques restantes
1. Ajouter le SDK client Neon Auth dans le frontend et connecter les écrans d'inscription, connexion, déconnexion et réinitialisation de mot de passe.
2. Appliquer une règle serveur qui refuse les inscriptions hors domaine étudiant UVCI (le contrôle ne doit pas être uniquement dans le navigateur). Le suffixe exact de l'adresse UVCI autorisée doit être confirmé.
3. Ajouter une API serveur (Neon Function ou backend FastAPI hébergé) qui vérifie les sessions et applique l'autorisation par étudiant.
4. Configurer les secrets serveur hors Git, puis déployer l'API.
5. Migrer les documents de localStorage/IndexedDB vers un stockage privé, avec contrôle d'accès par étudiant.
6. Relier les vues ECUE, progression, ressources, forum et conversations à l'API ; tester avec deux comptes étudiants pour vérifier l'isolation.
7. Déployer et vérifier le parcours complet sur GitHub Pages.

## Sécurité
- Ne jamais committer DATABASE_URL, mots de passe, clés privées ou secrets d'authentification.
- Ne pas activer d'accès SQL direct depuis le navigateur.
- Les inscriptions ne doivent pas être considérées comme réservées aux étudiants tant que le contrôle serveur du domaine UVCI n'est pas installé.
