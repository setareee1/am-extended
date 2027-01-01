# Changelog

## v0.2.7.9

### Новое
- **Эффект «Отразить слой 3D» (`Flip Layer 3D`, категория `3D`):** однопроходный GLSL-эффект с честной обратной 3D-проекцией, настраиваемой перспективой камеры в стиле `Card Wipe` (`0.0–5.0`), неограниченным углом поворота, выбором оси (`X` / `Y` / произвольный угол), смещением точки вращения (`Pivot X / Y` до краёв и дальше), управлением обратной стороной (зеркало / скрыть) и аналитическим сглаживанием краёв. Сохраняет точные пропорции слоя (`16:9`, `9:16`, кастомные) и корректно работает с `overdraw`. Локализация добавлена для RU / EN.
- **Эффект «Двойной поворот 3D» (`Split Flip 3D`, категория `3D`):** новый встроенный эффект на базе `AmFxEngine`, который за один GLSL-проход делит слой на две половинки в локальных координатах (по произвольному положению и углу разреза, включая диагонали) и крутит их независимо в 3D с перспективой камеры, поворотом в противофазе (`Mirror B from A`), режимами опорной точки (**Центр половинки** с раздельной камерой, **Центр слоя**, **Линия разреза**), расхождением (`Spread`), сдвигом по глубине (`Depth Offset`), управлением обратной стороной, корректной Z-сортировкой перекрытий и аналитическим сглаживанием внешних краёв и шва. Сохраняет точные пропорции слоя. Локализация добавлена для RU / EN.

### Исправления
- **Экспорт текущего кадра в PNG сбрасывал кастомные пропорции в `16:9`:** исправлены расчёт размеров при экспорте PNG (теперь используются реальные размеры сцены `width`/`height` вместо устаревших `exportWidth`/`exportHeight`) и синхронизация `exportWidth`/`exportHeight` во всех ветках изменения размеров проекта в настройках — теперь PNG экспортируется в точном соотношении сторон и разрешении проекта.
- **Внутренние проходы кастомных GL-эффектов (`AmFxEngine` / `ParticleEngine`):** исправлена проверка финального прохода (`totalEffects > 0 && effectIndex == totalEffects - 1`), чтобы внутренние проходы не перезаписывали напрямую экранный буфер без учёта трансформации слоя.
- **Локализация `Tools → Motion Blur`:** все захардкоженные русские и смешанные `RU (EN)` подписи, кнопки, тосты и статусы прогресса переведены через `ModLocale` для RU / EN / AR / ID без смешивания языков.

---

### New
- **Flip Layer 3D effect (`3D` category):** single-pass GLSL effect with true inverse 3D perspective projection, adjustable **Card Wipe**-style camera perspective (`0.0–5.0`), unrestricted flip angle, axis selector (**X** / **Y** / custom angle), **Pivot X / Y** offset, backface control (mirror / hide), and analytic edge anti-aliasing. Preserves exact layer aspect ratio (`16:9`, `9:16`, custom) and works cleanly with overdraw. Localized for RU / EN.
- **Split Flip 3D effect (`3D` category):** new built-in `AmFxEngine` effect that splits a single layer into two halves in local coordinates (at any position and diagonal angle) and renders both with independent 3D camera perspective, counter-phase mirroring (**Mirror B from A**), pivot modes (**Half Center** with per-half camera, **Layer Center**, **Split Line**), **Spread**, **Depth Offset**, backface control, perpendicular depth-sorted Z-compositing, and analytic anti-aliasing on both outer edges and the split seam. Preserves exact layer aspect ratio. Localized for RU / EN.

### Fixes
- **Export current frame as PNG resetting custom aspect ratio to `16:9`:** switched PNG export params to read actual scene `width`/`height` instead of stale `exportWidth`/`exportHeight`, and synced `exportWidth`/`exportHeight` across all project resize paths in Project Settings so PNG frames export at the exact project resolution and aspect ratio.
- **Custom GL effect inner passes (`AmFxEngine` / `ParticleEngine`):** tightened the final-pass check (`totalEffects > 0 && effectIndex == totalEffects - 1`) so inner passes never mistakenly blit fullscreen directly onto the scene framebuffer.
- **`Tools → Motion Blur` localization:** replaced all hardcoded Russian and mixed `RU (EN)` labels, buttons, toasts, and progress statuses with clean `ModLocale` entries for RU / EN / AR / ID.

## v0.2.7.8

### Исправления
- **Чёрный экран и ошибки `NO_MEMORY` на тяжёлых проектах:** проведён масштабный аудит стабильности — добавлен контроль пула аппаратных видеодекодеров (`VideoDecoderGuard`, лимит одновременных HW-сессий и вытеснение неиспользуемых `low_latency`-вариантов) с автоматическим откатом на программный декодер (`c2.android.*`) при исчерпании ресурсов, а также безопасная обработка `flush()` и ошибок инициализации в стоковых и ExoPlayer-декодерах (`MediaCodecRenderer`, `RC3/t6Q`, `iI/i7A`, `eL/P`, `W1s/VJ`).
- **Утечки `SurfaceTexture`, `Surface` и фоновых потоков:** добавлено гарантированное освобождение поверхностей, завершение рабочих потоков провайдера ресурсов при закрытии плеера и защита синхронных ожиданий (`CountDownLatch`) от зависания при исключениях и отменах задач.
- **Стабильность GL-рендера, FBO и превью:**
  - `ParticleEngine` и `AmFxEngine` — изоляция GL-ресурсов по контексту/потоку, полная очистка при закрытии редактора, безопасное восстановление GL-состояния только после успешного захвата, синхронизация ленивой рефлексии и защита шейдеров (`pow`).
  - `PreviewCacheManager` и `TurboPreview` — убран синхронный дисковый ввод-вывод из горячего GL-потока, добавлено полное сохранение/восстановление GL-состояния, сброс хендлов при смене контекста и проверка ошибок `texImage2D`.
  - `GroupQualityHelper`, `FrameHistoryBuffer`, `MotionBlurRenderer` и `WipeFxCommon` — защита стека mipmap при исключениях, бюджет VRAM (`160 МБ`) и ограничение циклов `glGetError()`, корректная очистка шейдеров/FBO при ошибках, проверка атрибутов и безопасное кэширование uniform-локаций с очисткой при смене контекста.
  - `MediaOrientationFixer` — перенос `MediaMetadataRetriever` из GL-потока в фоновый исполнитель с кэшированием и паузой повтора для повреждённых файлов.
- **Надёжность экспорта, сжатия видео и ИИ-инструментов:**
  - `VideoCompressorTool` и `VideoMotionBlurTool` — удержание невыгруженного PCM-буфера, корректный маппинг флагов и EOS, монотонный кламп PTS, таймауты ожидания энкодера, программный fallback для декодера и полная очистка EGL/GL-ресурсов (`OutputSurface`, `InputSurface`).
  - `ExportQualityHelper`, `ExportGuard` и `ExportHud` — сохранение точных размеров без скрытого округления, сброс энкодера перед повторной настройкой, подбор безопасного `KEY_LEVEL` и зажатие битрейта к лимиту кодека, потокобезопасные счётчики (`AtomicInteger`) и привязка автоскрытия HUD к поколению экспорта.
  - `BgRemover`, `OnnxBeatBackend` и `BeatDetector` — защита кэшированных битмапов AM от случайного освобождения в `finally`, потокобезопасная работа с ONNX-сессиями (`SESSION_LOCK`) с автопересозданием после обновления модели, корректная проверка размера/перенаправлений при загрузке и защита от `null`-буферов.
- **Защита импортёров, фоновых загрузок и UI:**
  - `FontImporter`, `ProjectImporter`, `AmHubImporter` и `PluginStorage` — добавлены суммарные лимиты числа записей и объёма распаковки ZIP (защита от zip-bomb и OOM), а также гарантированное закрытие сетевых соединений в `try/finally`.
  - `AutoBeatTool`, `PluginManagerActivity`, `UpdateChecker`, `FontImporter`, `ProjectImporter` и `AmHubImporter` — переведены на `WeakReference` для `Activity`/`Dialog`/`View` без удержания ссылок в фоновых потоках и с проверками `isFinishing()/isDestroyed()`.
  - `PluginBridge`, `Transform3DHelper` и `ProjectToolsHelper` — изоляция ошибок в диспетчере `handleActivityResult`, корректная обработка длительности и гармоническое среднее в fallback-расчёте скорости аудио, потокобезопасные `WeakHashMap` и защита `getTag(markerKey)`.
  - Корректное округление FPS при чтении из сцены и безопасная обработка нулевой длительности при расчёте скорости аудио.

