# Architecture technique — EATD AI

## Objectif
Faire fonctionner les dix assistants pédagogiques avec un moteur commun, des profils spécialisés par ECUE et une séparation stricte entre l'interface, l'authentification, les données et les fournisseurs de modèles.

## Architecture cible
```
Navigateur (GitHub Pages : React/Vite + interface existante)
        | HTTPS + JWT Neon Auth
        v
Neon Function "noria" — API IA commune
        |-- vérification JWT (JWKS Neon Auth)
        |-- validation, limites et profils ECUE
        |-- routage du modèle
        |      |-- Neon AI Gateway : modèles GPT
        |      |-- Groq API : modèles rapides (clé serveur)
        |      |-- Ollama : uniquement sur le poste local de développement
        |
        +--> Neon PostgreSQL / RLS (données pédagogiques)
        +--> Neon Object Storage privé (documents)
```

## Fournisseurs et modes d'exécution
- **GPT hébergé** : Neon AI Gateway, déjà activé sur le projet EATD-AI. Les identifiants Gateway restent dans les variables secrètes de la fonction.
- **Groq hébergé** : API compatible OpenAI, activée lorsque la variable secrète `GROQ_API_KEY` est ajoutée au backend. Le modèle est configurable via `GROQ_MODEL`.
- **Local** : Ollama sur le PC du développeur, avec `qwen2.5:3b` déjà installé. Le service local écoute uniquement sur `127.0.0.1:8000` et appelle Ollama sur `127.0.0.1:11434`. Ce mode sert aux essais sur ce PC ; il n'est jamais utilisé par les étudiants sur le site public.
- Aucun navigateur étudiant ne reçoit une clé Groq, Gateway, ni un secret de fournisseur. Ne jamais mettre ces valeurs dans le dépôt GitHub, le HTML ou les fichiers JavaScript publics.

## Moteur commun et dix profils
Le même endpoint reçoit un identifiant ECUE et applique un profil pédagogique serveur : Bureautique, Droit, Management général, Sociologie générale, Médias sociaux, Algorithme et programmation 1, Entrepreneuriat, Expression écrite, Recherche documentaire et Anglais 1. Chaque profil définit sa discipline, ses consignes, son ton et ses objectifs. L'historique et le contexte documentaire sont limités et validés avant l'appel au modèle.

## Authentification et sécurité
- Chaque requête hébergée doit présenter un JWT Neon Auth valide ; le backend le vérifie avec le JWKS Neon Auth.
- CORS est limité aux origines de l'application et aux origines locales de développement.
- Les entrées, tailles de messages et longueurs d'historique sont validées côté serveur.
- Les clés fournisseurs sont des secrets de déploiement Neon, jamais des variables publiques Vite (`VITE_*`).
- Les erreurs ne renvoient jamais de clé, de jeton ou de contenu de variable d'environnement.
- Les conversations et documents doivent rester isolés par utilisateur avec RLS et contrôles d'accès côté serveur.
- Les documents importés dans le navigateur ne sont pas automatiquement transmis au modèle : l'étudiant doit activer explicitement l'utilisation de son support.

## Données Neon
Le projet utilise Neon Auth, PostgreSQL, Neon Data API avec RLS, et le bucket privé `eatd-ai-student-files`. Les schémas existants et leurs politiques doivent être conservés. Toute nouvelle table étudiante nécessite RLS et des privilèges explicites avant exposition.

## Déploiement et configuration
- La fonction existante `noria` est conservée pour ne pas casser l'URL déjà appelée par le frontend ; elle devient l'API commune des dix agents.
- Secrets existants à préserver : `NEON_AI_GATEWAY_BASE_URL`, `NEON_AI_GATEWAY_TOKEN`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`, `NORIA_MODEL`.
- Secret à ajouter ensuite : `GROQ_API_KEY`. Paramètres non secrets possibles : `AI_DEFAULT_PROVIDER`, `GROQ_MODEL`, `OLLAMA_MODEL`.
- Le mode local utilise le serveur FastAPI du dossier `backend/local`, séparé de la fonction publique.

## État et limites
Le projet possède déjà une fonction NORIA déployée, l'authentification Neon et le Gateway. La clé Groq n'est pas encore configurée. La disponibilité réelle de chaque fournisseur et le parcours complet de chaque agent doivent être testés avec une session étudiante après configuration des secrets. Les assistants sont des aides pédagogiques et ne remplacent pas les enseignants.
