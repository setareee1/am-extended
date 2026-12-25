# Changelog

## v0.1.4

### Новые эффекты

- **Dual Cube 3D** (`com.amextended.effects.dual_cube_3d_am`, категория `3d`)
  - Двухкубовая 3D-сцена: внешний полый каркас (`Outer Cube`) и внутренний куб (`Inner Cube`) с независимыми позицией, вращением, размером, скруглением, цветом и текстурой слоя.
  - Параметры: `Camera Position`, `FOV / Zoom`, `Outer/Inner Enabled`, `Link Inner to Outer`, `Frame Thickness X/Y/Z` (`0–100%`), `Outer/Inner Rounding`, `Transparent Background`, `Raymarch Steps`.
  - Полный блок освещения из стокового Hollow Box: `shadingType` (0–5), `lightIntensity`, `shine`, `spec`, `ambient`, `lightColor`, `lightDir`, `lightDepth`.
- **Hollow Box+** (`com.amextended.effects.hollow_box_plus`, категория `3d`)
  - Копия стокового `s3d-hollowbox.xml` (стоковый эффект не изменён) с дополнительными 3D-контролами для работы по типу Null-объектов: `Position 2 (Null 2)`, `Position 3 (Null 3)`, `Rotation 2 (Null 2)`.
- **Luma Key AM** (`com.amextended.effects.luma_key_am`, категория `matte`, 3 прохода)
  - Режимы `Key Out Brighter` / `Key Out Darker`, яркость по Rec.709, premultiplied alpha.
  - Параметры: `Key Type`, `Threshold`, `Tolerance`, `Edge Thin` (H/V choke/expand), `Edge Feather` (сепарабельный 2-проходный Гаусс), `Invert Matte`, `Show Matte Only`.
- **Heatwave AM** (`com.amextended.effects.heatwave_am`, категория `distort`)
  - Анимированное искажение тепла на бесшовном 3-октавном тригонометрическом fBm с направлением потока и локальным размытием.
  - Параметры: `Intensity`, `Noise Scale`, `Speed`, `Direction Angle`, `Heat Blur`, `Random Seed`.
- **Hotspots AM** (`com.amextended.effects.hotspots_am`, категория `color`, 3 прохода, `overdraw="true"`, `max-overdraw="0.25"`)
  - Выделение ярких участков по порогу с 2-проходным сепарабельным Гаусс-блюром (`downsample="2"`).
  - Параметры: `Threshold`, `Softness`, `Brightness`, `Hotspot Color`, `Colorize`, `Blur Radius`, `Combine` (`Screen` / `Add` / `Over` / `Hotspots Only`), `Mix`.
- **Эффекты из AbsentMotion (Apache-2.0)**
  - **Invert AM** (`invert_am.xml`, `color`): `Amount`, `Invert Alpha`, раздельные каналы `Red`, `Green`, `Blue`.
  - **Film Grain AM** (`film_grain_am.xml`, `color`): бесшовное анимированное зерно — `Amount`, `Grain Size`, `Speed`.
  - **Beat Glitch AM** (`beat_glitch_am.xml`, `distort`): `Strength`, `Slices`, `Decay (s)`, `Beats`, `Offset (s)`, `BPM`.
  - **Omino Diffusion+** (`omino_diffusion_am.xml`, `color`): `Angle`, `Strength`, `Steps`, `Error Weight`, `Weight Falloff`, `Palette`, `Alpha`, `Blending Mode`, `Color 1–6`.
  - **ASCII AM** (`ascii_am.xml`, `color`): процедурный 5×7 рендер без внешних текстур — `Size`, `Characters`, `Color`, `Text Color`, `Background`, `Background Color`, `Contrast`, `Brightness`, `Invert`, `Edge Lines`, `Mix`.
  - **3D Fracture AM** (`fracture3d_am.xml`, `distort`, `overdraw="true"`, `max-overdraw="1.0"`): Voronoi-осколки с Z-буфером и вращением по 3 осям — `Progress`, `Pieces`, `Seed`, `Impact Point`, `Force`, `Direction Spread`, `Direction`, `Gravity`, `Spin`, `Depth Push`, `Thickness`, `Light Direction`, `Light Intensity`, `Fade Out`.
