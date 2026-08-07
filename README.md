# Sitio Web Profesional: Franco Fontana Vergara

Sitio web oficial de Franco Fontana Vergara, Licenciado en Psicología de la Actividad Física y del Deporte, especialista en alto rendimiento y deportes de raqueta (Pádel, Tenis).

## Tecnologías Utilizadas

- **Framework**: [Astro](https://astro.build/) (v4+) - Seleccionado por su altísima performance y generación de sitios estáticos (SSG).
- **Estilos**: Vanilla CSS con variables CSS nativas, diseño moderno tipo *Glassmorphism*.
- **Internacionalización (i18n)**: Sistema de ruteo nativo de Astro (`/es/` y `/en/`) con diccionario propio en `src/i18n/ui.ts`.
- **Formulario de Contacto**: Integración asíncrona dual (Formspree para respaldo de emails + Redirección directa a WhatsApp con pre-llenado de datos).

## Arquitectura y Estructura del Proyecto

```text
/
├── assets/                 # Recursos gráficos originales o de referencia
├── public/                 # Assets estáticos servidos directamente
│   ├── scripts/            # Scripts JS (animaciones, fetch de form)
│   └── styles/             # Hoja de estilos global (CSS)
├── src/
│   ├── i18n/               # Diccionarios de traducción (ES/EN)
│   ├── layouts/            # Componentes de Layout (Layout.astro)
│   └── pages/
│       ├── [lang]/         # Rutas dinámicas para idiomas (/es, /en)
│       └── index.astro     # Script de detección de idioma y redirección
└── astro.config.mjs        # Configuración de compilación e i18n
```

## Características Clave

1. **Diseño Premium**: Paleta oscura (Dark Mode nativo), botones *ghost*, componentes tipo *Glassmorphism* (desenfoque de fondo) y micro-interacciones.
2. **Animaciones al hacer scroll**: Uso de `IntersectionObserver` para revelar elementos gradualmente de forma fluida.
3. **Estadísticas dinámicas**: Contadores numéricos que se animan al entrar en pantalla.
4. **Multilenguaje (SSG)**: El sitio pre-construye todas las páginas en todos los idiomas para velocidad extrema de carga, redirigiendo automáticamente según el navegador del usuario.
5. **SEO Avanzado**: Incluye `manifest.json` (Web App PWA), `robots.txt`, y metadatos enriquecidos `JSON-LD` (Schema.org) configurados para un Psicólogo de alto rendimiento, optimizando cómo Google y las IAs entienden e indexan el sitio.

## Comandos Útiles

Ejecutar desde la raíz del proyecto en la terminal:

| Comando                   | Acción                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Instala las dependencias                         |
| `npm run dev`             | Inicia el servidor local en `localhost:4321`     |
| `npm run build`           | Compila la versión de producción en `./dist/`    |
| `npm run preview`         | Previsualiza el build compilado                  |

## Notas de Configuración (IMPORTANTE)

Para que el formulario de contacto envíe correos electrónicos, debes:
1. Registrarte en [Formspree](https://formspree.io/).
2. Crear un nuevo formulario asociado a tu cuenta de email.
3. Ir al archivo `public/scripts/main.js` (o `src/scripts/main.js` si fue migrado) y buscar la constante `ENDPOINT`.
4. Reemplazar `"https://formspree.io/f/TU_FORM_ID"` con el enlace real provisto por Formspree.

---
**Desarrollado por Devrow Software.**
