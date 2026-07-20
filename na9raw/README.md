# Na9raw · نقراو — prototype MVP

Web-app **gratuite** de révision gamifiée (timer, streaks, XP, défis entre amis,
classements, récompenses Lycéena). Un projet de **Lycéena Academy**.
Source de vérité produit : `Na9raw_Spec_Complete_Site_Gratuit_2026.md` (doc interne).

## État actuel : prototype interactif complet (pré-Milestone 1)

Tout le produit est cliquable et fonctionnel **dans le navigateur** :

- Landing publique + inscription en 3 étapes (+ demande du téléphone avec bénéfice WhatsApp)
- Timer 3 modes (Pomodoro 15–60 min, Chronomètre, Minuteur) avec anneau central,
  session validée ≥ 15 min, pause avec grâce de 3 min, célébration (confettis + son)
- Streak (≥ 25 min/jour, 1 gel automatique/semaine), XP avec plafonds anti-inflation,
  niveaux 1–30 avec titres Darija
- Tâches (+10 XP, plafond 5/jour), liées aux sessions
- Défis : 3 types, création en 3 taps, aperçu de la page publique d'invitation,
  défi officiel national épinglé
- Classements Amis/National/Gouvernorat × Hebdo/Mensuel, podium, position épinglée,
  plafond anti-triche 8h/jour
- Stats : heatmap 18 semaines, compteurs, répartition par matière,
  carte Story partageable 1080×1920 (génération canvas)
- Récompenses : paliers de déblocage Lycéena avec progression, ~12 badges
- Profil : téléphone, gouvernorat, opt-out classement, sons, suppression de compte,
  page À propos (mention parents + données)

### Ce qui est simulé (et sera remplacé par le vrai back-end)

| Simulé dans le prototype | Réel à partir de |
|---|---|
| Compte stocké en `localStorage` (pas d'auth) | M1 — Firebase Auth (Google + email) |
| Validation du temps côté client | M1 — Cloud Functions + heartbeats 60s (spec §9.1.6) |
| Classements & participants générés (étiquetés DÉMO/BOT) | M3 — agrégats Firestore précalculés |
| Compteur « X تلميذ يقراو توّا » | M3 — présence Firestore temps réel |
| Lien d'invitation (aperçu seulement) | M3 — vraie page publique d'acquisition |
| Contenus récompenses (placeholders) | M4 — BunnyCDN, URLs signées, sélection Amal |
| HubSpot / WhatsApp / n8n | M4 — webhooks n8n |
| Lofi générative WebAudio | Fichiers libres de droits sur BunnyCDN |
| **Mode démo ×60** (1 s réelle = 1 min) activé par défaut | À désactiver (Profil → Paramètres) pour un usage réel |

## Développement

```bash
cd na9raw
npm install
npm run dev      # serveur local
npm run build    # produit dist/index.html — fichier unique auto-suffisant
```

Stack : Vite + React 18 + TypeScript, CSS artisanal (design tokens dans
`src/styles.css`), zéro dépendance runtime hors React. Le build est un **fichier
HTML unique** (fonts inlinées) partageable sans serveur — pratique pour les revues.
La spec impose Next.js + Firebase pour la version production (§10) : le passage
se fera au Milestone 0/1 ; toute la logique produit (`config.ts`, `store.tsx`)
est écrite pour être portée telle quelle.

## Où est quoi

```
src/config.ts       barème XP, paliers, badges, récompenses, matières, copies Darija
                    (équivalent du doc Firestore config/product — tout se règle ici)
src/store.tsx       logique de jeu : sessions, validation, streak+gel, XP, défis
src/screens/        un fichier par écran (spec §7)
src/styles.css      design tokens + tous les styles (nuit violette + jaune électrique)
src/fx.ts           confettis, jingle, lofi générative
```

## Identité visuelle

Distincte de la charte Lycéena (spec §8) : fond nuit violet profond
(`#100a21 → #2a1e4a`), accent jaune électrique `#ffd166`, menthe `#5eead4`,
corail `#ff6b9d`. Fontes : Baloo 2 (display) + Rubik (texte, latin + arabe).
Kit avatars et templates Stories définitifs : Khalil.
