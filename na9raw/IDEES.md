# IDEES.md — idées hors spec, à arbitrer par Rayen

> Règle de travail (spec §14) : rien de tout ceci n'est implémenté sans arbitrage.

- **Mode démo ×60** : ajouté au prototype pour pouvoir tester sans attendre
  25 vraies minutes (toggle dans Profil). À retirer ou cacher derrière un flag
  interne avant toute beta.
- Heatmap affichée en RTL (semaine la plus récente à gauche) — vérifier si ce
  sens de lecture est le bon pour la cible ou s'il faut la version GitHub (LTR).
- Le jingle de fin de session est généré en WebAudio ; prévoir un vrai son
  court (Khalil/Saja ?) dans les assets.
- Titres de niveaux Darija : liste provisoire dans `config.ts` (30 niveaux,
  10 titres) — liste finale par Saja.
- Sur la carte de défi, les encouragements emoji sont affichés mais pas encore
  interactifs (nécessite le back-end) — à specifier finement en M3.
