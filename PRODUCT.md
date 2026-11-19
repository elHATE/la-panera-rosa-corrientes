# Producto
## Arquitectura vigente
Tres idiomas: español argentino, inglés y portugués de Brasil. Se comparten seis plantillas y se generan 18 páginas estáticas. El selector conserva la página equivalente y la sucursal elegida. Las traducciones son propuestas para revisión del restaurante. La carta y las consultas simuladas se traducen; fotos, precios y disponibilidad se mantienen compartidos. El presupuesto PDF previo no cambia por esta implementación de demostración.
Seis páginas estáticas: Inicio, Carta, Sucursales y reservas, Eventos, Nosotros y Preguntas frecuentes. Inicio muestra una selección de platos, accesos por sucursal, acciones del mes, gift cards, menú express y un adelanto de eventos. Footer compacto con seis accesos secundarios: sucursales y horarios, FAQ, medios de pago, empleo, contacto y redes. El repositorio público elHATE/la-panera-rosa-corrientes se publica en GitHub Pages; la copia anterior en Sites es independiente.
## Platform
web
## Propósito
Mockup del sitio del restaurante para presentar al cliente, por pedido del usuario. Sustituye la propuesta de presupuesto en la publicación. No es el sitio operativo del restaurante.
## Hechos confirmados
Dos sucursales en Corrientes Capital. Presupuesto en ARS. Identidad rosa. Necesidades detalladas en el mensaje inicial.
## Decisiones abiertas
Direcciones, cartas por local, cobros, autorización de marca, proveedores, honorarios finales. El precio es una estimación sugerida, sin investigación de tarifas de mercado.
## Implementación
Astro 7.4.12 con salida static, Tailwind CSS 4.3.5 y plugin oficial @tailwindcss/vite. Componentes y layout compartidos, catálogo en src/data/menu.js y JavaScript propio para interacciones. Tailwind aporta tema, utilidades y patrones compartidos; el diseño se conserva en src/styles/design.css y las páginas internas en src/styles/pages.css. La carta inicial se renderiza al compilar. Selector de dos sucursales y simulaciones de reserva/eventos; sin cobros ni envíos reales. GitHub Pages con workflow y rutas según repositorio. Documentos comerciales originales separados en outputs.
