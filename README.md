# Respira · yoga en casa

App de yoga en casa de principiante a avanzado: un programa de 32 semanas en 6 fases, guiado por la respiración, con sonidos de meditación y 130 posturas ilustradas.

**Abrir la app:** https://erickrore2-blip.github.io/yoga-beginer/

## Qué incluye

- **Plan de 32 semanas** en 6 fases (Fundamentos, Movilidad, Fuerza y equilibrio, Flujo, Intermedio, Avanzado), con prueba de nivel inicial.
- **Reproductor guiado**: temporizador por respiraciones, campanas y "tin" al sostener cada postura, tonos para inhalar y exhalar, voz guía y vibración.
- **Sonido de meditación** de fondo (cuencos, lluvia, olas), generado en tiempo real en el teléfono.
- **130 posturas** con buscador, filtros y vista de lado izquierdo en espejo.
- **Sesiones libres**: abrir caderas, yin, restaurativa, cuerpo completo, 5 técnicas de respiración y meditación.
- **Progreso**: racha, minutos por semana, historial y pruebas de flexibilidad.
- **Limitaciones físicas**: omite automáticamente posturas de riesgo (cuello, muñecas, rodillas, espalda baja, presión alta, embarazo).
- Funciona **sin internet** y se instala en la pantalla de inicio (PWA). El avance se guarda solo en cada teléfono.

## App de Android (APK)

Descarga directa del último APK: https://github.com/erickrore2-blip/yoga-beginer/releases/latest/download/Respira.apk

Ábrelo en el celular para instalarlo (si Android lo pide, permite *instalar apps desconocidas* para el navegador). Cada cambio en `main` compila un APK nuevo con GitHub Actions (`.github/workflows/android.yml`) y lo publica en *Releases*.

Para que cada versión nueva se instale encima de la anterior sin perder el avance, guarda una llave de firma en los secretos del repositorio `ANDROID_KEYSTORE_B64` y `ANDROID_KEYSTORE_PASSWORD` (alias `respira`). Sin ellos, cada APK usa una llave temporal y hay que desinstalar la versión anterior para actualizar.

## Instalar la versión web en el celular

- **Android (Chrome):** abre el enlace → menú ⋮ → *Agregar a la pantalla principal* / *Instalar app*.
- **iPhone (Safari):** abre el enlace → botón Compartir → *Agregar a inicio*.

## Desarrollo

Hecha con React 19, TypeScript, Vite, Zustand, Motion, vite-plugin-pwa y Capacitor (Android).

```bash
npm install
npm run dev      # servidor local
npm run build          # compilación web en dist/
npm run build:android  # compila para Android y sincroniza el proyecto android/
```

Cada cambio en la rama `main` se compila con GitHub Actions y se publica en la rama `gh-pages` (`.github/workflows/deploy.yml`). En *Settings → Pages* la fuente es *Deploy from a branch → gh-pages / (root)*.

### Estructura

```
src/
  data/poses.ts      catálogo de posturas
  data/program.ts    fases, sesiones y flujos
  lib/timeline.ts    convierte una sesión en segmentos de tiempo con sus sonidos
  lib/audio.ts       campanas, tonos, ambiente de meditación y voz (Web Audio)
  screens/           Inicio, Plan, Posturas, Progreso, Ajustes, Reproductor
public/poses/        ilustraciones en WebP con fondo transparente
```

## Aviso

Esta app no sustituye a un instructor ni a una indicación médica. Estira hasta una tensión moderada, nunca al dolor, y consulta a tu médico o fisioterapeuta si tienes alguna lesión o condición.
