# VirtuoHost XR — MVP Landing Page de Validation (Smoke Test)

Plateforme d'entraînement et d'évaluation en réalité mixte (**Apple Vision Pro**, **Meta Quest 3**, **Meta Glasses**) dédiée aux écoles hôtelières et instituts de haute gastronomie (*"Learning, by doing"*).

---

## 🎯 Proposition de Valeur & ROI

- **Diviser par 2 le temps de cours pratique en salle** en permettant aux élèves de réaliser leurs 50 premières erreurs en virtuel.
- **Zéro casse de verrerie cristal et assiettes de haute manufacture** lors des premières séances d’entraînement gestuel.
- **Cycle cognitif en 4 étapes** :
  1. **PREPARE** : Planifier mentalement la séquence et l'inventaire des ustensiles.
  2. **REHEARSE** : Répéter virtuellement les gestes avec indicateurs de performance et tolérance au millimètre (±1.5 mm).
  3. **PERFORM** : Exécuter en conditions réelles sans casque dans le restaurant d'application.
  4. **REVIEW** : Débriefing objectif selon la grille de l'instructeur et standards Meilleurs Ouvriers de France.

---

## 🧭 Architecture & Parcours Utilisateur (Pages)

1. **Page d'Accueil (`/`)** :
   - Hero section orientée ROI & excellence pédagogique avec bouton CTA **"Get Now"**.
   - **Scroll-Scrubbing Product Showcase** : Conteneur sticky de plus de 300vh avec un `<canvas>` plein écran synchronisé avec le défilement (avec simulation spatiale procédurale 6DoF de table dressing et HUD de vision spatiale, compatible avec les exports d'images du dossier `/public/frames/`).
   - Cartes textuelles synchronisées décrivant les 4 phases (Prepare, Rehearse, Perform, Review).
   - **Cas d'usage clés** :
     - Dressage de table (Table dressing & arts de la table)
     - Mise en place & organisation guéridon (Station layout)
     - Points de décision critique (Critical Decision Points)
     - Heures de pointe & coup de feu (Peak Dining Hours)
     - Scénarios clients difficiles avec IA vocale
   - **Impact & ROI** pour directeurs d'écoles et CFA.
   - CTA final **"Get Now"**.

2. **Page Plans & Tarifs (`/plans`)** :
   - Comparaison détaillée des 2 offres :
     - **Plan Individual / Student** (29 €/mois) : accès entraînement personnel, 15 scénarios standards, entraînement autonome.
     - **Plan Hospitality School / Enterprise** (Sur-mesure dès 10 casques) : éditeur Studio de scénarios sur-mesure, intégration de grilles de notation personnalisées, gestion de flotte MDM, analytics de classe en direct.
   - Boutons **"Select Plan"** redirigeant vers `/coming-soon?plan=individual` ou `/coming-soon?plan=school`.

3. **Page Coming Soon (`/coming-soon`)** :
   - Rappel dynamique du plan sélectionné (avec switcher rapide).
   - Annonce du déploiement pilote pour la rentrée 2026/2027.
   - Formulaire de liste d'attente prioritaire (Email, Nom, Établissement, Rôle, Besoins matériels).
   - Écran de confirmation avec étapes d'onboarding.

4. **Console Smoke Test & Statistiques en Direct (`/stats`)** :
   - Mini panneau d'administration local accessible sans backend.
   - Visualisation du funnel complet :
     `page_view` ➔ `scroll_milestone` (25%, 50%, 75%, 100%) ➔ `click_get_now` ➔ `select_plan` ➔ `submit_waitlist`.
   - Calcul automatique du taux de conversion global.
   - Tableau en direct des emails/leads collectés.
   - Journal des événements récents.
   - Boutons : **Exporter JSON**, **Injecter Démo**, **Vider le cache**, **Actualiser**.

---

## 📊 Système de Tracking Centralisé (`src/utils/analytics.ts`)

- **Stockage Local** : Toutes les interactions et candidatures sont enregistrées en direct dans `localStorage` pour tester et valider sans infrastructure backend.
- **PostHog Ready** : Si la variable d'environnement `VITE_POSTHOG_KEY` est définie (dans `.env`), les événements sont automatiquement relayés à votre instance PostHog.
- **Événements tracés** :
  - `page_view` : chaque vue de page avec son URL
  - `scroll_milestone` : 25%, 50%, 75%, 100% de la séquence de scroll
  - `click_get_now` : position du bouton ayant déclenché l'action (`hero_primary`, `navbar`, `bottom_cta`, etc.)
  - `select_plan` : plan choisi (`individual` ou `school`)
  - `submit_waitlist` : confirmation du formulaire lead
  - `view_use_case` : exploration des scénarios hôteliers

---

## 🚀 Démarrage Rapide

```bash
# 1. Lancer le serveur de développement Vite
npm run dev

# 2. Compiler pour la production
npm run build

# 3. Prévisualiser le build de production
npm run preview
```

### Accéder aux pages clés :
- Accueil : `http://localhost:5173/`
- Plans & Offres : `http://localhost:5173/plans`
- Inscription Pilote : `http://localhost:5173/coming-soon`
- Panneau Stats & Funnel : `http://localhost:5173/stats`