---

### Fixes
- **Black screen and `NO_MEMORY` errors on heavy projects:** completed a comprehensive stability audit — added hardware decoder pool management (`VideoDecoderGuard`, capping concurrent HW instances and pruning redundant `low_latency` variants) with automatic software decoder fallback (`c2.android.*`) on resource exhaustion, plus guarded `flush()` and init error handling across stock and ExoPlayer decoders (`MediaCodecRenderer`, `RC3/t6Q`, `iI/i7A`, `eL/P`, `W1s/VJ`).
- **`SurfaceTexture`, `Surface`, and worker thread leaks:** ensured reliable surface release, shutdown of resource-provider worker threads when closing the player, and exception-safe `CountDownLatch` completion on cancelled/failed tasks.
- **GL rendering, FBO, and preview stability:**
  - `ParticleEngine` and `AmFxEngine` — per-context/thread GL resource isolation, full teardown on editor destroy, safe GL state restoration guarded by capture state, synchronized lazy reflection, and safe `pow()` math.
  - `PreviewCacheManager` and `TurboPreview` — removed synchronous disk I/O from the GL hot loop, preserved/restored GL state, reset handles across context switches, and checked `texImage2D` errors.
  - `GroupQualityHelper`, `FrameHistoryBuffer`, `MotionBlurRenderer`, and `WipeFxCommon` — exception-safe mipmap stack cleanup, a `160 MB` VRAM budget and bounded `glGetError()` drain loops, proper shader/FBO cleanup on failure, guarded vertex attributes, and context-aware uniform location caching.
  - `MediaOrientationFixer` — moved `MediaMetadataRetriever` probing off the GL thread onto a background daemon executor with retry backoff for unreadable files.
- **Export, video processing, and AI tool reliability:**
  - `VideoCompressorTool` and `VideoMotionBlurTool` — retained pending PCM buffers across iterations, proper buffer flag and EOS mapping, monotonic PTS clamping, encoder drain timeouts, software decoder fallback, and full EGL/GL cleanup (`OutputSurface`, `InputSurface`).
  - `ExportQualityHelper`, `ExportGuard`, and `ExportHud` — removed silent dimension rounding, added encoder reset before retry, minimum suitable `KEY_LEVEL` selection and max bitrate clamping, thread-safe `AtomicInteger` counters, and generation-guarded HUD auto-hide.
  - `BgRemover`, `OnnxBeatBackend`, and `BeatDetector` — protected AM's live cached bitmaps from accidental recycling in `finally`, synchronized ONNX session access (`SESSION_LOCK`) with safe reload after model updates, proper redirect/size handling, and null input buffer guards.
- **Importers, background downloads, and UI hardening:**
  - `FontImporter`, `ProjectImporter`, `AmHubImporter`, and `PluginStorage` — added entry-count and cumulative extracted-byte ZIP limits against zip-bombs/OOM, plus `try/finally` connection cleanup on redirects.
  - `AutoBeatTool`, `PluginManagerActivity`, `UpdateChecker`, `FontImporter`, `ProjectImporter`, and `AmHubImporter` — switched background callbacks to `WeakReference` for `Activity`/`Dialog`/`View` with `isFinishing()/isDestroyed()` lifecycle guards.
  - `PluginBridge`, `Transform3DHelper`, and `ProjectToolsHelper` — isolated errors per `handleActivityResult` dispatcher, fixed negative/invalid duration handling and harmonic mean fallback for audio speed ramps, synchronized `WeakHashMap`s, and guarded `getTag(markerKey)`.
  - Fixed FPS rounding when reading project metadata and guarded zero-duration audio speed calculations.

## v0.2.7.7

### Новое
- **API для чтения и редактирования текста внутри групп (`AM.editor`):** расширен движок расширений — добавлены методы `getGroupTexts(elementId)` (рекурсивный обход текстовых слоёв во вложенных сценах с возвратом `{ id, name, text, path }`), `setTextInGroup(groupId, textElementId, newText)` и пакетный `setTextsInGroup(groupId, updates)` для обновления нескольких текстовых слоёв внутри групп и подгрупп **за 1 шаг Undo/Redo** с сохранением шрифта, размера, выравнивания и ширины переноса.
- **Умный фильтр контекстного меню слоёв:** в `AM.editor.registerLayerMenuItem(...)` и `LayerMenuRegistry` добавлен опциональный флаг `requireNestedText`, позволяющий показывать пользовательский пункт меню `⋮` только для групп, внутри которых есть текстовые слои (включая вложенные группы).

---

### New
- **Group text read/edit API (`AM.editor`):** extended the runtime scripting API with `getGroupTexts(elementId)` (recursive traversal of text layers inside nested scenes, returning `{ id, name, text, path }`), `setTextInGroup(groupId, textElementId, newText)`, and batched `setTextsInGroup(groupId, updates)` to update multiple text layers across groups and sub-groups in a **single Undo/Redo step** while preserving font, size, alignment, and wrap width.
- **Smart layer menu filter:** added an optional `requireNestedText` flag to `AM.editor.registerLayerMenuItem(...)` and `LayerMenuRegistry` so custom `⋮` overflow items can be shown only on groups containing text layers (including nested sub-groups).

## v0.2.7.6

### Новое
- **Оффлайн ИИ-детекция битов и сильных долей (Авто-биты):** добавлен опциональный нейросетевой режим на базе `Beat This! (small0)` (`~10.1 МБ`, модель скачивается по требованию с проверкой SHA-256 и кэшируется локально без увеличения размера APK). В диалоге **Авто-биты** появился компактный переключатель **`AI / DSP`** с окном загрузки и мгновенным пересчётом меток по кэшированным вероятностям при изменении чувствительности или режима (`Beats 1` / `Beats 2`). В режиме `Beats 1` при чувствительности ниже `30%` оставляются только сильные доли такта (`downbeats`), при любой ошибке автоматически используется встроенный DSP-анализатор. Локализация добавлена для RU / EN / AR / ID.

### Исправления
- **Обрыв аудио при замедлении с изменением тона (например, `0.85×`):** расчёт длительности аудиопотока теперь учитывает реальную скорость слоя (как постоянную, так и кривые ускорения/замедления), поэтому трек больше не обрывается раньше конца слоя.
- **Синхронизация меток Авто-битов на ускоренных/замедленных слоях:** маппинг найденных ударов на таймлайн теперь учитывает скорость слоя (`TimeMapping`), включая постоянное замедление/ускорение, кривые скорости и циклы — метки больше не «убегают» к концу клипа (работает и для `AI`, и для `DSP`).
- **Точность старта на HE-AACv2 / обрезанных клипах:** добавлен прогрев аудиодекодера перед началом выделенного фрагмента и привязка таймкодов к реальному времени первого декодированного сэмпла, что устраняет раннее смещение меток (особенно на видео из TikTok).

---

### New
- **Offline AI beat & downbeat detection (Auto Beats):** added an optional neural beat tracker powered by **Beat This! (small0)** (`~10.1 MB`, downloaded on demand with SHA-256 verification and cached locally — zero APK bloat). The **Auto Beats** dialog now includes a compact **`AI / DSP`** toggle chip with a download prompt and instant marker updates when dragging sensitivity or switching **Beats 1** / **Beats 2**. In **Beats 1**, sensitivity below `30%` isolates bar downbeats only, and any error safely falls back to the built-in DSP backend. Localized for RU / EN / AR / ID.

### Fixes
- **Early audio cutoff on slowed pitch-linked layers (e.g. `0.85×`):** audio block duration now uses the layer's actual speed factor (both constant speed and speed ramps), preventing audio from cutting off before the end of the layer.
- **Auto Beats alignment on sped-up/slowed layers:** mapping detected beats onto the timeline now honors `TimeMapping` (constant speed, speed curves, and loops), fixing progressive beat drift across both **AI** and **DSP** modes.
- **HE-AACv2 / trimmed clip start offset:** added decoder warmup before the clip start and anchored timestamps to the real presentation time of the first decoded sample, eliminating early marker shifts (especially on TikTok videos).

## v0.2.7.5

