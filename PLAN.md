# Karaoké personnel — Plan

Application personnelle de karaoké, sans abonnement, à partir de fichiers détenus légalement.
Cibles : Windows, Android (smartphone, tablette), télévision.

## Décisions prises

| Sujet | Décision |
|---|---|
| Dépôt | `dellog-cmd/karaoke` (séparé de Prescrivet) |
| Type d'application | PWA installable, responsive, hors connexion |
| Hébergement | GitHub Pages (HTTPS, nécessaire pour l'installation PWA) — les fichiers audio restent sur l'appareil |
| Paroles V1 | Mise en évidence **ligne par ligne** (LRC standard). Mot par mot plus tard |

## Architecture technique

| Besoin | Choix | Limite |
|---|---|---|
| Interface | Vite + React + TypeScript | — |
| Métadonnées, playlists | IndexedDB (Dexie) | — |
| Fichiers audio | OPFS (stockage privé du navigateur), copie à l'import | Perdus si les données du navigateur sont effacées ; les originaux restent sur disque |
| Lecture | Web Audio API | — |
| Tonalité / tempo indépendants | SoundTouch (AudioWorklet) | Artefacts au-delà de ±3 demi-tons environ |
| LRC / SRT | Parseurs maison | — |
| CDG | Décodeur maison (canvas) | Étape 6 |
| KAR (MIDI + paroles) | Synthèse MIDI (soundfont) | Rendu « MIDI », pas un enregistrement réel |
| Forme d'onde (éditeur de synchro) | wavesurfer.js | Plus tard |
| Chromecast | **Non acquis.** Cast SDK = Chrome uniquement, récepteur HTTPS + relais audio requis. Repli : mirroring ou PWA dans le navigateur de la TV | Étape 7, validation technique d'abord |
| Télécommande | Relais WebRTC ou petit serveur local | Étape 7 |
| Séparation voix (UVR / Demucs) | Outil externe (hors navigateur), réimport de l'instrumental | Plus tard |

### Modèle de données

- **Chanson** : titre, artiste, album, durée, langue, genre, pochette, source (KaraFun, Spotify, import), favori.
- **Ressources** rattachées : `original`, `instrumental`, `lrc`, `srt`, `cdg`, `kar`.
- **Statuts calculés** (jamais saisis à la main) :
  - Instrumental disponible
  - MP3 original disponible
  - Paroles disponibles
  - Paroles synchronisées
  - Karaoké complet disponible
- **Playlist** : nom, liste ordonnée de chansons.

### Modules prévus (architecture modulaire)

```
src/
  core/        modèle, base IndexedDB, stockage OPFS
  formats/     lrc, srt, cdg, kar (un parseur par format)
  player/      moteur audio, tonalité/tempo, synchro paroles
  library/     bibliothèque, recherche, playlists, import fichiers
  importers/   catalogue initial, Spotify (YourLibrary.json / CSV Exportify)
  ui/          pages : Bibliothèque, Recherche, Playlists, Lecteur plein écran, Fichiers, Télécommande
```

## Feuille de route

1. ✅ Analyse des besoins et architecture (ce document).
2. ✅ Lecteur V1 : MP3 + LRC, paroles plein écran ligne par ligne, lecture/pause, avance/retour, volume, masquer les paroles.
3. Tests avec quelques MP3 + LRC (fichiers personnels ou factices).
4. Bibliothèque, recherche, playlists, favoris ; import du catalogue initial.
5. Tonalité (± demi-tons) et tempo.
6. Formats KAR et CDG.
7. Diffusion TV (étude Chromecast) et télécommande.

Une étape à la fois ; chaque version doit être fonctionnelle et testable.

## État de la V1 (étape 2)

- Import d'un fichier audio (MP3, WAV, OGG, M4A, FLAC) + paroles (LRC, SRT) par glisser-déposer ou sélection.
- Paroles plein écran, ligne courante centrée et mise en évidence ; clic sur une ligne = aller à ce moment.
- Lecture/pause, ±10 s, barre de position, volume (mémorisé), masquer les paroles, plein écran.
- Réglage du décalage des paroles (±0,1 s) pour corriger un LRC mal calé.
- Raccourcis clavier : Espace, ←/→ (±5 s), ↑/↓ (volume), H (paroles), F (plein écran).
- Chanson de démonstration générée localement (mélodie synthétisée + LRC original).
- Lecture via HTMLAudioElement ; passage à Web Audio + SoundTouch prévu à l'étape 5.
- Pas encore de bibliothèque : les fichiers ne sont pas conservés entre deux ouvertures (étape 4).

## Catalogue initial

`catalogue/catalogue-initial.json` : 72 favoris KaraFun + titres prioritaires
Caravan Palace (Lone Digger, Rock It For Me, Miracle, Wonderland, MAD) et
Jamie Berry (Lost in the Rhythm, Delight, Morning Light, Make Your Move).
Aucun fichier associé pour l'instant.

## Import Spotify

- Le connecteur Spotify ne liste pas le contenu des « Titres likés ».
- Export officiel demandé (Compte → Confidentialité → Télécharger vos données) : `YourLibrary.json`, délai ~5 jours.
- Alternative immédiate : CSV via Exportify.
- Les titres importés deviennent des fiches de référence (métadonnées seulement : l'audio Spotify est protégé par DRM).

## Droits et sources

- Aucun téléchargement automatique de musique protégée.
- Import uniquement de fichiers détenus légalement par l'utilisateur (MP3 personnels, productions propres).

## À faire côté utilisatrice

- Rechercher des MP3 sur les disques durs (anciens morceaux acceptés).
- Récupérer l'export Spotify à réception.
- Éventuellement produire soi-même quelques pistes.
