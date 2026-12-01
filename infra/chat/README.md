# Asistente demo de La Panera Rosa

Implementación en `feature/asistente-chat`. Sitio Astro estático; solo el chat llama al servidor externo. No requiere un dominio definitivo. No se modificó el workflow de Rabincho.

## Estado verificado el 1 de diciembre de 2026

- Workflow independiente creado y publicado: https://n8n.rabinchofumigaciones.com/workflow/qJj6sBcjI82u6t4o
- Endpoint: `https://n8n.rabinchofumigaciones.com/webhook/panera-rosa-chat`.
- Ollama: `gemma3:4b`, servidor interno indicado por el propietario. Sin credenciales en el frontend.
- Llamada real del navegador en español, inglés y portugués. Probada vista de 390 × 844 y escritorio.
- OPTIONS permite los orígenes configurados; un origen ajeno recibe un origen que no coincide y el navegador impide leer la respuesta. Un clientId incorrecto obtiene HTTP 400.
- En el editor se configuraron y verificaron las tres opciones **Do not save**: ejecuciones fallidas, exitosas y manuales. Importar nodos desde archivo no aplicó automáticamente los settings del JSON: verificar estas opciones al reinstalar.
- El panel de Cloudflare quedó en “Loading dashboard”. **No se verificó ni extendió la regla de rate limiting al nuevo endpoint.** Completar antes de difundir la demo públicamente.

## Probar localmente

Copiar `.env.example` como `.env.local`, instalar con `npm ci` y ejecutar `npm run dev`. La URL se configura al compilar/iniciar Astro; reiniciar el servidor después de cambiarla. En esta sesión la demo usa http://127.0.0.1:4322/ porque otro proyecto ya ocupa 4321.

Para un futuro despliegue en Pages, configurar la variable del repositorio `PUBLIC_CHAT_WEBHOOK_URL` con el endpoint anterior. El workflow de GitHub la pasa al build. No ejecutar manualmente el deploy desde esta rama: el único entorno Pages del repositorio reemplazaría el sitio existente. Esta implementación no se fusionó a `main`.

## Contrato

POST JSON:

```json
{"clientId":"panera-rosa","locale":"es","message":"¿Cómo reservo?","history":[]}
```

Respuesta: `{"reply":"Texto simple"}`. `locale`: `es`, `en`, `pt`. El historial contiene solo intercambios anteriores completos, sin el saludo ni la consulta actual. Solo se aceptan roles user/assistant; máximo 40 mensajes y 16.000 caracteres de contexto, consulta de 2.000 caracteres, respuesta de 12.000. El servidor fija modelo y reglas. HTTP 400 para consultas inválidas; 502 para fallos o respuestas inválidas de Ollama. Timeout: 55 segundos en n8n y 60 segundos en navegador.

## Contenido y conversaciones

El contexto es una síntesis manual de los contenidos actuales del sitio, con platos ilustrativos y datos pendientes explícitos. No hay rastreo automático ni RAG: actualizar `preparar-consulta.js` cuando el cliente confirme contenido. Regenerar el JSON con `node infra/chat/generate-workflow.mjs`, revisar y publicar una nueva versión en n8n.

Historial en `sessionStorage`, clave `chat_history_panera-rosa_es` (o `en`/`pt`), por pestaña e idioma. Nueva conversación elimina el historial del idioma actual y cancela la solicitud pendiente. No se creó una base de conversaciones. Las consultas y el contexto se envían a n8n/Ollama para responder; esto no garantiza ausencia de registros técnicos de infraestructura.

WhatsApp está deshabilitado y marcado como próximo. No se usa un número ficticio que pueda pertenecer a otra persona. No se toman reservas, pedidos ni pagos. Las respuestas son de IA y pueden equivocarse: las instrucciones y los ejemplos reducen errores, pero no garantizan exactitud.

## Cloudflare: pendiente concreto

La regla de referencia solo contempla Rabincho. Incorporar estos cuatro paths a la regla existente, conservando todos los actuales y el resto de sus condiciones:

```text
"/webhook/panera-rosa-chat"
"/webhook/panera-rosa-chat/"
"/webhook-test/panera-rosa-chat"
"/webhook-test/panera-rosa-chat/"
```

Mantener el umbral de referencia de 10 solicitudes por 10 segundos y bloqueo de 10 segundos, si sigue siendo el apropiado para el uso compartido del servidor; OPTIONS también cuenta. No se hizo una prueba de carga sobre el servidor compartido. CORS y clientId **no son autenticación** y no evitan llamadas de clientes que no sean navegadores. No ampliar accesos al editor ni publicar Ollama directamente.

## Verificación

`npm run test:chat` cubre aislamiento, validación, límites, idioma, persistencia, texto sin HTML, reintentos, reset, respuestas tardías y timeout. `npm run build && npm run verify` valida las 18 páginas estáticas. `npm run build:github-test` comprueba rutas con la base de GitHub Pages.