### Исправления
- **Точное разрешение при экспорте (`1080×1350` без округления до `1088×1344`):** жёсткое округление размеров видео до кратности `16` заменено на умное выравнивание под реальные требования выбранного аппаратного/программного кодека (базово — кратность `2`), с автоматическим безопасным откатом на `16 px`, если старый или строгий кодек отклонит настройку.
- **Плавность и чёткость превью-плеера:**
  - отключены по умолчанию агрессивный авто-масштаб превью (возвращены стоковые пороги `45 мс` / до `1/3`), `Low Latency`-декодирование видеослоёв (могло вызывать повторы и скачки кадров на клипах с B-frames) и `Fast Scrubbing` (при ручном включении лимит поднят с `1/4` до `1/2`) — все переключатели по-прежнему доступны в настройках AM Extended;
  - отключено по умолчанию кэширование превью (убирает синхронные остановки рендера на стыках клипов), а при его включении учитывается время изменения сцены, чтобы кэш не отдавал устаревшие кадры.

---

### Fixes
- **Exact export resolution (`1080×1350` instead of `1088×1344`):** replaced hardcoded `16 px` export rounding with smart alignment based on the selected encoder's actual requirements (defaulting to even dimensions), with an automatic safe fallback to `16 px` if a strict codec rejects configuration.
- **Preview player stability and sharpness:**
  - disabled aggressive auto preview scale (restoring stock `45 ms` / up to `1/3`), low-latency video layer decoding (which could cause repeated or out-of-order frames on B-frame clips), and fast scrubbing by default (when enabled manually, the scale floor is raised from `1/4` to `1/2`) — all toggles remain available in AM Extended settings;
  - disabled AE-style preview caching by default (removing synchronous frame readbacks on clip transitions), and included scene modification time in the cache signature when enabled so stale frames are never served.

## v0.2.7.4

### Исправления
- **Экран «Экспортировать и поделиться» (тёмная тема):** полностью адаптирован под нейтральную тёмно-серую палитру (`#121212` / `#1E1E1E` / `#272727` / `#303030` / `#3D3D3D`) без изменения светлой темы:
  - шапка и блок информации о памяти (`Доступное пространство`, `Размер файла (прибл.)`) — фон `#121212`, заголовок, `X` / `←` и значения `#FFFFFF`, подписи `#D4D4D8`;
  - карточки форматов (`Видео`, `Загрузить в облако`, `Пакет проекта`, `Текущий кадр как PNG`, `Последовательность изображений`) — фон `#1E1E1E` (`#272727` для выбранной) с обводкой `#3D3D3D`, иконки и заголовки `#FFFFFF`, описания, шевроны и иконки `i` `#A1A1A6`, выпадающий список разрешения `#272727` с белым текстом и стрелкой;
  - вложенные настройки форматов (`Экспортное разрешение`, `Кодек`, `Формат`, `Частота кадров`, `Качество`) — тёмные треки `#1E1E1E`, активные кнопки `#303030` с `#00FFA8`, неактивные `#D4D4D8`, ползунок качества `#00FFA8` на `#303030`;
  - нижняя панель («Также экспортировать как шаблон») — фон `#1E1E1E` с разделителем `#303030`, кнопка «Экспорт» `#272727` с обводкой `#3D3D3D` и текстом `#00FFA8`.

---

### Fixes
- **Export and Share screen (dark theme):** fully adapted to the neutral dark-gray palette (`#121212` / `#1E1E1E` / `#272727` / `#303030` / `#3D3D3D`) without touching the light theme:
  - header and storage summary (**Available space**, **File size (estimate)**) — `#121212` background, `#FFFFFF` title, `X` / `←` and values, `#D4D4D8` labels;
  - format cards (**Video**, **Upload to Cloud**, **Project Package**, **Current Frame as PNG**, **Image Sequence**) — `#1E1E1E` background (`#272727` when selected) with `#3D3D3D` border, `#FFFFFF` icons and titles, `#A1A1A6` subtitles, chevrons and `i` icons, `#272727` resolution dropdown with `#FFFFFF` text and arrow;
  - expanded format options (**Export Resolution**, **Codec**, **Format**, **Frame Rate**, **Quality**) — `#1E1E1E` tracks, `#303030` active pills with `#00FFA8`, `#D4D4D8` inactive labels, `#00FFA8` quality slider on `#303030`;
  - bottom bar (**Also export as a Template**) — `#1E1E1E` background with `#303030` divider, **Export** button in `#272727` with `#3D3D3D` border and `#00FFA8` label.

## v0.2.7.3

### Улучшения
- **Улучшенный детектор битов (Авто-биты):** алгоритм полностью переработан без увеличения размера APK — добавлены фильтрация частот перед анализом, повышенное частотное разрешение (`22.05 кГц`, `FFT 1024`), компенсация центра окна анализа, разделение на 3 частотные полосы (бас/кик, середина/снейр, высокие/хэты) с медианным адаптивным порогом, а также оценка темпа (BPM `60–180`) и динамическое программирование по музыкальной сетке. Маркеры точнее попадают в реальные удары на синкопах, 808-х и тихих частях трека в обоих режимах (`Beats 1` / `Beats 2`).

### Исправления
- **Панель громкости в редакторе:** добавлена вертикальная прокрутка с комфортным нижним отступом, поэтому **`Volume`**, **`Fade In`**, **`Fade Out`** и выбор кривой затухания гарантированно доступны целиком на любых экранах и масштабах шрифта; горизонтальное перетаскивание ползунков защищено от случайного перехвата прокруткой.

---

### Improvements
- **Improved beat detection (Auto Beats):** reworked the DSP algorithm with zero APK size increase — added anti-aliasing low-pass filtering, higher frequency resolution (`22.05 kHz`, `FFT 1024`), window-center timing alignment, 3-band onset detection (sub/kick, mid/snare, high/hat) with an adaptive local median threshold, plus BPM estimation (`60–180 BPM`) and dynamic programming beat tracking. Markers now lock accurately to drum transients across syncopation, 808s, and quiet passages in both modes (**Beats 1** / **Beats 2**).

### Fixes
- **Editor Volume panel:** added vertical scrolling with bottom padding so **Volume**, **Fade In**, **Fade Out**, and curve selector chips are always fully reachable on any screen size or font scale, while preventing scroll interception during horizontal slider dragging.

## v0.2.7.2

### Исправления
- **Диалоги во вкладке «Инструменты» (тёмная тема):** все окна и прогресс-диалоги переведены на нейтральную тёмную палитру (`#1E1E1E`) с высокой контрастностью — заголовки `#FFFFFF`, основной текст и вторичные кнопки `#D4D4D8`, подписи `#A1A1A6`, разделители `#303030`, акценты и основные кнопки `#00FFA8`:
  - **Motion Blur** — заголовок, неактивные чипы (`#272727` / `#3D3D3D` / `#D4D4D8`), активные чипы, ползунок и переключатель (`#00FFA8`), кнопка «Выбрать видео» и диалоги прогресса/результата.
  - **Информационные окна «В разработке» и «ИИ-удаление фона»** — заголовок `#FFFFFF`, текст `#D4D4D8`, кнопка `OK` `#00FFA8`.
  - **«Массовый импорт шрифтов» и «Массовый импорт проектов»** — карточка `#1E1E1E`, пункты выбора `#272727` с обводкой `#3D3D3D`, разделитель `#303030`, кнопка «Отмена» `#D4D4D8` и окна прогресса.
  - **Соседние диалоги инструментов** — «Видео → GIF», «Сжатие видео», подтверждение удаления пользовательских SVG-фигур и диалоги загрузки модели ИИ-удаления фона.

---

### Fixes
- **Tools tab dialogs (dark theme):** adapted all modals and progress dialogs to the neutral dark palette (`#1E1E1E`) with crisp contrast — `#FFFFFF` titles, `#D4D4D8` body text and secondary buttons, `#A1A1A6` subtitles, `#303030` dividers, `#00FFA8` accents and primary buttons:
  - **Motion Blur** — title, inactive chips (`#272727` / `#3D3D3D` / `#D4D4D8`), active chips, slider and toggle (`#00FFA8`), **Select video** button, and progress/result dialogs.
  - **Info dialogs ("Coming soon" and "AI Background Removal")** — `#FFFFFF` title, `#D4D4D8` body text, `#00FFA8` **OK** button.
  - **Bulk Font Import and Bulk Project Import** — `#1E1E1E` card, `#272727` option cards with `#3D3D3D` borders, `#303030` divider, `#D4D4D8` **Cancel** button, and progress dialogs.
  - **Neighboring tool dialogs** — **Video → GIF**, **Video Compressor**, custom SVG shape delete confirmation, and AI background removal model download dialogs.

