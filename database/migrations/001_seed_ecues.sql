-- EATD AI — seed pédagogique initial
-- Idempotent : ne supprime aucune donnée et peut être relancé.
-- Les contenus sont des plans de travail génériques, non des supports officiels UVCI.

WITH seed(slug,title,description,content) AS (VALUES
('bureautique','Bureautique','Maîtriser les outils numériques et les logiciels de bureautique.','## Objectifs pédagogiques
- Organiser et mettre en forme des documents numériques.
- Utiliser un tableur pour structurer et calculer des données.
- Concevoir des présentations claires.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.'),
('droit','Droit','Comprendre les notions fondamentales du droit et leur application.','## Objectifs pédagogiques
- Identifier les sources et les branches du droit.
- Comprendre la règle de droit et ses caractéristiques.
- Reconnaître les notions de responsabilité et de contrat.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.'),
('management-general','Management général','Découvrir les principes d’organisation, de coordination et de pilotage.','## Objectifs pédagogiques
- Comprendre les fonctions du management.
- Identifier les structures organisationnelles.
- Découvrir la planification, la coordination et le leadership.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.'),
('sociologie-generale','Sociologie générale','Étudier les faits sociaux, les groupes et les dynamiques collectives.','## Objectifs pédagogiques
- Définir les concepts fondamentaux de la sociologie.
- Comprendre les normes, valeurs et institutions.
- Analyser la socialisation et les groupes sociaux.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.'),
('medias-sociaux','Médias sociaux','Comprendre les plateformes, les usages et les stratégies de communication sociale.','## Objectifs pédagogiques
- Distinguer les principaux médias sociaux.
- Comprendre les communautés, audiences et engagements.
- Élaborer une stratégie éditoriale responsable.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.'),
('algorithme-programmation-1','Algorithme et programmation 1','Acquérir les bases de la logique algorithmique et de la programmation.','## Objectifs pédagogiques
- Décomposer un problème en étapes.
- Utiliser variables, types, conditions et boucles.
- Concevoir et tester des algorithmes simples.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.'),
('entrepreneuriat','Entrepreneuriat','Découvrir l’identification d’opportunités et la conduite de projets.','## Objectifs pédagogiques
- Identifier un besoin et une opportunité.
- Définir une proposition de valeur.
- Découvrir les bases du modèle économique et du plan d’affaires.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.'),
('expression-ecrite','Expression écrite','Développer une communication écrite structurée et adaptée.','## Objectifs pédagogiques
- Organiser ses idées et construire un paragraphe.
- Rédiger introduction, développement et conclusion.
- Améliorer syntaxe, orthographe et argumentation.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.'),
('recherche-documentaire','Recherche documentaire','Apprendre à rechercher, évaluer et citer des sources fiables.','## Objectifs pédagogiques
- Définir un besoin d’information et des mots-clés.
- Rechercher et évaluer la fiabilité des sources.
- Organiser une bibliographie et citer correctement.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.'),
('anglais-1','Anglais 1','Renforcer les bases de la langue anglaise et de la communication.','## Objectifs pédagogiques
- Se présenter et échanger dans des situations simples.
- Consolider vocabulaire et grammaire de base.
- Comprendre de courts textes et messages.

> Plan de travail pédagogique à compléter et valider avec les supports officiels de l’UVCI.')
)
INSERT INTO public.courses (ecue_id,title,description,content_markdown,difficulty,estimated_minutes,display_order,status,created_by)
SELECT e.id,s.title,s.description,s.content,'beginner',90,e.display_order,'draft','EATD AI'
FROM seed s JOIN public.ecues e ON e.slug=s.slug
WHERE NOT EXISTS (SELECT 1 FROM public.courses c WHERE c.ecue_id=e.id AND c.title=s.title);

INSERT INTO public.course_sections (course_id,title,content_markdown,display_order)
SELECT c.id, x.title, x.content, x.ord
FROM public.courses c
JOIN public.ecues e ON e.id=c.ecue_id
JOIN (VALUES
('bureautique','Découverte et environnement de travail',1,'Repérer les fonctions essentielles d’un environnement bureautique et organiser ses fichiers.'),
('bureautique','Traitement de texte',2,'Créer, structurer et mettre en forme un document. Ajouter titres, tableaux et éléments visuels.'),
('bureautique','Tableur et données',3,'Saisir des données, utiliser des formules simples et présenter les résultats.'),
('bureautique','Présentations numériques',4,'Construire un diaporama lisible et cohérent.'),
('droit','Introduction générale au droit',1,'Définition, finalités, branches et vocabulaire juridique.'),
('droit','Sources et règle de droit',2,'Sources du droit, hiérarchie des normes et caractéristiques de la règle de droit.'),
('droit','Personnes et responsabilités',3,'Personnalité juridique, droits, obligations et principes de responsabilité.'),
('droit','Contrats et relations juridiques',4,'Notions de contrat, conditions générales et effets juridiques.'),
('management-general','Fondements du management',1,'Définition, rôles et évolution des approches managériales.'),
('management-general','Organisation et structures',2,'Répartition des responsabilités et formes d’organisation.'),
('management-general','Planification et décision',3,'Fixer des objectifs, planifier et prendre des décisions.'),
('management-general','Leadership et coordination',4,'Motivation, communication et travail en équipe.'),
('sociologie-generale','Introduction à la sociologie',1,'Objet, démarche et méthodes de la sociologie.'),
('sociologie-generale','Normes, valeurs et culture',2,'Comprendre les règles sociales, les valeurs et les pratiques culturelles.'),
('sociologie-generale','Socialisation et groupes',3,'Agents de socialisation, groupes sociaux et identité.'),
('sociologie-generale','Institutions et changement social',4,'Rôle des institutions et transformations des sociétés.'),
('medias-sociaux','Panorama des médias sociaux',1,'Typologies de plateformes et usages individuels ou professionnels.'),
('medias-sociaux','Communautés et audiences',2,'Publics, segmentation, engagement et animation de communautés.'),
('medias-sociaux','Stratégie de contenu',3,'Objectifs, ligne éditoriale, formats et calendrier de publication.'),
('medias-sociaux','Éthique et mesure',4,'Droit à l’image, désinformation, modération et indicateurs.'),
('algorithme-programmation-1','Logique et résolution de problèmes',1,'Analyser un problème et concevoir une démarche étape par étape.'),
('algorithme-programmation-1','Variables et types de données',2,'Déclarer des variables et choisir des types adaptés.'),
('algorithme-programmation-1','Conditions et répétitions',3,'Utiliser les structures conditionnelles et les boucles.'),
('algorithme-programmation-1','Fonctions et tests',4,'Modulariser un algorithme et vérifier son comportement.'),
('entrepreneuriat','Esprit entrepreneurial',1,'Posture entrepreneuriale, créativité et identification des besoins.'),
('entrepreneuriat','Étude de marché',2,'Clients, concurrence, environnement et validation d’une idée.'),
('entrepreneuriat','Modèle économique',3,'Proposition de valeur, ressources, coûts et revenus.'),
('entrepreneuriat','Lancement et pilotage',4,'Étapes de création, financement et suivi d’un projet.'),
('expression-ecrite','Préparer et organiser ses idées',1,'Analyser le sujet, définir l’objectif et construire un plan.'),
('expression-ecrite','Construire un texte cohérent',2,'Paragraphes, transitions et connecteurs logiques.'),
('expression-ecrite','Argumenter et illustrer',3,'Thèse, arguments, exemples et justification.'),
('expression-ecrite','Réviser et corriger',4,'Syntaxe, orthographe, ponctuation et relecture.'),
('recherche-documentaire','Définir le besoin documentaire',1,'Question de recherche, mots-clés et stratégie de recherche.'),
('recherche-documentaire','Rechercher des sources',2,'Catalogues, moteurs, bases documentaires et opérateurs.'),
('recherche-documentaire','Évaluer et exploiter',3,'Pertinence, autorité, actualité et qualité des documents.'),
('recherche-documentaire','Citer et organiser',4,'Prise de notes, bibliographie, citation et intégrité académique.'),
('anglais-1','Basic communication',1,'Greetings, introductions and everyday classroom expressions.'),
('anglais-1','Vocabulary and grammar',2,'Common vocabulary, pronouns, articles and basic sentence structure.'),
('anglais-1','Present and past basics',3,'Use simple present and introductory past forms in context.'),
('anglais-1','Reading and writing',4,'Understand short texts and write simple, clear messages.')
) AS x(slug,title,ord,content) ON x.slug=e.slug
WHERE NOT EXISTS (SELECT 1 FROM public.course_sections cs WHERE cs.course_id=c.id AND cs.title=x.title);
