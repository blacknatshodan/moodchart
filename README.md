# Moodchart

Aplicación web progresiva (*Offline-First* PWA) minimalista y *mobile-first* para el seguimiento diario de horas de sueño, nivel de energía y estado de ánimo en ciclos móviles de 14 días.

## Arquitectura y tecnologías

- **Estructura y estilos:** HTML5 semántico y CSS3 con variables personalizadas (`:root`), diseño responsivo vertical y tema oscuro.
- **Lógica y visualización:** Vanilla JavaScript (ES6+) orientado a eventos y **Chart.js** para el trazado comparativo de los últimos 14 registros.
- **Persistencia privada:** Almacenamiento local en el navegador mediante `localStorage`, complementado con exportación e importación de respaldos portátiles en formato **JSON** para entornos con limpieza automática de historial.
- **Disponibilidad sin conexión:** `manifest.json` e ícono vectorial (`icon.svg`) para instalación en pantalla de inicio, junto con un **Service Worker** (`sw.js`) con estrategia *Cache First*.

## Estructura del proyecto

```text
moodchart/
├── docs/
│   ├── guia_estudio_moodchart.pdf                              # Documento estructural y guía técnica v1
│   ├── Mapas Conceptuales - Estudio y Arquitectura Moodchart.pdf
│   └── Sistema Visual y Paleta UX - Moodchart.pdf
├── css/
│   └── styles.css                   # Sistema visual mobile-first y variables
├── js/
│   └── app.js                       # Lógica DOM, localStorage, Chart.js y JSON
├── index.html                       # Estructura principal
├── manifest.json                    # Metadatos de instalación PWA
├── sw.js                            # Service Worker para caché offline
└── icon.svg                         # Ícono vectorial de la aplicación
```
## Mejoras planificadas

### Pulido técnico (v1.1)
- [ ] **Validación y feedback visual:** Verificar rangos válidos en la carga de horas de sueño (0 a 24) y mostrar confirmaciones visuales breves al guardar o importar respaldos JSON.
- [ ] **Estado vacío (*Empty State*):** Incorporar mensajes guía en las vistas de evolución y registros recientes cuando todavía no existan datos cargados.
- [ ] **Auditoría PWA:** Verificar la carga completa de íconos en `manifest.json` (192x192 y 512x512) y el funcionamiento del caché *offline* mediante el *Service Worker*.

### Próxima versión (v2.0)
- [ ] Filtros por rango de fechas y exportación de historial en formato CSV.
- [ ] Visualización comparativa de correlación entre horas de sueño y estado de ánimo.
- [ ] Sincronización opcional en la nube mediante base de datos externa.