- Добавлены лёгкие анимированные WebP-превью для всех новых эффектов.

### Редактор и UI

- **3D-вращение `X / Y / Z` в `Move & Transform → Rotation`**
  - Слева от `rotatePad` добавлена колонка из 3 нативных карточек-переключателей осей `X`, `Y`, `Z` с текущим углом (видна только на вкладке `tab_rotate`).
  - Оформление полностью на родных ресурсах AM (`rot3d_card_bg.xml`, `@color/S9`, `@color/Y1`, `@dimen/radius_5dp`, `@color/selector_nor_w1_act_y1`, `@color/selector_nor_w1a50_act_y1`).
  - Ось `Z` работает напрямую со стоковым `transform.rotation`; оси `X` и `Y` через `Transform3DHelper` привязаны к скрытому внутреннему шейдеру `transform3d_am.xml` (`internal="true"`, `overdraw="true"`, `max-overdraw="0.8"`).
  - `transform3d_am` скрыт из Браузера эффектов и списка эффектов слоя (`0px` без смещения индексов), оставаясь активным в рендерере.
  - Кейфреймы, индикатор ключа и графики easing работают независимо для `X`, `Y` и `Z`.
  - Ввод точного угла для `X` и `Y` подключён к родному `NumericKeypad` (`in.NpA`).

### Исправления и улучшения

- **Графики easing для 3D-осей `X` / `Y`**: исправлен вылет `RuntimeException: Unable to resolve RefPath: 'Transform3DAxisLens(rotX/rotY)'` в `GtG.z` — добавлен резолвер `Transform3DHelper.resolveRefPath()` в `n65.gDB.Jz()`.
- **Dual Cube 3D**:
  - исправлена ошибка компиляции GLSL на Adreno (`uniform float` → `int` для `maxIter`);
  - устранены артефакты на углах внешнего каркаса и искажение пересечений (независимые аналитические CSG-проходы + честный Z-тест);
  - убрана тонкая салатовая полоса справа при экспорте (`outerColor` `#FFFFFFFF`, строгий допуск касательных хитов, безопасный `clamp` UV, прозрачный фон `vec4(0.0)`);
  - `Frame Thickness X/Y/Z` и скругления переведены на линейный `percent` (`0.0..1.0`) без мёртвой зоны.
- **3D Fracture AM**: расширены границы рендера (`overdraw="true"`, `max-overdraw="1.0"`), чтобы осколки не обрезались по рамке слоя.
- **Сборка ресурсов**: исправлена опечатка `android:layout_constraint` → `app:layout_constraint` у `@id/appLogo` в `activity_home_screen.xml` для чистой сборки через `aapt2`.
- **Сброс вращения `X / Y / Z`**: исправлен пункт «Сбросить вращение» в `Move & Transform → Rotation` — теперь он сбрасывает именно активную ось (`Z` — нативный `transform.rotation`, `X` / `Y` — `rotX` / `rotY` в `transform3d_am`) через `copyWithValueForTime(..., 0f)` с поддержкой кейфреймов и мгновенным обновлением сцены, карточек и `rotatePad`; «Сбросить преобразование» также обнуляет `rotX` / `rotY`.
- **Встроенный апдейтер**: исправлена ошибка `FileProvider.getUriForFile` на R8-сборке AM (добавлен fallback на `hQt` и поиск метода по сигнатуре), добавлена проверка `canRequestPackageInstalls()` с переходом в системные настройки и вывод текста ошибки в диалоге.
- **Единый светлый стиль диалогов мода**: все кастомные диалоги, попапы и контекстные меню («ИИ-удаление фона», апдейтер, инструменты, удаление SVG, выбор цвета, меню качества предпросмотра и др.) приведены к единому светлому стилю окна «Массовый импорт шрифтов» (`#F5F5F8`, карточки `#FFFFFF` с обводкой `#E4E6EC`, текст `#191C25` / `#767A88`, акцент `#29E59C`); тёмные элементы самого редактора не затронуты.
- **Версия в манифесте**: возвращено родное `versionName: 5.0.270.1002578` от Alight Motion (при сохранении `versionCode: 1000000000` для установки поверх без потери данных); версия `0.1.4` используется только для самого мода AM Extended.