## v0.2.7.1

### Исправления
- **Настройки проекта в редакторе (тёмная тема):** исправлена контрастность — значения в выпадающих списках («Разрешение», «Частота кадров», «Фон», «Прекомпозиция», «Ретайминг»), стрелки, поля ввода и кнопки **`+`** теперь белые (`#FFFFFF`) и чётко читаются на `#272727`.
- **Диалог обновления (тёмная тема):** окно «Доступно обновление AM Extended» (а также диалог загрузки и окно ошибки) переведено на нейтральную тёмную палитру (`#1E1E1E`) — заголовок `#FFFFFF`, текст ченджлога и кнопки «Пропустить» / «Позже» `#D4D4D8`, маркеры и кнопка «Обновить» `#00FFA8`.

---

### Fixes
- **Project Settings in the editor (dark theme):** fixed contrast — dropdown values (**Resolution**, **Frame Rate**, **Background**, **Precompose**, **Retiming**), chevron arrows, text fields, and **`+`** buttons are now crisp white (`#FFFFFF`) on `#272727`.
- **Update dialog (dark theme):** styled the update prompt (as well as download progress and error dialogs) with the neutral dark palette (`#1E1E1E`) — `#FFFFFF` title, `#D4D4D8` changelog body and **Skip** / **Later** buttons, `#00FFA8` bullets and **Update** button.

## v0.2.7

### Новое
- **Переключаемая тёмная тема оформления:** в настройках AM Extended добавлена секция «Тема оформления» с тремя режимами — «Системная», «Дефолтная» (светлая) и «Тёмная».
- **Нейтральная тёмно-серая палитра:** тёмная тема оформлена в спокойных тонах (фон и шапка `#121212`, карточки и нижняя панель `#1E1E1E`, поля ввода, чипы и списки `#272727`) с сохранением фирменных акцентов (`#00FFA8` и др.) и без изменения оформления самого редактора.
- **Полная адаптация интерфейса:** переработаны основные вкладки (Главная, Инструменты, Проекты, Шаблоны), боковое меню настроек, экран создания проекта, Настройки AM Extended, Менеджер плагинов, режим множественного выбора проектов, контекстные меню и встроенные диалоги («Сортировка проектов», «Импорт проекта (AM-HUB)» и др.).

---

### What's New
- **Switchable dark theme:** added an **Appearance** section in AM Extended settings with three modes — **System**, **Default** (light), and **Dark**.
- **Neutral dark-gray palette:** calm, tint-free tones (backgrounds & header `#121212`, cards & bottom bar `#1E1E1E`, inputs, chips & dropdowns `#272727`) keeping original accents (`#00FFA8`, etc.) and leaving the dark editor workspace untouched.
- **Full interface adaptation:** styled the main tabs (**Home**, **Tools**, **Projects**, **Templates**), side settings drawer, **Create Project** sheet, **AM Extended Settings**, **Plugin Manager**, project multi-select mode, context menus, and built-in dialogs (**Sort projects**, **Import project (AM-HUB)**, and more).

## v0.2.6

### Новое
- **Встроенная панель аудио в редакторе (в тёмной теме Alight Motion):**
  - Во вкладку **Скорость** добавлен компактный переключатель **«Наследовать тон (Pitch)»**, синхронизированный с настройками AM Extended (при включении звук следует за скоростью с пропорциональным изменением тона, при выключении — заглушается при скорости `≠ 1×`).
  - Во вкладку **Громкость** добавлены ползунки **Fade In / Fade Out** (в мс) и выбор кривой затухания (**`Linear`**, **`Ease In-Out`**, **`Smooth`**) с сохранением базовой громкости слоя — применяется **одним шагом Undo / Redo**.
  - Размещение обеих панелей выполнено через выделенные нативные слоты разметки без наложения на кнопки обрезки и ползунок.
- **Переключатель скорости звука в настройках AM Extended** и расширение API для плагинов (`setElementGain`, `setElementSpeed`, `copyElementSpeed`).

### Исправления
- **Звук на изменённой скорости (включая `4×`):**
  - Включена передача реальной кривой скорости в аудиодвижок вместо жёсткого `1.0×` и исправлена инвертированная проверка `NaN` в расчёте коэффициента ресемплинга, из-за которой скорость сбрасывалась в `1.0×`.
  - Устранены вылеты на `4×` скорости: при нехватке кадров после ресемплинга остаток дополняется тишиной вместо сбоя, а отсутствие источника вне диапазона безопасно возвращает тишину нужной длины.
  - Убраны временные диагностические логи аудиодвижка из релизной сборки.
- **Мыльное качество превью на паузе:** при остановке воспроизведения, в конце клипа и после перемотки таймлайна адаптивный делитель разрешения теперь сбрасывается обратно в **`Full`** с принудительной перерисовкой кадра.
- **API клонирования слоёв (`EditorSceneApi`):** исправлено дублирование идентификаторов при создании копий элемента перед группировкой.

---

### What's New
- **Built-in audio controls in the editor (native dark Alight Motion theme):**
  - Added a compact **Inherit pitch** toggle inside the **Speed** panel, synced with AM Extended settings (when enabled, audio follows clip speed with proportional pitch shift; when disabled, audio is muted at speed `≠ 1×`).
  - Added **Fade In / Fade Out** sliders (ms) and curve presets (**`Linear`**, **`Ease In-Out`**, **`Smooth`**) inside the **Volume** panel while preserving the layer's base volume — applied in a **single Undo / Redo step**.
  - Both panels mount into dedicated native layout slots with zero overlap against trim controls or sliders.
- **Audio speed toggle in AM Extended settings** plus expanded plugin APIs (`setElementGain`, `setElementSpeed`, `copyElementSpeed`).

### Fixes
- **Audio at non-`1×` speeds (including `4×`):**
  - Passed the real speed curve into the audio engine instead of hardcoded `1.0×` and fixed an inverted `NaN` check in resample ratio clamping that was resetting every valid speed back to `1.0×`.
  - Fixed crashes at `4×` speed: short resampled tails are now padded with silence instead of throwing, and skipped out-of-range sources safely yield silence of the exact duration.
  - Removed temporary audio debug logging for the release build.
- **Blurry paused preview:** pausing playback, reaching the end of a clip, or finishing a timeline scrub now resets the adaptive resolution divisor back to **`Full`** and forces a clean redraw.
- **Layer cloning API (`EditorSceneApi`):** fixed duplicate element IDs generated when replacing a layer with multiple copies before grouping.

## v0.2.5.3

### Новое
- **Расширенный API редактора для `.amplugin`-плагинов:**
  - Динамическая регистрация собственных пунктов в контекстном меню `⋮` выбранного слоя (с автоматической очисткой при отключении или удалении плагина).
  - Клонирование слоёв с пересозданием состояния движка, автоматическая группировка по границам элементов и чтение списка слоёв/параметров сцены (`width`, `height`, `fps100`, `startTime`/`endTime`).
  - Добавление и обновление эффектов сразу на нескольких слоях с сохранением существующих параметров (значения по умолчанию задаются только при создании нового эффекта) и полной поддержкой ключевых кадров с кривыми `CubicBezierEasing` — всё применяется **одним шагом Undo / Redo**.
  - Поддержка доступа к активному экрану и тёмной темы диалогов редактора из плагинов.
- **Плагин `slice_tool.amplugin` (`v1.3.0`, прикреплён к релизу):**
  - Нарезка выбранного слоя на полосы через встроенный `Wipe`: режимы **`Вертикально`** и **`Горизонтально`**, ползунок `2–30` + ручной ввод **любого** целого числа полос `≥ 2`, инверсия порядка (`→/←`, `↓/↑`) и обёртка в группу в один шаг **Undo / Redo**.
  - Режим **«Лесенка Flip (0° → 90° → 180°)»** (`Flip Stagger`) — как переключатель прямо при нарезке и как отдельный пункт в меню `⋮` для уже нарезанных слоёв `Slice 1 .. Slice N` (кривые `(0.65, 0.00, 1.00, 1.00)` и `(0.00, 0.00, 0.35, 1.00)`, ось по умолчанию `90°`).
  - Настройка распределения средних кейфреймов: **`Авто`** или **`Шаг`** в **кадрах** или **мс** (ползунок + ручной ввод, автоконвертация при смене единиц, подсказка `кадры ↔ мс` с учётом FPS сцены) и переключатель порядка `1 → N` / `N → 1`.

