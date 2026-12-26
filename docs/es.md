# DSH ChatGPT Connect · Español

[English](../README.md) · [한국어](ko.md) · [简体中文](zh-Hans.md) · [हिन्दी](hi.md) · [Español](es.md) · [Français](fr.md) · [Compatibilidad](compatibility.md) · [Cambios](../CHANGELOG.md) · [Contribuir](../CONTRIBUTING.md)

Conecta una cuenta de ChatGPT a [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH) por perfil, con inicio de sesión OAuth en el navegador, descubrimiento de modelos, streaming, llamadas a herramientas, imágenes adjuntas y un modo Advisor opcional.

Versión actual: `v0.51.1` (`@0disoft/dsh-chatgpt-connect`, MIT). Este proyecto no está afiliado con OpenAI ni con DeepSeek.

## Características

- **Cuentas por perfil** — Registra una o varias cuentas (`default` o IDs locales personalizados) con credenciales almacenadas en el llavero del sistema.
- **Descubrimiento y preajustes** — Caché de 6 horas y sincronización manual; favoritos, filtros por capacidad, hasta 32 preajustes, límites de contexto y razonamiento, y comprobaciones sintéticas.
- **Streaming y herramientas sin estado** — Peticiones SSE sin estado al endpoint Responses de OpenAI, compatibles con los modos nativo y PTC (`run_code`) de Harness.
- **Imágenes adjuntas** — Envía PNG, JPEG o WebP en línea a modelos que declaran soporte `image` (máx. 8 imágenes por petición, 16 MiB base64 en total, 4 MiB antes de codificar, lado máximo 2048 px).
- **Modo Advisor** — Revisor(es) de solo lectura (incluidos proveedores externos de Harness) para revisiones de diseño, diagnóstico, cambios posteriores y `/advise`, con límites diarios e historial.
- **Uso local y copias de seguridad** — Agregados UTC de 30 días en SQLite local, avisos de presupuesto (50%/80%/100%), exportación JSON/CSV y copia/restauración con vista previa y deshacer.
- **Interfaz y CLI multilingües** — `en`, `ko`, `zh-Hans`, `hi`, `es`, `fr`.

## Requisitos y compatibilidad

- **Node.js** `>=22.18` (CI ejecuta Node 24 y 26)
- **Llavero del sistema** — Secret Service desbloqueado (Linux), Administrador de credenciales (Windows) o Llavero (macOS)
- **DeepSeek Harness** `>=0.2.2-rc.5`

| Estado | Versiones de DSH | Notas |
| --- | --- | --- |
| Verificado | `0.2.2-rc.5` | Probado en Ubuntu local y en CI |
| Experimental | `0.3.0-alpha.1`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.4` | La API externa puede cambiar |
| Sin verificar | Otras `>=0.2.2-rc.5` | Instalable; se comprueban las APIs requeridas |

Las pruebas automatizadas usan endpoints simulados de OpenAI. El inicio de sesión Business en vivo y el acceso por modelo dependen de la política del espacio de trabajo y no están verificados. En Windows se verificaron manualmente el inicio de sesión y la aprobación del plan con DSH `0.3.0-rc.4`. Consulta [compatibility.md](compatibility.md).

## Instalación e inicio rápido

El nombre del paquete npm es **`@0disoft/dsh-chatgpt-connect`** (el paquete sin ámbito corresponde a otro proyecto).

```sh
dsh plugin --profile demo add @0disoft/dsh-chatgpt-connect
```

También puedes instalar desde el índice del mercado (`https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json`) o descargar el archivo tarball y `SHA256SUMS` desde [GitHub Releases](https://github.com/0disoft/dsh-chatgpt-connect/releases).

1. Reinicia el perfil, abre **Settings → ChatGPT** y selecciona Español.
2. Completa el inicio de sesión en el navegador y pulsa **Sincronizar modelos**.
3. Marca como favoritos los modelos que necesites y elígelos bajo **ChatGPT Connect** en el chat. La ruta integrada `openai-codex` usa su propia configuración.

Para desinstalar y borrar las credenciales locales, olvida primero la cuenta en los ajustes y ejecuta:

```sh
dsh plugin --profile demo remove @0disoft/dsh-chatgpt-connect
```

## Modo Advisor y comandos principales

- Con un modelo principal seleccionado y modelos revisores marcados como favoritos, activa **Advisor Mode** desde el menú del compositor o en **Settings → ChatGPT → Advisor Mode** (desactivado por defecto).
- Antes de la revisión se permiten herramientas de inspección e investigación de solo lectura. El modo de activación (`Design and implementation`, `Smart`, `Manual only`) se configura en **Advisor budget and usage**.
- Usa `/advise [dual] [balanced|architect|reviewer|performance|devil] [pregunta]` para consultas de solo lectura. Si configuras un revisor secundario, ambos se ejecutan en paralelo en modo Dual.
- Solo se revisa el resumen enviado. Para cambios no confirmados, usa `/advise`. Compara el mismo proveedor principal, modelo y fase durante 7 o 30 días. Con proveedor conocido y 10 evaluaciones puedes confirmar otro asesor disponible. Las decisiones sin informar no se cuentan como rechazos.

El navegador recuerda el idioma elegido; el modo automático sigue a Harness y usa el idioma del navegador si falta el paquete. La CLI consulta `--lang`, `LC_ALL`, `LC_MESSAGES` y `LANG` en ese orden.

```sh
dsh-chatgpt-connect compatibility [version]
dsh-chatgpt-connect doctor --json --lang es
dsh-chatgpt-connect models
dsh-chatgpt-connect usage [--days 1|7|30] [--format json|csv]
dsh-chatgpt-connect backup <file> [--include-usage]
dsh-chatgpt-connect restore <file> [--only alias,favorites,models,presets,budget,advisor,usage] [--merge] [--apply] [--include-usage]
dsh-chatgpt-connect --help --lang es
```

`doctor` no realiza inferencias; `test --model <id>` consume solicitudes del plan (1 para texto, hasta 2 con `--tool`). El uso local no muestra el saldo del plan. No compartas tokens ni enlaces de autorización.

Consulta la documentación completa en el [README en inglés](../README.md) y en [compatibility.md](compatibility.md).
