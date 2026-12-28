# DSK AUDIONYX

DSK AUDIONYX est le nouveau nom du prototype WaveBench : une application Android d'édition audio et de mixage multipiste, basée sur une WebView et Web Audio.

## Organisation du projet

```text
DSK-AUDIONYX/
├── app/
│   ├── build.gradle.kts                   Configuration du module Android
│   └── src/main/
│       ├── AndroidManifest.xml            Déclaration de l'application
│       ├── java/com/wavebench/editor/     Activité et pont Android–JavaScript
│       ├── res/values/                    Ressources et thème Android
│       └── assets/
│           ├── index.html                 Structure de l'interface
│           ├── css/app.css                Styles de l'interface
│           └── js/app.js                  Édition, lecture et export audio
├── gradle/wrapper/                        Configuration du wrapper Gradle
├── build.gradle.kts                       Plugins du projet
├── settings.gradle.kts                    Modules et dépôts
└── gradle.properties                      Propriétés Gradle
```

L'identifiant Android `com.wavebench.editor` et le nom du paquet Kotlin sont conservés pour préserver la compatibilité avec les installations existantes. Ils ne correspondent plus au nom affiché du produit.

## Développement

Le module cible Android SDK 35, avec un minimum de SDK 26, et utilise Java 21. Ouvrir le projet dans Android Studio avec le SDK Android 35 installé. Les fichiers du wrapper Gradle ont été restaurés ; utiliser `./gradlew assembleDebug` pour lancer une compilation debug (ou `gradlew.bat assembleDebug` sous Windows). Le projet spécifie Android Gradle Plugin 8.7.3 et Kotlin 2.0.21.

Les tests JavaScript disponibles nécessitent Node.js et se lancent depuis la racine du dépôt avec :

```sh
node --test tests/audio-edit.test.cjs
```

La compilation Android et le fonctionnement sur appareil restent à vérifier : ils n'ont pas pu être testés dans l'environnement utilisé pour ces modifications.

L'application permet actuellement d'importer des fichiers audio, de modifier une copie en mémoire, de créer un mix multipiste avec des effets et d'exporter en WAV. L'import affiche maintenant la progression fichier par fichier et libère la référence au tampon de lecture après décodage ; les formes d'onde réutilisent des enveloppes min/max mises en cache par résolution. Les projets ne sont pas encore sauvegardés de manière persistante ; exporter son travail avant de fermer l'application. L'enregistrement audio n'est pas encore implémenté.