### Исправления
- **Читаемые сообщения об ошибках в плагинах:** в APK включены языковые ресурсы JS-движка Rhino, а ошибки плагинов и колбэков теперь форматируются и логируются в понятном виде вместо сбоя `MissingResourceException`.
- **Цвета в `slice_tool.amplugin`:** все 32-битные ARGB-цвета приведены к знаковому `int` (`| 0`) для корректной работы в Rhino.

---

### What's New
- **Expanded editor API for `.amplugin` plugins:**
  - Dynamic registration of custom items in the selected layer's `⋮` context menu, with automatic cleanup when a plugin is disabled or removed.
  - Layer cloning with engine-state recreation, automatic grouping using element bounds, and scene/layer inspection (`width`, `height`, `fps100`, `startTime`/`endTime`).
  - Batch adding and updating effects across multiple layers while preserving existing parameters (default values apply only when creating a new effect), plus full support for keyframed parameters with `CubicBezierEasing` curves — all committed as a **single Undo / Redo step**.
  - Active screen access and native dark editor dialog styling exposed to plugins.
- **`slice_tool.amplugin` (`v1.3.0`, attached to this release):**
  - Splits the selected layer into strips using built-in `Wipe`: **`Vertical`** and **`Horizontal`** modes, `2–30` slider synced with manual input for **any** integer count `≥ 2`, reversed order (`→/←`, `↓/↑`), and optional group wrapping in a single **Undo / Redo** step.
  - **Flip Stagger (`0° → 90° → 180°`)** preset available both as a toggle during slicing and as a standalone `⋮` menu item for existing `Slice 1 .. Slice N` layers (curves `(0.65, 0.00, 1.00, 1.00)` and `(0.00, 0.00, 0.35, 1.00)`, default axis `90°`).
  - Configurable middle-keyframe spacing: **`Auto`** or fixed **`Step`** in **frames** or **ms** (slider + manual input, automatic unit conversion, live `frames ↔ ms` hint using scene FPS) and `1 → N` / `N → 1` order toggle.

### Fixes
- **Readable plugin error messages:** bundled the Rhino JS engine message resource files into the APK and improved error/callback formatting and logging instead of failing with `MissingResourceException`.
- **Colors in `slice_tool.amplugin`:** coerced all 32-bit ARGB hex colors to signed `int` (`| 0`) for Rhino compatibility.

## v0.2.5.2

### Новое
- **Авторасстановка битов (Auto-Beat):** в контекстное меню `⋮` выбранного аудио- или видеослоя со звуком добавлен пункт **«Авто-биты»**.
  - Анализ аудио выполняется на устройстве через `MediaExtractor` / `MediaCodec` (моно PCM `16 kHz`, без дополнительных библиотек) с использованием энергии низких частот (`40–150 Гц`), `Spectral Flux` и адаптивного порога.
  - Два режима с разными цветами закладок на таймлайне: **`Beats 1 · Сильные`** (фокус на кик/бас, цвет 1) и **`Beats 2 · Частые`** (кик + атаки/транзиенты, цвет 2).
  - Кэширование кривой анализа: ползунок чувствительности и переключение режимов мгновенно обновляют счётчик найденных меток без повторного декодирования.
  - Учитываются обрезка (`in`/`out`), смещение на таймлайне и зацикливание слоя с привязкой к кадрам.
  - Опция «Очистить старые закладки», применение всей расстановки одним шагом **Undo / Redo**, безопасная обработка слоёв без аудиодорожки и ошибок декодирования.
  - Диалог оформлен в нативной тёмной теме редактора (`AmNativeDialog` dark).
- **Тёмная тема для браузера DaFont:** диалог поиска, предпросмотра и установки шрифтов переведён на нативную тёмную палитру редактора с инверсией превью-изображений для удобной читаемости.

### Исправления
- **Контекстное меню проектов:** исправлен вылет при открытии меню по кнопке `...` и добавлено ограничение смещения по вертикали, чтобы меню не уходило под строку поиска.
- **Меню разрешения превью (`Full` / `1/2` / `1/4` / `1/6` / `1/8` / `1/10` / `1/12`):** переведено на нативную тёмную тему редактора с компактной шириной по самому длинному пункту и плавной анимацией открытия/закрытия.

---

### What's New
- **Auto-Beat (Beat Sync):** added an **Auto Beats** option to the `⋮` context menu of any selected audio layer or video layer with audio.
  - Runs on-device audio analysis via `MediaExtractor` / `MediaCodec` (mono `16 kHz` PCM, no extra native libraries) combining low-band energy (`40–150 Hz`), `Spectral Flux`, and an adaptive threshold.
  - Two modes with distinct timeline bookmark colors: **`Beats 1 · Strong`** (kick/bass focus, bookmark color 1) and **`Beats 2 · Dense`** (kick + attacks/transients, bookmark color 2).
  - Cached onset curve: adjusting the sensitivity slider or switching modes updates the beat count instantaneously without re-decoding audio.
  - Respects clip trim (`in`/`out`), timeline offset, and looping with frame snapping.
  - Includes a toggle to clear existing bookmarks, applies all bookmarks as a single **Undo / Redo** step, and gracefully handles layers without audio tracks or decode errors.
  - Styled in the native dark editor theme (`AmNativeDialog` dark).
- **Dark theme for DaFont browser:** restyled the font search, preview, and install dialog to match the native dark editor palette with inverted preview images for readability.

### Fixes
- **Projects context menu:** fixed a crash when opening the `...` menu and clamped its vertical offset so it no longer clips under the inline search bar.
- **Preview resolution menu (`Full` / `1/2` / `1/4` / `1/6` / `1/8` / `1/10` / `1/12`):** updated to the native dark editor theme with compact width fitted to the longest item and native open/close animations.

## v0.2.5.1

### Новое
- **Повышенная чёткость групп (Precomp / Group):** в настройках AM Extended появился переключатель качества групп при экспорте — **`1×`**, **`1.5×`** (по умолчанию) и **`2×`**.
- **Рендер групп в реальном пиксельном разрешении:** снято внутреннее ограничение по логическому размеру проекта/группы во всех режимах (`PLAY` / `PAUSE` / `EXPORT`), благодаря чему группы сохраняют детализацию при экспорте в 2K/4K, масштабе выше `100%` и поворотах.

### Исправления
- **Устранены зависания на тяжёлом и долгом экспорте (`Max` + `2×`):** отключён каскадный supersampling для вложенных групп (для них всегда используется `1×`), добавлен безопасный потолок размера буфера (`2560 px` по стороне / `4.8 Мпикс`) и выравнивание размеров до кратности `16 px` для стабильного переиспользования видеопамяти.
- **Исправлены чёрные кадры на группах при экспорте:** устранён конфликт генерации mipmaps между родительской и вложенной группами (изоляция по стеку), трилинейная фильтрация ограничена текстурами со сторонами-степенями двойки (для остальных используется `GL_LINEAR`), порог срабатывания установлен на `0.75` с отключением на мелких буферах `< 256 px`. Также добавлена проверка полноты буфера с безопасным откатом на `1×`.
- **Исправлено залипание статичных групп в низком разрешении:** кэш групп в редакторе больше не возвращает старую мыльную текстуру при увеличении масштаба, а при экспорте всегда выполняется чистый рендер нужного размера.

---

### What's New
- **Higher-sharpness groups (Precomp / Group):** added a group export quality selector in AM Extended settings — **`1×`**, **`1.5×`** (default), and **`2×`**.
- **True pixel-density group rendering:** removed the stock logical-size cap across `PLAY`, `PAUSE`, and `EXPORT` so groups stay crisp at 2K/4K export, scale above `100%`, and rotated layers.

### Fixes
- **Fixed hangs during heavy/long exports (`Max` + `2×`):** disabled cascading supersampling on nested groups (always `1×`), enforced a safe buffer ceiling (`2560 px` max side / `4.8M px`), and quantized buffer dimensions to `16 px` multiples for reliable GPU memory pool reuse.
- **Fixed black frames on groups during export:** fixed nested-group mipmap tracking (now stack-isolated instead of overwritten), restricted trilinear mipmaps strictly to power-of-two textures (using `GL_LINEAR` for NPOT) with a `0.75` threshold and `< 256 px` cutoff, and added framebuffer completeness checks with automatic fallback to safe `1×` sizing.
- **Fixed stale low-resolution cached groups:** static groups in the editor no longer get stuck at an earlier smaller resolution when zoomed in, and export always renders fresh buffers at the target resolution.

