---
name: sincronizar-figma
description: Receta de la sincronización diaria Figma → código del sistema de diseño. Lee de Figma las variables, los estilos de texto y las propiedades de las componentes, detecta qué ha cambiado, lo lleva al código en una PR, la revisa, la fusiona si todo está bien y publica la versión nueva del paquete. Úsala cuando la tarea programada de las 9:00 la invoque o cuando pidan sincronizar el código con Figma, comprobar si Figma ha cambiado o sacar a mano una sincronización.
---

# Sincronizar Figma → código

Archivo de Figma: https://www.figma.com/design/cG4LQeErHQzHR46VSAhTt2 (fileKey `cG4LQeErHQzHR46VSAhTt2`). Es la fuente de verdad.

Lo que se compara:

| En Figma | En el repositorio |
|---|---|
| Variables y estilos de texto (Fundamentos) | `src/tokens/figma.json` → `src/tokens/tokens.css` (`npm run tokens`) |
| Componentes y sus propiedades | `src/ui/figma-componentes.json` (foto de Figma) y `src/ui/<Componente>/` |

Herramientas que usa la receta:

- `scripts/figma/leer-fundamentos.js` y `scripts/figma/leer-componentes.js`: se pegan en `use_figma`. Solo leen.
- `node scripts/sincronizar-figma.mjs fundamentos|componentes <crudo.json> [--escribir]`: compara, clasifica cada cambio (`patch`, `minor`, `major`), revisa el contraste de los roles de color y, con `--escribir`, actualiza los JSON. Imprime un informe en JSON con `hayCambios`, `nivel`, `autonomo`, `motivosParaEsperar`, `cambios`, `avisos` y `contraste`.

## Autonomía

Carlos autorizó el 9 de diciembre de 2026 que esta sincronización fusione sus propias PR y publique la versión **solo** cuando se cumple todo esto:

1. `autonomo: true` en los dos informes del script: nada `major` (eliminaciones, renombrados, cambios de tipo o de nombre CSS), ninguna componente nueva y ningún par de colores que deje de cumplir WCAG 2.2 AA.
2. La revisión de código (paso 7) termina sin hallazgos pendientes, tampoco bloqueantes ni importantes de la auditoría de accesibilidad.
3. `npm run lint`, `npm run build` y las pruebas de Storybook pasan en local, y el check **Verificar** de la PR está en verde.

En esta sincronización, para lo que cumple esas condiciones, **Figma manda**: es la excepción acordada a «si el código y Figma no coinciden, pregunta» de `AGENTS.md`. Todo lo demás se deja en una PR con la etiqueta `necesita-revision`, sin fusionar, y se avisa a Carlos.

Límites que no cambian:

- Nunca escribas en Figma. Esta receta solo lee.
- Nunca subas directo a `main`, nunca hagas force-push a `main`, nunca te saltes hooks ni checks, nunca debilites ni quites pruebas para conseguir un verde.
- Nunca fusiones PR ajenas. Las únicas que fusionas son la de sincronización de hoy y la PR **Versión nueva** que abre el workflow Publicar, con las condiciones de abajo.
- Nunca cambies la versión de `package.json` a mano ni publiques con `npm publish`: publica el workflow Publicar.
- Si el control de permisos te deniega un merge, no lo reintentes ni busques otra vía: déjalo en «Te toca».
- Como mucho una PR de sincronización y una PR de componente nueva por ejecución.

## Receta

### 1. Preparación

- Trabaja en el worktree que te indique la tarea, creado desde `origin/main`. Lee su `AGENTS.md`.
- `npm ci`.
- Carga la skill de Figma `figma-use` (o `skill://figma/figma-use/SKILL.md`) y abre `create_session` con el fileKey. Reutiliza el `sessionId` en todas las llamadas.
- Mira las PR abiertas de sincronización: `gh pr list --label sincronizacion-figma --state open --json number,title,headRefName,labels`.

### 2. Leer Figma (solo lectura)

1. Pega en `use_figma` el contenido de `scripts/figma/leer-fundamentos.js` y guarda la salida, tal cual, en `$TMPDIR/figma-fundamentos.json` (fuera del repositorio).
2. Lista las páginas: `return figma.root.children.map(p => ({ id: p.id, name: p.name }))`.
3. Para la página `Componentes` y cada página que empiece por `↳ `, pega `scripts/figma/leer-componentes.js` cambiando `PAGINA` por su id. Lanza **todas las llamadas en paralelo, en un solo mensaje**. Junta las salidas en un array y guárdalo en `$TMPDIR/figma-componentes.json`.