---

### New Effects

- **Dual Cube 3D** (`com.amextended.effects.dual_cube_3d_am`, category `3d`)
  - Dual-cube 3D scene with an outer hollow frame (`Outer Cube`) and an inner cube (`Inner Cube`), each with independent position, rotation, size, rounding, color, and layer texture.
  - Controls: `Camera Position`, `FOV / Zoom`, `Outer/Inner Enabled`, `Link Inner to Outer`, `Frame Thickness X/Y/Z` (`0–100%`), `Outer/Inner Rounding`, `Transparent Background`, `Raymarch Steps`.
  - Full lighting block ported from stock Hollow Box: `shadingType` (0–5), `lightIntensity`, `shine`, `spec`, `ambient`, `lightColor`, `lightDir`, `lightDepth`.
- **Hollow Box+** (`com.amextended.effects.hollow_box_plus`, category `3d`)
  - 1:1 copy of stock `s3d-hollowbox.xml` (stock effect untouched) with extra Null-style 3D transform controls: `Position 2 (Null 2)`, `Position 3 (Null 3)`, `Rotation 2 (Null 2)`.
- **Luma Key AM** (`com.amextended.effects.luma_key_am`, category `matte`, 3 passes)
  - `Key Out Brighter` / `Key Out Darker` modes, Rec.709 luminance, strict premultiplied alpha.
  - Controls: `Key Type`, `Threshold`, `Tolerance`, `Edge Thin` (H/V choke/expand), `Edge Feather` (separable 2-pass Gaussian blur), `Invert Matte`, `Show Matte Only`.
- **Heatwave AM** (`com.amextended.effects.heatwave_am`, category `distort`)
  - Animated heat distortion powered by seamless 3-octave trigonometric fBm with directional flow and localized shimmer blur.
  - Controls: `Intensity`, `Noise Scale`, `Speed`, `Direction Angle`, `Heat Blur`, `Random Seed`.
- **Hotspots AM** (`com.amextended.effects.hotspots_am`, category `color`, 3 passes, `overdraw="true"`, `max-overdraw="0.25"`)
  - Bright highlight extractor with separable 2-pass Gaussian blur (`downsample="2"`).
  - Controls: `Threshold`, `Softness`, `Brightness`, `Hotspot Color`, `Colorize`, `Blur Radius`, `Combine` (`Screen` / `Add` / `Over` / `Hotspots Only`), `Mix`.
- **Effects ported from AbsentMotion (Apache-2.0)**
  - **Invert AM** (`invert_am.xml`, `color`): `Amount`, `Invert Alpha`, per-channel `Red`, `Green`, `Blue`.
  - **Film Grain AM** (`film_grain_am.xml`, `color`): seamless animated grain — `Amount`, `Grain Size`, `Speed`.
  - **Beat Glitch AM** (`beat_glitch_am.xml`, `distort`): `Strength`, `Slices`, `Decay (s)`, `Beats`, `Offset (s)`, `BPM`.
  - **Omino Diffusion+** (`omino_diffusion_am.xml`, `color`): `Angle`, `Strength`, `Steps`, `Error Weight`, `Weight Falloff`, `Palette`, `Alpha`, `Blending Mode`, `Color 1–6`.
  - **ASCII AM** (`ascii_am.xml`, `color`): procedural 5×7 glyph renderer (no external textures) — `Size`, `Characters`, `Color`, `Text Color`, `Background`, `Background Color`, `Contrast`, `Brightness`, `Invert`, `Edge Lines`, `Mix`.
  - **3D Fracture AM** (`fracture3d_am.xml`, `distort`, `overdraw="true"`, `max-overdraw="1.0"`): Voronoi shard extrusion with Z-buffer and 3-axis tumble — `Progress`, `Pieces`, `Seed`, `Impact Point`, `Force`, `Direction Spread`, `Direction`, `Gravity`, `Spin`, `Depth Push`, `Thickness`, `Light Direction`, `Light Intensity`, `Fade Out`.
