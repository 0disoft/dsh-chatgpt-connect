# ChatGPT Connect · Français

[English](../README.md) · [한국어](ko.md) · [简体中文](zh-Hans.md) · [हिन्दी](hi.md) · [Español](es.md) · [Français](fr.md)

## Installation et connexion

ChatGPT Connect ajoute un fournisseur indépendant à DeepSeek Harness. La version vérifiée est DSH 0.2.2-rc.5. La prise en charge de 0.3.0-alpha.1, 0.3.0-rc.1, 0.3.0-rc.2 et de 0.3.0-rc.4 reste expérimentale. Déverrouillez le trousseau du système et installez l’extension dans un profil de test.

```sh
dsh plugin --profile demo add @0disoft/dsh-chatgpt-connect
```

1. Redémarrez le profil, ouvrez ChatGPT dans les paramètres et choisissez Français.
2. Cliquez sur « Continuer avec ChatGPT ». Vérifiez le compte et l’espace de travail dans le navigateur avant d’autoriser l’accès.
3. Cliquez sur « Synchroniser les modèles » et choisissez un modèle de `chatgpt-connect` dans la discussion. Le fournisseur intégré `openai-codex` utilise ses propres identifiants.

Le diagnostic ne lance aucune inférence. Le test de réponse consomme une requête du forfait, celui des outils jusqu’à deux. Les modèles dépendent du forfait et des règles de l’espace. L’utilisation locale compte les requêtes de l’extension pour ce compte sur cet appareil. Le solde du forfait reste indisponible.

## Langue et dépannage

Le navigateur mémorise votre choix. Le mode automatique suit Harness et peut utiliser la langue du navigateur si le module linguistique manque. La CLI consulte dans l’ordre `--lang`, `LC_ALL`, `LC_MESSAGES` et `LANG`. Si aucun modèle ne s’affiche, vérifiez les autorisations, lancez le diagnostic et relancez la synchronisation. Ne partagez ni jetons ni liens d’autorisation.

```sh
dsh-chatgpt-connect doctor --lang fr
dsh-chatgpt-connect --help --lang fr
```
