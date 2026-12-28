# DSK AUDIONYX — Registre des exigences

**Dépôt :** `Dskilushang/DSK-AUDIONYX`  
**Branche de référence :** `main`  
**Version :** 1.1 — reconstruction documentaire corrigée  
**Date :** 28 décembre 2026  
**Total : 26 exigences distinctes**

> Ce registre est une reconstruction à partir des échanges disponibles et de l'audit technique du commit `9175331642bfb9a9530eba61e58bda4a4d075412`. Il ne s'agit pas du fichier original d'Arena retrouvé. Les statuts ci-dessous reflètent l'audit communiqué, pas une nouvelle vérification indépendante.

## 1. Règles de statut

- **Intégré — à confirmer :** éléments présents dans le code, mais comportement complet non validé.
- **Partiel :** une partie seulement est identifiée ou la couverture est incomplète.
- **Absent :** aucune implémentation suffisante identifiée.
- **Absent / à spécifier :** fonction absente et exigences détaillées à définir.
- **À vérifier :** aucune preuve suffisante de validation.
- **Preuve de build :** preuve limitée au commit et au pipeline explicitement cités.

Une fonctionnalité n'est déclarée **Validée** qu'avec une preuve adaptée : test automatisé pertinent, test fonctionnel documenté ou essai sur appareil réel. La présence de code et un build réussi ne suffisent pas à démontrer le fonctionnement.

## 2. Registre détaillé

### P1 — Stabilisation de l'éditeur (9 exigences)

| ID | Exigence | Statut | Critère principal / preuve attendue |
|---|---|---|---|
| ST-01 | Import WAV, MP3, AAC, M4A, FLAC et OGG | Partiel, formats à confirmer | Tester chaque format réel sur Android/WebView, erreurs et refus. Sélecteur et décodage présents ; compatibilité réelle non établie. |
| ST-02 | Waveform et informations média | Intégré, à confirmer | Vérifier waveform, informations, redimensionnement et chargement sur appareil. Calcul/cache de pics et dessin canvas identifiés. |
| ST-03 | Lecture et arrêt | Intégré, à confirmer | Vérifier son réel, position, états et absence de lectures concurrentes. Commandes présentes ; pas de preuve audio réelle. |
| ST-04 | Lecture en boucle | Intégré, à confirmer | Tester boucle du fichier ou de la sélection, limites, reprise et désactivation. Calcul simulé de plage testé ; comportement sonore à vérifier. |
| ST-05 | Curseur de lecture déplaçable | Intégré, à confirmer | Appui et glissement doivent déplacer précisément la tête et la lecture. Inspection statique seulement. |
| ST-06 | Sélection waveform et poignées | Intégré, à confirmer | Créer/ajuster une sélection, respecter les limites et la réutiliser pour lecture/édition. Inspection statique seulement. |
| ST-07 | Panneaux et navigation mobile | Intégré, à confirmer | Vérifier tailles d'écran, gestes, ouverture/fermeture et conservation de session. Tests simulés rapportés ; pas de preuve visuelle sur téléphone. |
| ST-08 | Journal de diagnostic intégré | Partiel | Horodatage, niveaux, copie, effacement et limite de 300 entrées présents ; tester sur Android. |
| ST-09 | Couverture des diagnostics | Partiel | Compléter et vérifier événements mixage, effets, export, erreurs natives et moteur audio. |

### P2 — Gestion des projets (2 exigences)

| ID | Exigence | Statut | Critère principal / preuve attendue |
|---|---|---|---|
| PR-01 | Enregistrement et réouverture de projet | Absent | Persister pistes, clips, positions, réglages et médias ; tester restauration et médias manquants. |
| PR-02 | Autosauvegarde et récupération | Absent | Récupérer le travail après interruption ; tester écriture sûre, restauration et versions. |

### P3 — Enregistrement audio (2 exigences)

| ID | Exigence | Statut | Critère principal / preuve attendue |
|---|---|---|---|
| REC-01 | Enregistrement microphone | Absent | Gérer permission, démarrage/arrêt, interruptions et création d'un fichier lisible. |
| REC-02 | Pause, reprise et prises multiples | Absent | Gérer plusieurs prises sans écrasement involontaire ; conserver et identifier chaque prise. |

### P4 — Édition et mixage (8 exigences)

| ID | Exigence | Statut | Critère principal / preuve attendue |
|---|---|---|---|
| ED-01 | Cut, Copy, Paste, Delete, Trim, Silence, Fades, Normalize | Intégré, à confirmer | Tester limites, échantillons/canaux, résultat audio et non-altération des autres pistes. |
| ED-02 | Undo / Redo | Intégré, à confirmer | Tester séquences, cohérence des piles et limite annoncée de 12 opérations. |
| MX-01 | Jusqu'à 12 pistes, clips et zoom timeline | Intégré, à confirmer | Tester ajout, déplacement, découpage, duplication, limite et synchronisation. |
| MX-02 | Volume, panoramique, Mute et Solo | Intégré, à confirmer | Vérifier effet audible par piste pendant lecture et rendu. |
| MX-03 | EQ, Compressor, Reverb, Delay, Chorus, Saturation, Limiter et préréglages | Intégré, à confirmer | Tester chaque effet, bypass, ordre, paramètres et cohérence lecture/export. |
| MX-04 | Master, bus et routage | Absent / à spécifier | Définir graphe de routage et vérifier absence de doubles signaux. Un bus interne par piste ne constitue pas une console Master complète. |
| MX-05 | Mesureurs audio et détection de clipping | Absent / à spécifier | Définir mesures/crêtes et tester avec signaux de niveaux connus. |
| MX-06 | Automatisation volume, panoramique et effets | Absent | Définir points/courbes, interpolation, lecture et persistance. |

