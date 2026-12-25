# Changelog

## v0.1.4.3

### Новое
- **Внешние GLSL-эффекты в `.amplugin`:** плагины теперь могут содержать собственные `.xml`-эффекты (`effects/` или список `"effects"` в `manifest.json`) с превью из `file://`, автоматической регистрацией при запуске и выгрузкой при отключении или удалении.
- **Поддержка pure-GLSL плагинов:** в менеджере плагинов можно импортировать и запускать `.amplugin` без JS-скрипта (отображается метка `GLSL`, безопасная перезагрузка эффектов).

### Исправления
- **Тайлинг и камера:** убраны полосы из растянутых крайних пикселей в эффектах `Tiles` и `Motion Tile` при сильном сдвиге или отдалении камеры, а также увеличен запас `overdraw`.
- **Расчёт `overdraw` с камерой:** исправлено обрезание слоёв с `overdraw`-эффектами при сильном сдвиге или отдалении активной камеры.
- **Логи плагинов:** убраны ложные ошибки отсутствия скрипта при автозапуске плагинов без JS-кода.

---

### What's New
- **External GLSL effects in `.amplugin`:** plugins can now bundle custom `.xml` effects (`effects/` or `"effects"` in `manifest.json`) with `file://` thumbnails, automatic registration on startup, and clean unloading on disable or delete.
- **Pure-GLSL plugin support:** Plugin Manager now supports `.amplugin` packages without a JS entry point (labeled `GLSL` with safe effect reload).

### Fixes
- **Tiling & camera:** eliminated stretched edge-pixel streak artifacts in `Tiles` and `Motion Tile` during strong camera pans/zooms and increased their `overdraw` margin.
- **Camera-aware `overdraw`:** fixed clipping of `overdraw`-enabled layers during strong camera pans and zooms.
- **Plugin logs:** eliminated false "script not found" errors when auto-loading plugins without JS code.

## v0.1.4.2

### Исправления
- **3D-вращение (`Move & Transform → Rotation`):** исправлено обрезание углов и вертикальный срез слоя при комбинированных поворотах по `X / Y / Z` (корректная работа с расширенным буфером `overdraw`, скорректированная перспектива и плавный запас по краям).
- **Устойчивость рендера на острых углах:** усилена защита от артефактов при приближении угла поворота к `90°`.

---

### Fixes
- **3D Rotation (`Move & Transform → Rotation`):** fixed clipped corners and vertical slicing during combined `X / Y / Z` rotations by properly sampling the expanded overdraw buffer, pulling back the perspective camera, and adding smooth edge padding.
- **Grazing-angle stability:** improved protection against projection artifacts when tilting layers close to `90°`.

## v0.1.4.1

### Новое
- **Motion Blur (оптический поток)** в разделе **Инструменты → МЕДИА**: аппаратное размытие в движении для видео с настройками `Shutter Angle` (`0°–360°`), `Samples` (`4 / 8 / 12 / 16`), качества Flow (`1/8 | 1/4 | 1/2`), выходного разрешения (`Как в исходнике / 1080p / 720p`) и защиты склеек (`Scene Cut`). Готовый файл сохраняется в `Movies/AM Extended/` с сохранением аудиодорожки.

### Исправления
- **Боковое меню:** исправлено наложение текстов в нижней части левой выдвижной панели.
- **Оформление:** диалоги нового инструмента выполнены в едином светлом стиле мода.

---

### What's New
- **Motion Blur (Optical Flow)** in **Tools → Media**: hardware-accelerated video motion blur with `Shutter Angle` (`0°–360°`), `Samples` (`4 / 8 / 12 / 16`), Flow quality (`1/8 | 1/4 | 1/2`), output resolution (`Source / 1080p / 720p`), and `Scene Cut` protection. Saves to `Movies/AM Extended/` while keeping the audio track.

### Fixes
- **Side drawer:** fixed overlapping text at the bottom of the left navigation drawer.
- **UI consistency:** dialogs for the new tool follow the mod's unified light style.

## v0.1.4

### Новое
- **3D-вращение по осям `X / Y / Z`** в `Move & Transform → Rotation`: переключаемые карточки осей, независимые кейфреймы, графики easing и ввод точного угла.
- **11 новых эффектов** с анимированными превью:
  - **Dual Cube 3D** — двойной 3D-куб (внешний каркас и внутренний куб) с независимым вращением, размером и освещением из Hollow Box;
  - **Hollow Box+** — расширенный Hollow Box с дополнительными 3D-контролами (`Null 2 / Null 3`);
  - **Luma Key AM**, **Heatwave AM**, **Hotspots AM**;
  - Порты из AbsentMotion: **Invert AM**, **Film Grain AM**, **Beat Glitch AM**, **Omino Diffusion+**, **ASCII AM**, **3D Fracture AM**.

### Исправления
- **Сброс вращения `X / Y / Z`:** «Сбросить вращение» теперь сбрасывает именно активную ось (с поддержкой кейфреймов), а «Сбросить преобразование» также обнуляет `X` и `Y`.
- **Обновления внутри приложения:** исправлен запуск установщика APK и добавлен запрос разрешения на установку из неизвестных источников.
- **Единый стиль диалогов:** все кастомные окна и меню мода («ИИ-удаление фона», апдейтер, инструменты, выбор цвета и др.) приведены к единому светлому стилю.
- **3D Fracture и Dual Cube 3D:** исправлены обрезка осколков по краям, артефакты углов и полоса справа при экспорте.

---

### What's New
- **3D Rotation (`X / Y / Z`)** in `Move & Transform → Rotation`: axis toggle cards, independent keyframes, easing curves, and numeric angle input.
- **11 new effects** with animated previews:
  - **Dual Cube 3D** — outer hollow frame + inner cube with independent transforms and Hollow Box lighting;
  - **Hollow Box+** — extended Hollow Box with extra Null-style 3D transform controls (`Null 2 / Null 3`);
  - **Luma Key AM**, **Heatwave AM**, **Hotspots AM**;
  - Ported from AbsentMotion: **Invert AM**, **Film Grain AM**, **Beat Glitch AM**, **Omino Diffusion+**, **ASCII AM**, **3D Fracture AM**.

### Fixes
- **Reset Rotation (`X / Y / Z`):** "Reset Rotation" now resets the active axis (with keyframe support), and "Reset Transform" also clears `X` and `Y`.
- **In-app updater:** fixed APK installer launch issues and added a prompt for unknown-sources install permission.
- **Unified dialog style:** all custom mod dialogs and menus (AI Background Remover, updater, tools, color picker, etc.) now share the same clean light style.
- **3D Fracture & Dual Cube 3D:** fixed shard edge clipping, corner artifacts, and the thin export edge strip.