- Added lightweight animated WebP previews for all new user-facing effects.

### Editor & UI

- **3D Rotation `X / Y / Z` in `Move & Transform → Rotation`**
  - Added a compact column of 3 native axis toggle cards (`X`, `Y`, `Z`) with live degree readouts to the left of `rotatePad` (shown only on `tab_rotate`).
  - Styled strictly with native AM resources (`rot3d_card_bg.xml`, `@color/S9`, `@color/Y1`, `@dimen/radius_5dp`, `@color/selector_nor_w1_act_y1`, `@color/selector_nor_w1a50_act_y1`).
  - `Z` drives stock `transform.rotation` directly; `X` and `Y` connect via `Transform3DHelper` to the hidden internal shader `transform3d_am.xml` (`internal="true"`, `overdraw="true"`, `max-overdraw="0.8"`).
  - `transform3d_am` is hidden from both the Effect Browser and the layer's effect list (`0px`, preserving indices) while remaining active in the renderer.
  - Keyframes, keyframe indicators, and easing curves work independently for `X`, `Y`, and `Z`.
  - Numeric angle input for `X` and `Y` uses AM's native `NumericKeypad` (`in.NpA`).

### Fixes & Improvements

- **Easing graphs for `X` / `Y` axes**: fixed `RuntimeException: Unable to resolve RefPath: 'Transform3DAxisLens(rotX/rotY)'` crash in `GtG.z` by registering `Transform3DHelper.resolveRefPath()` in `n65.gDB.Jz()`.
- **Dual Cube 3D**:
  - fixed Adreno GLSL compile error (`uniform float` → `int` for `maxIter`);
  - eliminated outer-frame corner artifacts and cross-cube distortion (independent analytic CSG passes + proper Z-test);
  - removed thin lime vertical strip on the right edge during export (default `outerColor` changed to `#FFFFFFFF`, stricter grazing hit guard, safe UV clamping, transparent `vec4(0.0)` background);
  - converted `Frame Thickness X/Y/Z` and rounding to linear `percent` (`0.0..1.0`) with zero dead-zone.
- **3D Fracture AM**: expanded overdraw bounds (`overdraw="true"`, `max-overdraw="1.0"`) so shards are not clipped at layer edges.
- **Resource build**: fixed `android:layout_constraint` → `app:layout_constraint` typo on `@id/appLogo` in `activity_home_screen.xml` for clean `aapt2` builds.
- **Reset Rotation for `X / Y / Z`**: fixed the "Reset Rotation" overflow action in `Move & Transform → Rotation` — it now resets the active axis (`Z` via native `transform.rotation`, `X` / `Y` via `rotX` / `rotY` in `transform3d_am`) using `copyWithValueForTime(..., 0f)` with full keyframe support and immediate scene, card, and `rotatePad` updates; "Reset Transform" now also clears `rotX` / `rotY`.
- **In-app updater**: fixed `FileProvider.getUriForFile` failure under R8 obfuscation (added fallback to `hQt` and signature-based lookup), added `canRequestPackageInstalls()` permission check with a prompt to open system settings, and exposed actual error details in the fallback dialog.
- **Unified light dialog theme**: aligned all custom mod dialogs, popups, and context menus (AI Background Remover, updater, tools, SVG delete confirmation, color picker, preview quality menu, etc.) to match the clean light style of Bulk Font Import (`#F5F5F8` card, `#FFFFFF` inner cards with `#E4E6EC` stroke, `#191C25` / `#767A88` text, `#29E59C` accent); dark editor panels remain untouched.
- **Manifest versioning**: restored stock Alight Motion `versionName: 5.0.270.1002578` (keeping `versionCode: 1000000000` for seamless in-place updates without data loss); `0.1.4` now applies solely to AM Extended itself.