### P5 — Exportation (2 exigences)

| ID | Exigence | Statut | Critère principal / preuve attendue |
|---|---|---|---|
| EX-01 | Export WAV | Partiel | Encodage PCM 16 bits et rendu hors ligne identifiés ; tester fichier réel, durée, canaux, annulation et mixage sur Android. |
| EX-02 | Formats et paramètres avancés | Absent / à spécifier | Définir formats, fréquence, profondeur, débit/qualité et destination ; vérifier les fichiers avec un lecteur indépendant. |

### P6 — Fiabilité et validation (3 exigences)

| ID | Exigence | Statut | Critère principal / preuve attendue |
|---|---|---|---|
| REL-01 | Build et tests automatisés | Partiel ; preuve de build sur commit antérieur | Exiger un pipeline réussi sur le SHA exact audité ; tests simulés distincts du build et des essais appareil. |
| REL-02 | Mémoire et longues sessions | À vérifier | Mesurer buffers, historique, export et fichiers longs sur appareil cible ; aucune mesure rapportée. |
| REL-03 | Validation sur appareil réel | À vérifier | Consigner APK, Android/WebView, scénarios, son, fichiers et diagnostics sur Z2453 Android 14 ARM 32 bits. |

## 3. Synthèse corrigée — 26 exigences

| Priorité | Nombre | Répartition des statuts |
|---|---:|---|
| P1 — Stabilisation | 9 | 6 intégrées à confirmer, 1 partielle liée à l'import, 2 partielles liées aux diagnostics |
| P2 — Projets | 2 | 2 absentes |
| P3 — Enregistrement | 2 | 2 absentes |
| P4 — Édition et mixage | 8 | 5 intégrées à confirmer, 1 absente, 2 absentes / à spécifier |
| P5 — Exportation | 2 | 1 partielle, 1 absente / à spécifier |
| P6 — Fiabilité | 3 | 1 partielle avec preuve de build antérieure, 2 à vérifier |
| **Total** | **26** | **Aucune validation fonctionnelle globale déclarée** |

Les statuts de ce tableau sont ceux de l'audit communiqué le 28 décembre 2026. Ils ne constituent pas une validation indépendante de chaque fonction.

## 4. Ordre de travail recommandé

1. Obtenir un build réussi pour le commit courant, puis tester sur Z2453 la chaîne import → waveform → lecture → sélection → boucle → export.
2. Corriger uniquement les anomalies reproduites et ajouter des tests de non-régression.
3. Concevoir la sauvegarde/réouverture des projets et le format de projet.
4. Développer l'enregistrement, puis préciser Master/bus, mesureurs, automation et export avancé.
5. Mesurer mémoire, interruptions et longues sessions pendant les étapes précédentes.

## 5. Journal de validation

Pour chaque test, consigner : identifiant d'exigence, date, SHA Git testé, environnement/appareil, action, résultat attendu, résultat obtenu, statut, preuve (CI/log/capture) et anomalie associée.

### Preuves initiales rapportées

- Commit : `a4d815b8ae32a5fcf596e0bafc0784c9be1b395b`.
- GitHub Actions : [run 52322498832](https://github.com/Dskilushang/DSK-AUDIONYX/actions/runs/52322498832), build Android réussi sur ce commit.
- Commit audité ensuite : `9175331642bfb9a9530eba61e58bda4a4d075412`.
- Run associé : [52324968335](https://github.com/Dskilushang/DSK-AUDIONYX/actions/runs/52324968335), état rapporté `action_required`, donc pas une preuve de build réussi pour le commit audité.
- 14 tests JavaScript rapportés réussis dans une copie temporaire ; tests simulés, non équivalents à des essais audio réels sur téléphone.
- Aucun essai sur Z2453 n'est attesté par ces éléments.

## 6. Gouvernance

- `main` est l'unique branche officielle de travail.
- Pas de branche secondaire ni de Pull Request pour ce flux de travail.
- Toute modification doit préserver les fonctions déjà opérationnelles.
- Aucun statut ne passe à « Validé » sans preuve identifiable.
- Distinguer systématiquement présence du code, test simulé, build CI et test sur appareil réel.
- Toute modification du registre doit être justifiée et traçable.
- Le package Android existant `com.wavebench.editor` doit être préservé sauf décision technique explicitement justifiée.

**Réserve documentaire :** le présent registre est une reconstruction et non le document original d'Arena retrouvé.