## v0.2.5

### Новое
- **Встроенный эффект «Срез времени (история)» (`Time Slice`):** многокадровый эффект с кольцевым буфером истории до **48 кадров** на одном слое (работает как при предпросмотре, так и при экспорте). Поддерживает 4 формы (`Горизонт`, `Вертикаль`, `Радиальный`, `Угол`), настройку количества слайсов (`2–32`), задержки в кадрах, паттерна (`Linear`, `Reverse`, `Center Out`, `Random`), направления (`Past` / `Future`), угла, центра (`-100%..200%`), растушёвки и смешивания (`Mix`) с поддержкой ключевых кадров.
- **4 обновлённых альфа-перехода (wipe) с единым качеством рендера:**
  - **`S_WipeWeave`** — переплетённые веретенообразные нити (остроконечные штрихи) со скоростью движения, градиентом волны, направлением перехода, обводкой и свечением.
  - **`Grid Wipe`** — сеточный переход в режимах `Doors`, `Radial` и `Rectangular` со встроенной тенью внутри проёмов.
  - **`S_WipePixelate`** — пиксельный переход с углом, частотой пикселей, `Chunky`-краем и `seed`.
  - **`S_WipePlasma`** — фрактальный плазменный переход со слоями, фазовой анимацией, обводкой и свечением.
- **Встроенный эффект `S_TextureFlux`:** процедурная жидкая/ячеистая текстура в стиле Sapphire с пузырьковым искажением (`bubble warp`), плавным морфингом во времени, градиентом до 5 цветов, регулировкой `Hue`/`Saturation` и 6 режимами наложения (`Combine`).
- **Нативная библиотека графиков (Easing Library) в тёмном стиле Alight Motion:**
  - В редакторе кривых появилась кнопка **`+`** на левой боковой панели для сохранения текущего графика и открытия библиотеки, а в разделе **Перемещение и изменение** долгое нажатие на кнопку графиков открывает библиотеку напрямую.
  - Включает **10 встроенных пресетов** (`Ease`, `Ease In`, `Ease Out`, `Ease In Out`, `Quint`, `Expo`, `Circ`, `Back In`, `Back Out`, `Sharp Snap`), пользовательские пресеты с мини-превью кривой, переключатель показа встроенных пресетов (сохраняется между запусками), компактную ширину меню и нативную анимацию открытия/закрытия.
- **Улучшенное качество видео-экспорта (в настройках AM Extended):** добавлен выбор режима качества — **Standard** (стандартный), **Ultra** (по умолчанию: **60 Мбит/с** для H.264 / **40 Мбит/с** для HEVC на `1080p60`) и **Max** (**80 / 55 Мбит/с**). Включены профили **High** (H.264) / **Main** (HEVC), переменный битрейт (`VBR`), ключевой кадр каждую секунду и цветовые теги **BT.709** (Android 7.0+) с автоматической проверкой возможностей энкодера и безопасным откатом на стандартный формат. В окне экспорта теперь отображается реальный итоговый битрейт.

### Улучшения
- **Анимированные обложки для всех новых эффектов:** добавлены превью и фоновые иконки для `Time Slice`, `S_WipeWeave`, `Grid Wipe`, `S_WipePixelate`, `S_WipePlasma` и `S_TextureFlux`.
- **Очистка каталога эффектов от дублей:** старые версии вайп-переходов скрыты из списка (при этом сохранена обратная совместимость с уже созданными проектами), а из названий новых версий убрана приставка `Pro`.

### Исправления
- Исправлены сбои OpenGL при одновременной работе с буфером истории кадров в разных контекстах, исключено загрязнение кэша при отрисовке миниатюр проектов.
- Исправлено чтение целочисленных параметров в `Time Slice`, чтобы все ползунки корректно применялись при изменении.

---

### What's New
- **Built-in `Time Slice (History)` effect:** multi-frame time-slice effect with a ring buffer of up to **48 frames** on a single layer (works in both preview and offline export). Supports 4 shapes (`Horizontal`, `Vertical`, `Radial`, `Angle`), slice count (`2–32`), per-slice frame delay, patterns (`Linear`, `Reverse`, `Center Out`, `Random`), direction (`Past` / `Future`), angle, center (`-100%..200%`), feathering, and premultiplied `Mix` with keyframe support.
- **4 upgraded alpha wipe transitions:**
  - **`S_WipeWeave`** — interwoven needle/spindle strands with animated speed, directional wave gradient, transition direction, border, and glow.
  - **`Grid Wipe`** — grid transition with `Doors`, `Radial`, and `Rectangular` modes plus built-in inner `Drop Shadow`.
  - **`S_WipePixelate`** — pixelated wipe with angle, pixel frequency, chunky edge, and seed.
  - **`S_WipePlasma`** — fractal plasma wipe with strata layers, phase animation, border, and glow.
- **Built-in `S_TextureFlux` effect:** Sapphire-style procedural fluid/cellular texture with gradient bubble warping, time-based morphing, up to 5-stop color ramp, `Hue`/`Saturation` controls, and 6 `Combine` modes.
- **Native dark Easing Library (Flow-style):**
  - Added a **`+`** button to the Curve Editor side panel to save the current curve or open the library, and a long-press shortcut on the easing button inside **Move & Transform**.
  - Ships with **10 built-in presets** (`Ease`, `Ease In`, `Ease Out`, `Ease In Out`, `Quint`, `Expo`, `Circ`, `Back In`, `Back Out`, `Sharp Snap`), custom presets with live curve previews, a persistent toggle to show/hide built-in presets, compact popup width, and native Alight Motion open/close animations.
- **Higher-quality video export presets (in AM Extended settings):** added **Standard** (stock), **Ultra** (default: **60 Mbps** H.264 / **40 Mbps** HEVC at `1080p60`), and **Max** (**80 / 55 Mbps**). Enables **High** (H.264) / **Main** (HEVC) profiles, `VBR` rate control, `1s` keyframe interval, and **BT.709** color tags (Android 7.0+) with automatic hardware encoder capability checks and safe fallback to the stock format. The export screen now displays the actual boosted bitrate.

### Improvements
- **Animated thumbnails for all new effects:** generated animated WebP previews and background thumbnails for `Time Slice`, `S_WipeWeave`, `Grid Wipe`, `S_WipePixelate`, `S_WipePlasma`, and `S_TextureFlux`.
- **Cleaner effects catalog:** hid duplicate legacy wipe transitions from the browser (while keeping backward compatibility for existing projects) and removed the `Pro` suffix from the new versions.

### Fixes
- Fixed OpenGL context conflicts with the frame history buffer and prevented project/layer thumbnail renders from polluting the frame cache.
- Fixed integer parameter reading in `Time Slice` so all sliders respond accurately.

## v0.2.4.4

### Исправления
- **Ориентация видео в проектах AfterMotionZ (`|nmup:90` / `180` / `270`):** исправлено отображение вертикальных и повёрнутых видео в проектах, перенесённых массовым импортом из `.zip` / `.xml` (включая уже импортированные проекты без повторной загрузки). Видео теперь отображаются прямо и без растяжения, с полным сохранением эффектов, масок, кейфреймов и наклона слоя; фото-слои, заменившие старое видео, и обычные проекты Alight Motion не затрагиваются.
- **Сохранение ориентации при экспорте XML:** при экспорте проекта приложение теперь безопасно дочитывает ориентацию и размеры медиафайлов с диска, если их нет в кэше (с резервным пропуском, если файл недоступен), чтобы `<media orientation="...">` не терялся.
- **Исправление релинкинга и замены медиа:** предотвращён повторный поворот на бок (`90°`/`270°`), когда метаданные исходного файла потеряны при переносе проекта; исправлена обработка разворота на `±180°` (больше не меняются местами ширина и высота фигуры).
- **Обновление кэша метаданных медиа:** исправлено слияние записей — более свежие данные о файле больше не отбрасываются, а существующие непустые поля не перезаписываются пустыми.

---