Si Figma no responde o una llamada falla dos veces, para: informe 🔴 «no he podido leer Figma» y nada más.

### 3. Comparar

```sh
node scripts/sincronizar-figma.mjs fundamentos "$TMPDIR/figma-fundamentos.json"
node scripts/sincronizar-figma.mjs componentes "$TMPDIR/figma-componentes.json"
```

- Si ninguno tiene `hayCambios: true`: informe 🟢 «Figma y el código coinciden» y termina (borra el worktree).
- Si ya hay una PR de sincronización abierta con exactamente los mismos cambios (compara con la tabla de su descripción), no abras otra: solo revisa su estado (paso 8) y termina.

### 4. Rama

- Si hay una PR de sincronización abierta que **no** es de componente nueva, sigue en su rama: `git fetch origin && git switch <rama> && git rebase origin/main`. Si el rebase tiene conflictos, `git rebase --abort`, ciérrala con un comentario («sustituida por la de hoy») y empieza de cero.
- Si no, crea `claude/figma-sync-<AAAA-MM-DD>` desde `origin/main`.

### 5. Aplicar los cambios

**Fundamentos**

```sh
node scripts/sincronizar-figma.mjs fundamentos "$TMPDIR/figma-fundamentos.json" --escribir
npm run tokens
```

- Un estilo de texto nuevo llega con `"uso": ""`: rellénalo con una frase corta sacada de su descripción en Figma o de la página Fundamentos, y dilo en la PR.
- Si un aviso dice que falta `codeSyntax.WEB`, la variable no se puede generar: no inventes el nombre CSS. Es `major` de hecho: deja la PR en `necesita-revision` y explícalo.
- Las páginas de `src/docs/fundamentos/` leen `figma.json`: no repiten valores. Si un ámbito nuevo de Figma no está en el tipo `Ambito` de `src/docs/fundamentos/datos.ts`, añádelo.

**Componentes que ya están en código** (`enCodigo: true`)

```sh
node scripts/sincronizar-figma.mjs componentes "$TMPDIR/figma-componentes.json" --escribir
```

Para cada cambio de propiedad de una componente que está en `src/ui/<codigo>/`:

- Invoca antes `/component-docs` y `/write-stories`, como pide `AGENTS.md`.
- Lee el maestro en Figma (`get_design_context` y `get_screenshot` del set, con su id de `figma-componentes.json`) y la tarjeta **Accesibilidad y código** de su ficha.
- Sigue las referencias de `/nueva-componente-codigo`: [componente.md](../nueva-componente-codigo/references/componente.md) para nombres de props y estilos, [historias.md](../nueva-componente-codigo/references/historias.md) para las historias y [accesibilidad.md](../nueva-componente-codigo/references/accesibilidad.md) para el contrato.
- Una propiedad o un valor nuevo lleva su prop, su estilo (solo tokens de rol), su historia y, si cambia el comportamiento accesible, su línea en `<Componente>.contrato.ts` con su prueba. Actualiza la ficha `<Componente>.mdx`.
- Si el cambio choca con el patrón del APG o con React Aria, no decidas tú: deja la PR en `necesita-revision` y explica el choque.

Los cambios de componentes que no están en código solo actualizan `figma-componentes.json`.

**Componentes nuevas** (`nueva: true`)

- Por cada una, abre una issue «Componente nueva en Figma: <nombre>» con las etiquetas `sincronizacion-figma` y `componente-nueva`, su página, su id y sus propiedades. No la pases a código en la PR de sincronización: esa PR solo la añade a `figma-componentes.json`.
- Después de fusionar o dejar lista la PR de sincronización, si hay issues abiertas con `componente-nueva` sin PR enlazada, toma **la más antigua** y pásala a código con `/nueva-componente-codigo` en una rama `claude/componente-<slug>` desde `origin/main`. Abre su PR con `Closes #<issue>` y las etiquetas `sincronizacion-figma` y `necesita-revision`. **Esa PR no se fusiona nunca sola.** Las preguntas que la skill te mandaría hacer, escríbelas en la descripción de la PR en una sección «Preguntas para Carlos».

### 6. Changeset y verificación local

