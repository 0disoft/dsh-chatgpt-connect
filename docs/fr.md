# DSH ChatGPT Connect · Français

[English](../README.md) · [한국어](ko.md) · [简体中文](zh-Hans.md) · [हिन्दी](hi.md) · [Español](es.md) · [Français](fr.md) · [Compatibilité](compatibility.md) · [Changements](../CHANGELOG.md) · [Contribuer](../CONTRIBUTING.md)

Connecte un compte ChatGPT à [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH) par profil, avec connexion OAuth via navigateur, découverte des modèles, streaming, appels d’outils, pièces jointes d’images et un mode Advisor optionnel.

Version actuelle : `v0.51.0` (`@0disoft/dsh-chatgpt-connect`, MIT). Ce projet n’est affilié ni à OpenAI ni à DeepSeek.

## Fonctionnalités

- **Comptes par profil** — Enregistrez un ou plusieurs comptes (`default` ou identifiants locaux personnalisés) dans le trousseau du système.
- **Découverte et préréglages** — Cache de 6 heures et synchronisation manuelle ; favoris, filtres, jusqu’à 32 préréglages, surcharge du contexte et du niveau de raisonnement, et tests synthétiques.
- **Streaming et outils sans état** — Requêtes SSE sans état vers le point de terminaison Responses d’OpenAI, compatibles avec les modes natif et PTC (`run_code`) de Harness.
- **Images jointes** — Envoie des images PNG, JPEG ou WebP en ligne aux modèles déclarant `image` (max. 8 images par requête, 16 Mio en base64 au total, 4 Mio avant encodage, côté max. 2048 px).
- **Mode Advisor** — Un ou deux réviseurs en lecture seule (y compris via d’autres fournisseurs Harness) pour les revues de conception, de diagnostic, après modification et `/advise`, avec limites quotidiennes et historique.
- **Utilisation locale et sauvegardes** — Agrégats UTC sur 30 jours dans SQLite local, alertes de budget (50 %/80 %/100 %), export JSON/CSV et sauvegarde/restauration avec aperçu et annulation.
- **Interface et CLI multilingues** — `en`, `ko`, `zh-Hans`, `hi`, `es`, `fr`.

## Prérequis et compatibilité

- **Node.js** `>=22.18` (la CI exécute Node 24 et 26)
- **Trousseau système** — Secret Service déverrouillé (Linux), Gestionnaire d’identification (Windows) ou Trousseau (macOS)
- **DeepSeek Harness** `>=0.2.2-rc.5`

| Statut | Versions de DSH | Notes |
| --- | --- | --- |
| Vérifié | `0.2.2-rc.5` | Testé en local sous Ubuntu et en CI |
| Expérimental | `0.3.0-alpha.1`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.4` | L’API amont peut évoluer |
| Non vérifié | Autres `>=0.2.2-rc.5` | Installable ; APIs requises vérifiées à l’exécution |

Les tests automatisés utilisent des points de terminaison OpenAI simulés. La connexion Business en conditions réelles et l’accès à chaque modèle dépendent de la politique de l’espace de travail et ne sont pas vérifiés. Sous Windows, la connexion et l’approbation du forfait ont été vérifiées manuellement avec DSH `0.3.0-rc.4`. Voir [compatibility.md](compatibility.md).

## Installation et démarrage rapide

Le nom du paquet npm est **`@0disoft/dsh-chatgpt-connect`** (le paquet sans scope est un autre projet).

```sh
dsh plugin --profile demo add @0disoft/dsh-chatgpt-connect
```

Vous pouvez également installer via l’index de marché (`https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json`) ou télécharger l’archive tarball et `SHA256SUMS` depuis [GitHub Releases](https://github.com/0disoft/dsh-chatgpt-connect/releases).

1. Redémarrez le profil, ouvrez **Settings → ChatGPT** et choisissez Français.
2. Terminez la connexion dans le navigateur puis cliquez sur **Synchroniser les modèles**.
3. Ajoutez les modèles souhaités aux favoris et sélectionnez-les sous **ChatGPT Connect** dans la discussion. La route intégrée `openai-codex` utilise une configuration distincte.

Pour désinstaller et supprimer les identifiants locaux, oubliez d’abord le compte dans les paramètres puis exécutez :

```sh
dsh plugin --profile demo remove @0disoft/dsh-chatgpt-connect
```

## Mode Advisor et commandes principales

- Après avoir choisi un modèle principal et mis un ou plusieurs réviseurs en favoris, activez **Advisor Mode** depuis le menu du compositeur ou **Settings → ChatGPT → Advisor Mode** (désactivé par défaut).
- Avant la revue, seuls les outils d’inspection et de recherche en lecture seule sont autorisés. Les déclencheurs (`Design and implementation`, `Smart`, `Manual only`) se règlent dans **Advisor budget and usage**.
- Utilisez `/advise [dual] [balanced|architect|reviewer|performance|devil] [question]` pour une consultation en lecture seule. Avec un second réviseur configuré, les deux s’exécutent en parallèle en mode Dual.
- Seul le contenu transmis est examiné. Pour les modifications non confirmées, utilisez `/advise`. Comparez les avis par fournisseur principal, modèle et étape sur 7 ou 30 jours. Avec un fournisseur connu et 10 évaluations, vous pouvez confirmer un autre conseiller disponible. Les avis sans évaluation ne sont pas des refus.

Le navigateur mémorise la langue choisie ; le mode automatique suit Harness et utilise la langue du navigateur si le module linguistique manque. La CLI applique l’ordre `--lang`, `LC_ALL`, `LC_MESSAGES`, `LANG`.

```sh
dsh-chatgpt-connect compatibility [version]
dsh-chatgpt-connect doctor --json --lang fr
dsh-chatgpt-connect models
dsh-chatgpt-connect usage [--days 1|7|30] [--format json|csv]
dsh-chatgpt-connect backup <file> [--include-usage]
dsh-chatgpt-connect restore <file> [--only alias,favorites,models,presets,budget,advisor,usage] [--merge] [--apply] [--include-usage]
dsh-chatgpt-connect --help --lang fr
```

`doctor` ne lance aucune inférence ; `test --model <id>` consomme des requêtes du forfait (1 pour le texte, jusqu’à 2 avec `--tool`). L’utilisation locale n’affiche pas le solde du forfait. Ne partagez ni jetons ni liens d’autorisation.

Pour la documentation complète, consultez le [README en anglais](../README.md) et [compatibility.md](compatibility.md).
