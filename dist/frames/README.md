# Dossier de Séquences d'Images (Frames pour Scroll-Scrubbing)

Ce dossier `/public/frames/` est conçu pour accueillir les images exports de la séquence 3D/XR (ex: 60 à 120 images haute résolution au format JPEG ou WebP).

### Format attendu :
- `frame_0001.webp` (ou `frame_0001.jpg`) jusqu'à `frame_0120.webp`
- Résolution recommandée : 1920x1080 ou 2560x1440
- Taux de compression : 80%

### Système de Fallback Automatique :
Si aucune image n'est présente dans ce dossier, le composant `<ScrollShowcase />` génère automatiquement un rendu procédural interactif haute performance sur `<canvas>` représentant fidèlement l'environnement spatial Apple Vision Pro, la table gastronomique, le dressage au millimètre, l'interface HUD XR et les indicateurs instructeurs.