- Si el nivel conjunto es `patch`, `minor` o `major`, escribe `.changeset/figma-<AAAA-MM-DD>.md` con ese nivel para `@cgm164/sistema-diseno` y una línea por cambio, en español («`gris-600` pasa de `#2f2f2f` a `#595959`»). Si el nivel es `ninguno` (solo descripciones o componentes que no están en código), no hay changeset ni versión.
- Comprueba, en este orden, y arregla lo que falle:

```sh
npm run tokens && git status --short src/tokens   # tokens.css coincide con figma.json
node scripts/sincronizar-figma.mjs contraste      # pares de color que no cumplen
npm run lint
npm run build
npx playwright install chromium
npx vitest run --project storybook
```

- Busca valores en crudo en los CSS que hayas tocado: `grep -rnE '#[0-9a-fA-F]{3,8}|[0-9.]+(px|rem)|rgb\(' src/ui --include='*.css'`. No debe haber ninguno.

### 7. PR y revisión de código

1. Commit en español que diga qué cambia en Figma, push y PR con `gh pr create`:
   - Título: `Figma → código: <resumen corto> (<AAAA-MM-DD>)`.
   - Etiqueta `sincronizacion-figma` (créala si no existe) y, si `autonomo` es `false`, también `necesita-revision`.
   - Descripción: tabla de cambios (qué, antes, después, nivel), tabla de contraste con lo que empeora o ya fallaba, `motivosParaEsperar` si los hay, comprobaciones hechas y el changeset.
2. Revisión: invoca la skill `code-review` con nivel `high` sobre la PR. Además, lanza un subagente que revise el diff, sin tu razonamiento, contra `AGENTS.md`: mismos nombres que Figma, solo tokens de rol, nada en crudo, historias y contrato al día, changeset correcto. Si el diff toca `src/ui/` o los tokens de color, de foco o `target/*`, lanza también, en paralelo, el subagente `auditor-accesibilidad` (skill `/auditar-accesibilidad`) con el diff: revisa el teclado, lo que recibe el lector de pantalla y WCAG 2.2 AA en el navegador. Sus hallazgos bloqueantes e importantes son hallazgos de esta revisión, y sus «Preguntas para Carlos» dejan la PR en `necesita-revision`.
3. Arregla los hallazgos confirmados, vuelve a verificar (paso 6) y repite la revisión. Como mucho dos rondas. Si quedan hallazgos, la PR queda en `necesita-revision`.
4. Deja en la PR un comentario con el resultado de la revisión: hallazgos, qué se arregló y qué queda.

### 8. Fusionar

- Espera al check **Verificar**: `gh pr checks <n> --watch`. Si falla, mira el log (`gh run view --log-failed`), arregla y vuelve a empujar, como mucho dos veces.
- Fusiona solo si se cumplen las tres condiciones de [Autonomía](#autonomía): `gh pr merge <n> --squash --delete-branch`.
- Si no se cumplen, la PR se queda abierta con `necesita-revision` y lo que falta va en «Te toca».

### 9. Publicar la versión

Solo si has fusionado una PR con changeset:

1. Espera al workflow **Publicar** en `main`: `gh run list --workflow Publicar --branch main --limit 1` y `gh run watch <id> --exit-status`.
2. Busca la PR **Versión nueva**: `gh pr list --head changeset-release/main --state open --json number,title,body`.
3. Revísala antes de fusionarla:
   - La subida de versión no es `major`. Si lo es, déjala para Carlos.
   - Lista los changesets que incluye. Si hay changesets de otras PR ya fusionadas en `main`, se publican también: dilo en el informe.
   - En su rama, `npm ci && npm run build` pasa. Sus checks no corren solos (la abre `GITHUB_TOKEN`), por eso el build es local.
4. `gh pr merge <n> --squash --delete-branch`.
5. Espera al nuevo run de **Publicar** y comprueba que la versión está publicada: `gh api /users/cgm164/packages/npm/sistema-diseno/versions --jq '.[0].name'`.

### 10. Informe

Responde en español, breve:

```
🟢|🟡|🔴 <una línea: qué ha pasado hoy>

Te toca: <lo que necesita a Carlos, o «nada»>
He hecho: <PR, versión publicada, issues>
Cambios en Figma: <lista corta>
Revisión: <hallazgos y arreglos>
```

- 🟢: sin cambios, o cambios fusionados y versión publicada.
- 🟡: hay una PR o issue esperando a Carlos.
- 🔴: algo ha fallado (Figma no responde, CI rota que no has podido arreglar, publicación fallida).

Borra el worktree al terminar si su trabajo ya está fusionado o en una PR.
