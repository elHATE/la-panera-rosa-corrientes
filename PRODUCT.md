# Producto
## Platform
web
## Propósito
Mockup del sitio del restaurante para presentar al cliente, por pedido del usuario. Sustituye la propuesta de presupuesto en la publicación. No es el sitio operativo del restaurante.
## Hechos confirmados
Dos sucursales en Corrientes Capital. Presupuesto en ARS. Identidad rosa. Necesidades detalladas en el mensaje inicial.
## Decisiones abiertas
Direcciones, cartas por local, cobros, autorización de marca, proveedores, honorarios finales. El precio es una estimación sugerida, sin investigación de tarifas de mercado.
## Implementación
Astro 7.4.12 con salida static, Tailwind CSS 4.3.5 y plugin oficial @tailwindcss/vite. Quince componentes Astro, layout compartido, catálogo en src/data/menu.js y JavaScript propio para interacciones. Tailwind aporta tema, utilidades y patrones compartidos; el diseño y efectos específicos se conservan en src/styles/design.css. La carta inicial se renderiza al compilar. Selector de dos sucursales y simulaciones de reserva/eventos; sin cobros ni envíos reales. Sitio privado en Sites. GitHub Pages preparado con workflow y rutas según repositorio, sin despliegue GitHub realizado. Documentos comerciales originales separados en outputs.
