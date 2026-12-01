# La Panera Rosa · Corrientes

## Revisión visual local

Los cambios aprobados incluyen portada, páginas internas, tarjetas fotográficas de valores y ocho recorridos de modal. La identidad usa Nunito, Inter y Playfair Display Italic, con fuentes incluidas y licencias OFL. El inicio presenta tres platos destacados; la carta conserva cuatro productos ilustrativos.

Los modales siguen siendo simulaciones: no envían consultas, pedidos, postulaciones ni pagos. Reservas y eventos permiten revisar y editar un resumen sin perder los datos.

Esta revisión está guardada en una rama local. No se realizó push ni publicación. Para revisarla se requiere Node compatible con el proyecto y ejecutar los comandos de Desarrollo que figuran más abajo.

## Idiomas

Español, inglés y portugués de Brasil. Astro genera 18 páginas estáticas, sin servicio de traducción en el navegador. Los textos en inglés y portugués son una propuesta para revisión del cliente antes de la publicación definitiva.

- Español conserva `/`, `/carta/`, `/sucursales/`, `/eventos/`, `/nosotros/` y `/preguntas-frecuentes/`.
- Inglés usa `/en/`, `/en/menu/`, `/en/locations/`, `/en/events/`, `/en/about/` y `/en/faq/`.
- Portugués usa `/pt/`, `/pt/cardapio/`, `/pt/unidades/`, `/pt/eventos/`, `/pt/sobre/` y `/pt/perguntas-frequentes/`.
- `src/views/` contiene las seis plantillas compartidas. Las entradas de `src/pages/` pasan el idioma a los componentes.
- `src/i18n/en.json` y `pt.json` guardan las traducciones con el texto español como clave. `src/i18n/routes.js` mantiene las equivalencias entre páginas.
- El selector discreto ES/EN/PT está en la franja superior, separado del navbar en escritorio y móvil. Al abrirlo muestra los nombres completos. Enlaza a la página equivalente y, con JavaScript, conserva `?sucursal=1` o `2` y el fragmento de la URL. Funciona como enlaces estáticos sin JavaScript, con sucursal por defecto.
- Precios y disponibilidad se mantienen una sola vez en `src/data/menu.js`; los precios se muestran como ARS en los tres idiomas.
- Cada página incluye `lang`, canonical y alternates `hreflang`; `sitemap.xml` lista las 18 versiones. Se conserva `noindex` mientras sea una presentación con datos de ejemplo.
- El idioma no se cambia automáticamente ni se redirigen enlaces compartidos.

Mockup estático construido con **Astro 7.4.12 + Tailwind CSS 4.3.5**. Conserva el diseño, las fotos superpuestas, la galería, el neón, la carta y los formularios simulados. No necesita un servidor de aplicación en producción.

## Desarrollo

Requiere Node.js >=22.23.4 y npm >=9.6.5. Se incluye `.nvmrc` con la versión usada localmente; el workflow de GitHub usa Node 24.

```sh
npm ci
npm run dev
```

## Compilación y comprobaciones

```sh
npm run build
npm run verify
npm run preview
```

La salida es `dist/`: HTML, CSS, JavaScript e imágenes. `astro preview` sirve para revisar esa salida localmente, no como servidor de producción. No subir `node_modules` al hosting.

```sh
npm run build:github-test
```

Este último comando construye y verifica una copia con base `/panera-pages-test/` dentro de `.astro/github-pages-test/`, sin sobrescribir la salida normal de `dist`.

## Estructura

- `src/pages/` y `src/views/`: seis páginas compartidas en tres idiomas, más el mapa del sitio.
- `src/layouts/SiteLayout.astro`: documento, metadatos, estilos y JavaScript compartidos.
- `src/components/`: cabecera, portada, carta, promociones, sucursales, eventos, neón, historia, galería, FAQ, pie y diálogo.
- `src/data/menu.js`: productos ilustrativos.
- `src/lib/urls.js`: URLs de páginas e imágenes compatibles con la ruta del repositorio. La carta acepta `?sucursal=1` o `?sucursal=2`.
- `src/scripts/`: interacciones de carta/formularios, movimiento y bloques visuales.
- `src/styles/global.css`: tema y utilidades Tailwind.
- `src/styles/design.css`: diseño y efectos específicos de la marca, conservados en la capa de componentes. Patrones compartidos usan `@apply` y las plantillas usan utilidades Tailwind.
- `src/styles/pages.css`: páginas internas y footer compacto. Los detalles de pagos y políticas están en FAQ; horarios, contacto y delivery en Sucursales.
- `public/assets/`: imágenes de referencia; ver `ASSETS.md`.

Se omite deliberadamente Preflight de Tailwind para conservar el reset y la apariencia ya revisados. Tailwind se compila localmente: no se utiliza un CDN ni un compilador en el navegador. La carta se renderiza durante el build; el JavaScript agrega búsqueda y filtros después.

## GitHub Pages

1. Subir este proyecto a la raíz de un repositorio de GitHub, incluyendo `package-lock.json` y `.github/workflows/deploy-pages.yml`.
2. En **Settings → Pages → Source**, elegir **GitHub Actions**.
3. Publicar en `main` o ejecutar el workflow manualmente.

El workflow usa la acción oficial de Astro, compila y valida el sitio, y despliega `dist`. Detecta automáticamente usuario y repositorio para `site` y `base`. También contempla repositorios `<usuario>.github.io` en la raíz.

Para dominio propio, configurar ese dominio en GitHub Pages y definir las variables de repositorio `SITE_URL=https://tu-dominio.com` y `SITE_BASE=/`. Si se usa otra rama, cambiar `branches` en el workflow. El mockup incluye `noindex,nofollow`; revisar esa etiqueta al preparar el lanzamiento comercial. La publicación habitual en GitHub Pages es pública; la actual de Sites se conserva privada.

No se creó un repositorio GitHub ni se ejecutó el workflow en una cuenta del usuario durante esta migración; se verificaron localmente las dos variantes de salida.

## Publicación en Sites

`.openai/hosting.json` conserva el proyecto existente y declara `dist` como salida estática. El proyecto se sincroniza por el flujo de Sites y se publica su build. Ese archivo identifica exclusivamente esta publicación; no hace falta para GitHub Pages.

## Datos y funciones de demostración

Reservas, eventos, gift cards y pedidos siguen siendo simulaciones. No se envían datos ni se realizan pagos. Los dos locales comparten un catálogo ilustrativo; precios, direcciones, horarios y políticas deben validarse con el cliente. Astro/Tailwind no agregan un CMS ni un backend.

## Dependencias: aviso pendiente

La auditoría del 18/11/2026 reportó 10 entradas de severidad alta, propagadas por una vulnerabilidad ReDoS de `picomatch` en el árbol de compilación. El aviso [GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf) indicaba que no había versión parcheada disponible. No se aplicó un downgrade mayor automático ni un parche local no verificado.

`picomatch` no se importa desde los scripts del cliente. La publicación entregada contiene solo archivos estáticos y no ejecuta Node.js, Astro o picomatch para atender visitas. El entorno de desarrollo se sirve en 127.0.0.1; no exponerlo como servidor público ni procesar patrones de compilación no confiables. Revisar el aviso y actualizar las dependencias cuando exista una solución compatible.

## Documentación oficial

- [Astro + Tailwind](https://docs.astro.build/en/guides/styling/#tailwind)
- [Astro en GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)
- [Tailwind sin Preflight](https://tailwindcss.com/docs/preflight#disabling-preflight)
