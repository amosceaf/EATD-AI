# EATD AI — connexion Neon et configuration IA

## Infrastructure existante
- Projet Neon : `EATD-AI`, PostgreSQL 17, région `aws-eu-central-1` (Frankfurt).
- Base : `eatd_ai`, branche `main`.
- Neon Auth (Managed Better Auth) et vérification e-mail OTP.
- Origine autorisée de l'application : `https://amosceaf.github.io`.
- Neon Data API activée ; politiques RLS existantes à préserver.
- Bucket privé : `eatd-ai-student-files`.
- Fonction `noria` active : `https://br-spring-block-bh7nz2k6-noria.compute.c-10.eu-central-1.aws.neon.tech/`.
- Neon AI Gateway activé sur la branche principale.

## Fonction IA commune
La fonction `noria` est conservée pour maintenir la compatibilité avec l'interface actuelle. Elle doit accepter les dix identifiants ECUE et sélectionner le profil pédagogique correspondant. Elle vérifie le JWT Neon Auth avant tout appel au modèle.

## Variables et secrets
Les variables déjà présentes sur la fonction sont à conserver :
- `NEON_AI_GATEWAY_BASE_URL`
- `NEON_AI_GATEWAY_TOKEN` (secret)
- `NEON_AUTH_BASE_URL`
- `NEON_AUTH_JWKS_URL`
- `NORIA_MODEL`

À ajouter lorsque la clé sera fournie :
- `GROQ_API_KEY` — secret privé de la fonction Neon ; ne pas le mettre dans GitHub ni dans le frontend.

Paramètres facultatifs :
- `AI_DEFAULT_PROVIDER=groq` après ajout et test de la clé, ou `gpt` pour conserver le Gateway comme fournisseur par défaut.
- `GROQ_MODEL` pour choisir le modèle Groq.
- `OLLAMA_MODEL=qwen2.5:3b` pour le mode local.

## Où placer la clé Groq
Dans la console Neon : projet EATD-AI → branche main → Functions → fonction noria → variables d'environnement / secrets. Ajouter le nom exact `GROQ_API_KEY` et coller la clé dans le champ secret, puis enregistrer et redéployer la fonction. Ne jamais envoyer la clé dans une conversation, un commit GitHub, un fichier JavaScript ou une variable `VITE_*`. Je demanderai la clé uniquement quand le code et l'emplacement serveur seront prêts.

## Mode local
Le serveur FastAPI du dossier `backend/local` se lance uniquement sur `127.0.0.1:8000` et appelle Ollama sur `127.0.0.1:11434`. Il utilise le modèle local déjà installé `qwen2.5:3b`. Il ne sera jamais l'adresse utilisée par les étudiants sur le site public : leurs requêtes passent par la fonction Neon.

## Vérifications obligatoires
1. Test de compilation et de syntaxe du frontend et du backend local.
2. Test de l'endpoint public avec un JWT valide et un JWT invalide.
3. Test de routage des dix profils.
4. Test GPT via Neon AI Gateway.
5. Après ajout de la clé, test Groq sans jamais afficher la clé.
6. Test du mode Ollama sur le PC local.
7. Vérification des erreurs, CORS, tailles de requêtes et absence de secrets dans le dépôt.
8. Test final depuis l'interface avec un compte étudiant.

## Données pédagogiques et sécurité
Les cours existants sont des structures de travail et ne doivent pas être présentés comme des supports officiels UVCI validés. Les documents étudiants et les conversations restent privés ; les règles RLS et le bucket privé existants doivent être préservés.
