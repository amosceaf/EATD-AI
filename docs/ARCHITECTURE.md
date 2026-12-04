# Architecture technique — EATD AI

## Principes
- Construire par étapes, avec des modules indépendants et des commits réguliers.
- Réutiliser un socle commun pour les dix ECUE et spécialiser chaque assistant par une configuration pédagogique.
- Ne jamais stocker de secret dans le navigateur ou dans GitHub.
- Préserver la confidentialité des documents et des conversations des étudiants.

## Architecture cible
```
Navigateur : React + TypeScript + Vite
                 | HTTPS
                 v
API : Python + FastAPI
        |              |
        v              v
Supabase           Fournisseur IA
PostgreSQL         API distante ou Ollama local
Auth + Storage
```

Les appels aux fournisseurs IA passent par le backend. Les clés secrètes restent dans les variables d'environnement du serveur. Supabase gère les comptes, les données et les fichiers privés; les politiques Row Level Security (RLS) isolent les données de chaque utilisateur.

## Frontend
- React, TypeScript et Vite.
- Interface responsive mobile et ordinateur.
- Composants réutilisables : navigation, cartes ECUE, recherche, espaces de cours, paramètres.
- Thèmes prévus : clair, sombre, rose et bleu.
- Langues prévues : français et anglais.
- Cette première interface utilise uniquement des données statiques de démonstration.

## Backend prévu
- Python 3.11+ et FastAPI.
- Modules futurs : profils, ECUE, conversations, documents, évaluations et progression.
- Validation des entrées, gestion des erreurs, limites de débit et journaux sans secrets.
- Secrets en variables d'environnement, jamais dans le dépôt.

## Données Supabase prévues
- profiles : profil et rôle.
- courses : catalogue des dix ECUE.
- course_resources : ressources pédagogiques.
- conversations et messages : échanges avec les assistants.
- documents : métadonnées des documents importés.
- progress : activités et progression.
- assessments et results : évaluations et résultats.

Toutes les données privées devront être protégées par RLS. Les documents seront conservés dans des espaces de stockage privés et servis après vérification des autorisations.

## IA pédagogique
- Un orchestrateur commun et une configuration dédiée à chaque ECUE.
- Deux modes : conversation libre et cours guidé.
- Priorité aux ressources pédagogiques autorisées et aux documents fournis par l'étudiant.
- Signaler les incertitudes et permettre de retrouver les sources quand c'est possible.
- Les assistants ne remplacent pas les enseignants et ne garantissent pas les résultats.
- Ollama peut être utilisé pour des essais locaux, mais ne sera pas une dépendance obligatoire du site.

## Sécurité et confidentialité
- Inscription réservée aux adresses étudiantes UVCI, selon une règle de validation à confirmer.
- Ne jamais exposer les clés Supabase service_role ou les clés IA.
- RLS, validation côté serveur, contrôle des types et tailles de fichiers, sauvegardes et règles de conservation.
- Collecter uniquement les données nécessaires.
- Ne pas laisser croire à une approbation institutionnelle de l'UVCI sans autorisation.

## Ordre de réalisation
1. Dépôt, structure et interface initiale.
2. Installation locale et compilation de vérification.
3. Ajustements responsive et composants.
4. Authentification et profil étudiant.
5. Catalogue des dix ECUE.
6. Backend et base de données.
7. Agent Bureautique pilote.
8. Importation et recherche dans les documents (RAG).
9. Déclinaison des neuf autres assistants.
10. Voix, évaluations, progression, forum et paramètres.
11. Tests de sécurité, accessibilité et déploiement.

## Limites de cette version
Le dépôt contient actuellement un prototype frontend. Il n'y a pas encore d'authentification réelle, de base Supabase, de backend, d'assistant IA connecté ni de stockage de documents.
