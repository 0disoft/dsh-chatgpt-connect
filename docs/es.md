# ChatGPT Connect · Español

[English](../README.md) · [한국어](ko.md) · [简体中文](zh-Hans.md) · [हिन्दी](hi.md) · [Español](es.md) · [Français](fr.md)

## Instalación y conexión

ChatGPT Connect añade un proveedor independiente a DeepSeek Harness. Se ha verificado con DSH 0.2.2-rc.5. El soporte para 0.3.0-alpha.1, 0.3.0-rc.1, 0.3.0-rc.2 y 0.3.0-rc.4 es experimental. Desbloquea el llavero del sistema e instala el complemento en un perfil de prueba.

```sh
dsh plugin --profile demo add @0disoft/dsh-chatgpt-connect
```

1. Reinicia el perfil, abre ChatGPT en los ajustes y elige Español.
2. Pulsa «Continuar con ChatGPT». Confirma la cuenta y el espacio de trabajo en el navegador antes de autorizar el acceso.
3. Pulsa «Sincronizar modelos» y selecciona un modelo de `chatgpt-connect` en el chat. El proveedor integrado `openai-codex` usa sus propias credenciales.

El diagnóstico no ejecuta inferencias. La prueba de respuesta consume una solicitud del plan y la de herramientas hasta dos. Los modelos dependen del plan y de la política del espacio. Uso local cuenta las solicitudes del complemento para esta cuenta y dispositivo. El saldo del plan no está disponible.

## Idioma y ayuda

El navegador guarda tu selección. El modo automático sigue a Harness y puede usar el idioma del navegador si falta el paquete correspondiente. La CLI consulta por orden `--lang`, `LC_ALL`, `LC_MESSAGES` y `LANG`. Si no ves modelos, revisa los permisos de la cuenta, ejecuta el diagnóstico y vuelve a sincronizar. No compartas tokens ni enlaces de autorización.

```sh
dsh-chatgpt-connect doctor --lang es
dsh-chatgpt-connect --help --lang es
```