### Fixes
- **Video orientation in AfterMotionZ projects (`|nmup:90` / `180` / `270`):** fixed rotated/sideways videos in projects imported via batch `.zip` / `.xml` (including already-imported projects without re-importing). Videos now render upright with accurate framing while preserving effects, masks, keyframes, and layer tilt; replaced PNG layers and standard Alight Motion projects are unaffected.
- **Preserve orientation metadata on XML export:** exporting a project now safely probes source files for missing orientation and dimensions when the cache is cold (gracefully skipping missing or inaccessible files) so `<media orientation="...">` is preserved.
- **Safer media relinking & replacement:** prevented double `90°`/`270°` rotation when original media metadata is missing after transferring a project, and fixed `±180°` handling so shape width and height are no longer swapped.
- **Media metadata cache merging:** fixed inverted freshness comparison so newer metadata is retained without overwriting existing non-null fields with empty values.

## v0.2.4.3

### Новое
- **Встроенный каталог DaFont в разделе шрифтов:** в боковом меню выбора шрифтов (рядом с **Импорт шрифтов** и **Массовый импорт шрифтов**) появился пункт **DaFont**.
  - Нативное светлое окно с поиском (по кнопке и с задержкой при вводе), очисткой строки и быстрыми категориями: **Топ**, **Новые**, **Рукописные**, **Декор**, **Базовые**, **Готика**, **Техно**.
  - Карточки шрифтов с названием, автором, категорией, лицензией, размером файла и фоновой загрузкой превью (с кэшированием в памяти).
  - Установка `.ttf` / `.otf` из `.zip` в **1 клик** прямо в пользовательские шрифты приложения с мгновенным обновлением списка, пагинацией (**Загрузить ещё**) и кнопкой **Повторить** при ошибке сети.

### Исправления
- **Надёжное скачивание архивов и редиректов:** устранена ошибка установки заголовков при скачивании шрифтов с DaFont, а также улучшен разбор названий, категорий и символов кодировки `windows-1252`.

> **Дельта-обновление (`AMDIFF01`):** патч `patch_0.2.4.2_to_0.2.4.3.amdiff` весит **1.63 МБ** вместо **104.78 МБ** (экономия **98.4%**).

---

### What's New
- **Built-in DaFont catalog in the font browser:** a new **DaFont** item has been added to the font browser sidebar alongside **Import Fonts** and **Batch Import Fonts**.
  - Native light browser dialog with debounced search, clear button, and quick category chips: **Top**, **New**, **Script**, **Fancy**, **Basic**, **Gothic**, **Techno**.
  - Font cards display title, author, category, license badge, archive size, and asynchronously loaded previews (cached in memory).
  - One-tap installation of `.ttf` / `.otf` fonts from `.zip` archives straight into your user fonts with instant list refresh, **Load more** pagination, and **Retry** handling on network errors.

### Fixes
- **Reliable font downloads & parsing:** fixed request header handling during font archive downloads and redirects, and polished title/category parsing and `windows-1252` character decoding.

> **Delta update (`AMDIFF01`):** `patch_0.2.4.2_to_0.2.4.3.amdiff` is **1.63 MB** vs **104.78 MB** full APK (**98.4%** smaller).

## v0.2.4.2

### Новое
- **Расширенная сортировка проектов:** на вкладке **Проекты** добавлены **7 режимов сортировки** с единым светлым диалогом выбора и отображением текущего режима прямо на чипе:
  - **Дата изменения** — сохраняет привычные заголовки дат (включая обратный порядок ↑);
  - **Имя** — естественная числовая сортировка (`Project 2` идёт перед `Project 10`);
  - **Длительность**;
  - **Размер** (файл проекта + связанные медиафайлы);
  - **Разрешение** (площадь кадра, при равенстве — по ширине);
  - **FPS**;
  - **Слои** (подсчёт слоёв в фоне с кэшированием по времени изменения проекта — без тормозов при прокрутке).
- **Переключатель направления `↑ / ↓`:** выбранный режим и направление сортировки сохраняются между перезапусками приложения. Закреплённые проекты всегда остаются сверху, а заголовки дат отображаются только в режиме **Дата изменения**.

> **Дельта-обновление (`AMDIFF01`):** патч `patch_0.2.4.1_to_0.2.4.2.amdiff` весит **6.50 МБ** вместо **104.77 МБ** (экономия **93.8%**).

---

### What's New
- **Extended project sorting:** the **Projects** tab now supports **7 sorting modes** via a unified native light picker dialog, with the active mode and direction shown right on the sort chip:
  - **Modified** — keeps familiar date section headers (recomputed dynamically in ascending order `↑`);
  - **Name** — natural numeric sorting (`Project 2` comes before `Project 10`);
  - **Duration**;
  - **Size** (project file + linked media dependencies);
  - **Resolution** (pixel area, tie-broken by width);
  - **FPS**;
  - **Layers** (counted in the background and cached per project modification time for smooth scrolling).
- **Direction toggle (`↑ / ↓`):** your chosen sort mode and direction persist across app restarts. Pinned projects always stay on top, and date headers are shown only in **Modified** mode.

> **Delta update (`AMDIFF01`):** `patch_0.2.4.1_to_0.2.4.2.amdiff` is **6.50 MB** vs **104.77 MB** full APK (**93.8%** smaller).

## v0.2.4.1

### Новое
- **«Поделиться → AM Extended» для `.xml`:** приложение теперь отображается в системном меню Share при отправке `.xml`-файлов (поддерживаются `text/xml`, `application/xml`, `application/zip` и `.xml` с типом `application/octet-stream`), а импортер корректно подхватывает файл из `Intent` / `EXTRA_STREAM` / `ClipData` и определяет MIME по имени и содержимому.
- **Меню выбора действия при экспорте одиночного XML (`Export XML`):** перед системной отправкой открывается нативное окно с четырьмя действиями: **Сохранить** (`Download/AM_Extended/XML` с автонумерацией `(1)`, `(2)` при совпадении имени), **Сохранить как...** (выбор любой папки), **Поделиться** (стандартный системный выбор приложения) и **Отмена**. Пакетный ZIP-экспорт не затронут.

### Документация
- **Обновлён `plugin_skill/` под `v0.2.4`:** добавлены описания `AM.ui.pickFile`, `AM.particles`, `DeltaPatcher`, ограничений GL/XML и шаблон `examples/mercury_demo/`.

> **Дельта-обновление (`AMDIFF01`):** патч `patch_0.2.4_to_0.2.4.1.amdiff` весит **4.30 МБ** вместо **104.76 МБ** (экономия **95.9%**).

---

### What's New
- **Share → AM Extended for `.xml` files:** the app now appears in Android's Share menu for `.xml` files (`text/xml`, `application/xml`, `application/zip`, and `.xml` files shared as `application/octet-stream`), safely resolving `Intent` data / `EXTRA_STREAM` / `ClipData` and normalizing MIME types by filename and file header.
- **Native `Export XML` action sheet for single projects:** exporting a single project to XML now opens a native menu with **Save** (`Download/AM_Extended/XML` with `(1)`, `(2)` deduplication), **Save As** (pick any folder), **Share** (standard system chooser), and **Cancel**. Batch ZIP export is unchanged.

### Docs
- **Updated `plugin_skill/` for `v0.2.4`:** documented `AM.ui.pickFile`, `AM.particles`, `DeltaPatcher`, GL/XML limits, and bundled the `examples/mercury_demo/` template.

> **Delta update (`AMDIFF01`):** `patch_0.2.4_to_0.2.4.1.amdiff` is **4.30 MB** vs **104.76 MB** full APK (**95.9%** smaller).

## v0.2.4

### Новое
- **Нативный движок 2D-частиц и метаболов (`AM.particles`):** добавлен встроенный OpenGL ES 2.0 движок частиц (до `256` активных капель, детерминированная физика с гравитацией и сопротивлением среды для точного скраббинга вперёд/назад, аддитивное поле метаболов в уменьшенном буфере и поддержка пользовательских шейдеров с нормалями, бликами и рефракцией по фону композиции). Плагины `.amplugin` могут подключать собственные эффекты такого типа без пересборки APK.
- **Управление жизненным циклом эффектов частиц:** при отключении или удалении плагина его зарегистрированные эффекты частиц автоматически выгружаются.

---

