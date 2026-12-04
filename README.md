# EATD AI — Apprendre autrement. Comprendre profondément. Réussir durablement.

Plateforme éducative intelligente destinée en premier lieu aux étudiants de la filière **e-administration et transformation digitale (EATD)** de l'UVCI.

## Vision
Proposer un espace d'apprentissage organisé autour des 10 ECUE, avec des assistants pédagogiques IA, des cours guidés, une conversation libre, l'importation de documents personnels et des outils de révision.

## État du projet
**Phase 1 — Fondations et interface initiale.** Le dépôt contient le socle frontend et la documentation d'architecture. L'authentification, la base de données et les connexions IA seront ajoutées dans des étapes distinctes.

## Stack retenue
- Frontend : React + TypeScript + Vite
- Styles : CSS responsive, composants maison
- Backend prévu : Python + FastAPI
- Données et authentification prévues : Supabase (PostgreSQL, Auth, Storage)
- IA : fournisseur via API côté serveur; Ollama en option pour les essais locaux
- Versionnement : GitHub

## Démarrer en local
Prérequis : Node.js LTS et npm.

```bash
npm install
npm run dev
```

Puis ouvrir l'adresse locale indiquée par Vite (généralement http://localhost:5173).

## ECUE prévues
1. Bureautique
2. Droit
3. Management général
4. Sociologie générale
5. Médias sociaux
6. Algorithme et programmation 1
7. Entrepreneuriat
8. Expression écrite
9. Recherche documentaire
10. Anglais 1

## Sécurité
Ne jamais committer de mots de passe, clés API, jetons, fichiers .env ou données personnelles. Les secrets seront conservés côté serveur dans des variables d'environnement.