### What's New
- **Native 2D particle & metaball engine (`AM.particles`):** added a built-in OpenGL ES 2.0 particle engine (up to `256` active droplets, deterministic analytical physics with gravity and drag for repeatable timeline scrubbing, downsampled additive metaball field, and custom plugin shaders with normals, specular highlights, and composition refraction). `.amplugin` plugins can register custom liquid/particle effects without rebuilding the APK.
- **Automatic cleanup:** particle effects registered by a plugin are automatically unregistered when the plugin is disabled or deleted.

## v0.2.3

### Новое
- **Нативный выбор файлов для плагинов `.amplugin` (`AM.ui.pickFile`):** добавлен встроенный системный выбор файлов с надёжным возвратом результата как с главного экрана, так и из меню **Плагины** (поддерживается `ACTION_OPEN_DOCUMENT` с резервным `ACTION_GET_CONTENT`, мультивыбор `ClipData` и получение имени файла).

### Исправления
- **Совместимость пикера файлов на Android 13/14:** устранена проблема с потерей результата (`RESULT_CANCELED`) в сторонних системных проводниках при выборе локальных файлов и патчей `.amdiff` из JS-плагинов.

---

### What's New
- **Native file picker API for `.amplugin` plugins (`AM.ui.pickFile`):** added a built-in system file picker that reliably delivers the selected file URI and display name back to JS plugins from both the Home/Projects screen and the **Plugins** screen (`ACTION_OPEN_DOCUMENT` with `ACTION_GET_CONTENT` and `ClipData` fallback).

### Fixes
- **File picker reliability on Android 13/14:** fixed dropped picker results (`RESULT_CANCELED`) on OEM file selectors when plugins select local files or `.amdiff` update patches.

## v0.2.2

### Исправления
- **Окно обновлений — кнопки всегда на месте:** длинный список изменений теперь прокручивается внутри ограниченной по высоте области с видимым скроллбаром и не выталкивает кнопки `Пропустить`, `Позже` и `Обновить` за нижний край экрана.
- **Окно обновлений — форматированный текст:** добавлен встроенный рендер Markdown — заголовки, жирный и курсивный текст, встроенный код, маркированные и нумерованные списки, разделители и кликабельные ссылки отображаются аккуратно и с выравниванием по левому краю.
- **Прокручиваемые диалоги:** длинные списки и сообщения в нативных диалогах мода теперь безопасно ограничиваются по высоте и прокручиваются без потери нижних кнопок действий.

---

### Fixes
- **Update dialog — buttons always visible:** long release notes now scroll inside a height-capped area with a visible scrollbar so `Skip`, `Later`, and `Update` buttons are never pushed off the bottom of the screen.
- **Update dialog — formatted Markdown notes:** added a built-in Markdown renderer for headings, bold/italic text, inline code and code blocks, bullet/numbered lists, horizontal dividers, and clickable links, left-aligned for easier reading.
- **Scrollable native dialogs:** long messages and item lists inside mod dialogs now safely cap their height while keeping action buttons pinned at the bottom.

## v0.2.1

### Новое
- **Дельта-обновления (`AMDIFF01`):** клиент обновлений теперь поддерживает скачивание компактного бинарного патча вместо полного APK (с проверкой `SHA-256` и автоматическим откатом на полный APK, если патч недоступен или не сошёлся).
- **Постоянный поиск на вкладке Projects:** поле поиска перенесено из верхней иконки (лупы) прямо над вкладками `Projects / Elements / Cloud` с аккуратным отступом, живой фильтрацией, кнопкой очистки `✕` и без автооткрытия клавиатуры.
- **Меню `Developer Settings`:** разблокирован скрытый переключатель `Developer Testing Override`, добавлена прямая кнопка открытия меню в настройках AM Extended.

### Исправления
- **Боковая панель:** скрыты лишние пункты `Privacy Settings`, `Help Center` и `Email Support`.

---

### What's New
- **Delta updates (`AMDIFF01`):** the in-app updater now supports downloading a compact binary patch instead of the full APK, with strict `SHA-256` verification and automatic fallback to full APK download.
- **Always-visible search on the Projects tab:** moved project search from the top-bar icon into a native inline search bar right above `Projects / Elements / Cloud` with clean spacing, live filtering, a `✕` clear button, and no auto-opening keyboard.
- **`Developer Settings` menu:** unlocked the hidden `Developer Testing Override` toggle and added a direct 1-tap button in AM Extended settings.

### Fixes
- **Side drawer cleanup:** hidden `Privacy Settings`, `Help Center`, and `Email Support`.

## v0.2

### Новое
- **Отдельный пакет (`com.amextended.motion`):** теперь AM Extended устанавливается и развивается как самостоятельное приложение рядом с оригинальным Alight Motion и другими модами без конфликтов провайдеров и разрешений.
- **Массовый экспорт проектов (ZIP / XML) и шрифтов (ZIP):** в разделе **Инструменты → ЭКСПОРТ / БЭКАП** появились кнопки экспорта всех пользовательских проектов и импортированных шрифтов в единый `.zip`-архив через системный выбор места сохранения (с прогрессом, отменой и защитой от дубликатов имён).
- **Обновление `Dual Cube 3D`:** добавлены дополнительные независимые стеки `Position 2 / Rotation 2` и `Position 3 / Rotation 3` (`Null Controls`) для удобной иерархии трансформаций прямо внутри эффекта.

### Исправления
- **Motion Blur (оптический поток):** исправлен поворот и переворот выходного видео (`90° / 180° / 270°`) — ориентация корректно считывается из метаданных и запекается в правильные размеры кадра без двойного поворота.
- **Плагины `.amplugin` (доступ к Java/Android API):** исправлен сбой `NoClassDefFoundError` при запуске JS-плагинов, использующих `Packages.*` (теперь скрипты корректно работают с файлами, архивами и диалогами Android).
- **Интеграция обновлений и расшаривания:** авторитеты `FileProvider` обновлены под отдельный пакет `com.amextended.motion`.

> **Важно при переходе со старого пакета `com.alightcreative.motion`:** новый пакет устанавливается отдельно с чистыми данными. Заранее перенесите проекты и шрифты через ZIP-экспорт. Авторизация Google на отдельном пакете может быть недоступна.

---

### What's New
- **Standalone package (`com.amextended.motion`):** AM Extended now installs and evolves as a separate app side-by-side with the original Alight Motion and other mods without provider or permission conflicts.
- **Bulk ZIP export for projects (XML) and fonts:** **Tools → EXPORT / BACKUP** now includes buttons to archive all user projects and imported fonts into a single `.zip` using the system save picker (with progress, cancel, and duplicate filename protection).
- **Updated `Dual Cube 3D`:** added extra independent `Position 2 / Rotation 2` and `Position 3 / Rotation 3` stacks (`Null Controls`) for convenient transform hierarchies inside the effect.

### Fixes
- **Motion Blur (Optical Flow):** fixed output video rotation/flip (`90° / 180° / 270°`) by reading metadata orientation reliably and baking upright frames into display dimensions without double rotation.
- **`.amplugin` Java/Android interop:** fixed `NoClassDefFoundError` when JS plugins access `Packages.*` (scripts can now safely use Android files, ZIP archives, and dialogs).
- **Updater & sharing:** updated `FileProvider` authorities for the standalone `com.amextended.motion` package.

> **Note when migrating from `com.alightcreative.motion`:** the new package installs separately with clean data. Export your projects and fonts to ZIP before switching. Google sign-in may be unavailable on the standalone package.

## v0.1.4.4

### Новое
- **Встроенный массовый экспорт проектов (ZIP / XML) и шрифтов (ZIP):** добавлен раздел **Инструменты → ЭКСПОРТ / БЭКАП** для удобного переноса всех проектов и шрифтов перед переходом на `v0.2` (`com.amextended.motion`).

### Исправления
- **Плагины `.amplugin` (доступ к Java/Android API):** исправлен сбой `NoClassDefFoundError` при запуске JS-плагинов, использующих `Packages.*`.

> **Хотфикс для старого пакета `com.alightcreative.motion`:** ставится поверх `v0.1.4.3` без потери проектов, шрифтов и настроек.

---

### What's New
- **Built-in bulk ZIP export for projects (XML) and fonts:** added **Tools → EXPORT / BACKUP** to easily migrate all projects and fonts before switching to `v0.2` (`com.amextended.motion`).

### Fixes
- **`.amplugin` Java/Android interop:** fixed `NoClassDefFoundError` when JS plugins access `Packages.*`.

> **Hotfix for the legacy `com.alightcreative.motion` package:** installs directly over `v0.1.4.3` without losing projects, fonts, or settings.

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
