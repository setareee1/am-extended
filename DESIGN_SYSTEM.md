# AM Extended — Design System v1.0 ("Cozy Dark Mode")

> Единая дизайн-система перекраски и стилизации **AM Extended** на основе утверждённого UI-референса *Cozy Dark Mode*.
> Единый источник Android-токенов: [`decompiled/res/values/am_ext_tokens.xml`](decompiled/res/values/am_ext_tokens.xml).

---

## 0. Жёсткие архитектурные ограничения

1. **Никакого перемещения элементов** по экранам и перестройки сетки редактора/таймлайна.
2. **Никакого удаления или переименования** существующих `@id/...` в `decompiled/res/layout/`.
3. **Никакой слепой подмены `@color/W1`** в тёмный цвет — `W1` используется и как фон светлых экранов, и как белый текст/иконки внутри тёмного редактора (`205` ссылок в `layout/`).
4. Все новые и перекрашенные поверхности, кнопки, диалоги и экраны `plugin_engine/` обязаны ссылаться на токены `@color/ext_*`, `@dimen/ext_*`, `@style/Ext*`.

---

## 1. Цветовая палитра (Color Tokens)

| Токен | HEX | Роль |
|---|---|---|
| `ext_bg_primary` | `#FF0E261C` | **Deep Forest** — главный фон экранов |
| `ext_bg_secondary` | `#FF142E21` | **Muted Forest** — вторичные поверхности, поля поиска, нижние панели, тулбары |
| `ext_surface` | `#FF1A3A2B` | **Sage Green** — карточки, виджеты, элементы списков, модальные окна |
| `ext_surface_pressed` | `#FF214736` | Нажатое/активное состояние карточек и строк поверх `ext_surface` |
| `ext_accent_primary` | `#FFC5F56F` | **Pastel Lime** — главные кнопки, активные чипы, активные переключатели |
| `ext_accent_primary_pressed` | `#FFB0E358` | Нажатое состояние главной кнопки |
| `ext_accent_secondary` | `#FFFFD166` | **Spark Yellow** — второстепенные акценты, звёздочки, бейджи, предупреждения |
| `ext_text_primary` | `#FFF0F7F2` | **Warm Cream** — основной текст и активные иконки |
| `ext_text_secondary` | `#FF9EB3A7` | Приглушённый текст, подписи, неактивные иконки |
| `ext_text_disabled` | `#FF5E786B` | Неактивный/disabled текст и элементы управления |
| `ext_border` | `#FF274F3D` | Тонкая светло-зелёная обводка (`1dp`) поверх `#1A3A2B` |
| `ext_border_subtle` | `#FF1E4030` | Разделители строк и тонкие границы внутри панелей |
| `ext_on_accent` | `#FF0E261C` | Тёмный текст и иконки поверх `#C5F56F` и `#FFD166` |
| `ext_overlay_scrim` | `#B307140F` | Полупрозрачное затемнение под диалогами и bottom sheets |
| `ext_ripple` | `#29C5F56F` | Мягкий ripple-эффект для интерактивных элементов |

---

## 2. Геометрия и отступы (Shape & Spacing Tokens)

| Категория | Токен | Значение |
|---|---|---|
| Pill (кнопки, чипы, переключатели, поиск) | `ext_radius_pill` | `999dp` (или `24dp+` для компактных элементов) |
| Карточки / виджеты | `ext_radius_card` | `18dp` (`16dp–20dp`) |
| Диалоги / bottom sheets | `ext_radius_sheet` | `20dp` |
| Малые вложенные блоки / well иконок | `ext_radius_sm` | `12dp` |
| Обводка карточек, чипов, кнопок | `ext_stroke_width` | `1dp` |
| Размер иконки | `ext_icon_size` | `24dp` |
| Минимальная высота кнопки / строки | `ext_btn_height` / `ext_row_min_height` | `48dp` / `56dp` |
| Горизонтальные поля экрана | `ext_space_screen` | `16dp` |
| Внутренние отступы карточек | `ext_space_card` | `16dp` |
| Базовые отступы сетки | `ext_space_xs` / `sm` / `md` / `lg` / `xl` | `4dp` / `8dp` / `12dp` / `16dp` / `24dp` |

---

## 3. Типографика

Используемый встроенный шрифт в `decompiled/res/font/`: **`spacegrotesk_*`** (современный геометрический гротеск, уже упакованный в APK — `spacegrotesk_regular.ttf`, `spacegrotesk_medium.ttf`, `spacegrotesk_semibold.ttf`, `spacegrotesk_bold.ttf`; отдельные rounded TTF не требуются и не раздувают APK).

| Стиль | Токен | Размер | Начертание | Цвет по умолчанию |
|---|---|---|---|---|
| H1 | `ExtText.H1` | `32sp` | `spacegrotesk_bold` | `@color/ext_text_primary` |
| H2 | `ExtText.H2` | `24sp` | `spacegrotesk_bold` | `@color/ext_text_primary` |
| Subtitle | `ExtText.Subtitle` | `16sp` | `spacegrotesk_bold` | `@color/ext_text_primary` |
| Body | `ExtText.Body` | `14sp` | `spacegrotesk_regular` | `@color/ext_text_primary` |
| Caption | `ExtText.Caption` | `12sp` | `spacegrotesk_regular` | `@color/ext_text_secondary` |

---

## 4. Иконография

- **Стиль:** толстый скруглённый outline (`strokeWidth` ≈ `2` в `viewportWidth/Height="24"`, `strokeLineCap="round"`, `strokeLineJoin="round"`).
- **Размер:** `24dp × 24dp`.
- **Цвета:**
  - Активная иконка: `@color/ext_text_primary` (`#F0F7F2`) или `@color/ext_accent_primary` (`#C5F56F`).
  - Неактивная иконка: `@color/ext_text_secondary` (`#9EB3A7`).
  - На кнопке-акценте: `@color/ext_on_accent` (`#0E261C`).

---

## 5. Карта миграции стоковых цветов Alight Motion

| Стоковый цвет / группа | Текущее значение | Целевой токен | Примечание |
|---|---|---|---|
| `main_background` | `#f6f6f6` | `@color/ext_bg_primary` | Главный светлый фон оболочки |
| `A12`, `amBackgroundDark`, `amBackgroundGradientDark` | `#0c0d13`, `#0e1317` | `@color/ext_bg_primary` | Глубокие фоны и навбар |
| `A10`, `A11`, `K2`, `amTimelineHeaderColor` | `#191b27`, `#141620`, `#171b29` | `@color/ext_bg_secondary` | Вторичные панели, хедер таймлайна |
| `A1`–`A3`, `A9`, `HT`, `amBackground`, `amAlertDialogMainColor`, `color_picker_background` | `#191c25`–`#242636` | `@color/ext_surface` | Карточки, диалоги, модальные окна |
| `A4`–`A7`, `S6`–`S10`, `amPanelSolidBgDark`, `amTrackHeader` | `#262a3c`–`#3b3f54` | `@color/ext_surface_pressed` / `@color/ext_border` | Панели редактора, треки, активные строки |
| `amTrackHeaderBorder`, `P8`–`P11` | `#3d4260`–`#4c5278` | `@color/ext_border` | Обводки и разделители |
| `Y1`, `C1`, `C2`, `E1`, `amAccentColor`, `amAccentColorMed`, `amAlertDialogBackgroundButton` | `#00ffa8`, `#69fc97`, `#29e59c` | `@color/ext_accent_primary` | Главные акценты и активные селекторы |
| `E3`, `new_tag_background`, `import_timeline_gold` | `#f9de66`, `#ffcd4b` | `@color/ext_accent_secondary` | Бейджи, звёзды, предупреждения |
| `W1` *(осторожно!)* | `#ffffff` | **`@color/ext_text_primary`** (`#F0F7F2`) | Нельзя делать тёмным! Светлые фоны на `W1` меняются точечно в `layout/` на `ext_bg_*` / `ext_surface` |
| `amSlateText`, `new_tag_text` | `#2c3e50`, `#1f2238` | `@color/ext_text_primary` / `@color/ext_on_accent` | `amSlateText` — текст на карточках → `ext_text_primary`; `new_tag_text` — на `#FFD166` → `ext_on_accent` |
| `P1`–`P6`, `S1`–`S5`, `I1`, `I2`, `amLightText` | `#494c5a`–`#c4c5cb` | `@color/ext_text_secondary` | Подписи, неактивные вкладки и иконки |
| `G0`–`G3`, `W2`–`W5`, `export_item_bg`, `share_item_bg` | `#d8d8d8`–`#fafafa` | `@color/ext_bg_secondary` / `@color/ext_surface` | Светлые подложки элементов и разделителей |

---

## 6. План безопасной миграции (3 шага)

1. **Шаг 1 — Глобальные ресурсы и `plugin_engine/`:**
   - Обновить семантические палитры в `decompiled/res/values/colors.xml` (`A1–A12`, `S6–S10`, `P7–P11`, `Y1`, `C1–C3`, `E1`, `E3`, `main_background`, `am*`, `new_tag_*`), не делая `W1` тёмным.
   - Обновить `AppTheme`, `AppTheme.MainScreen`, `AppTheme.TransparentStatusBar` (`statusBarColor`/`navigationBarColor` → `@color/ext_bg_primary`, `windowLightStatusBar="false"`).
   - Перевести `plugin_engine/` (в первую очередь `ModSettingsActivity`, `PluginManagerActivity`, `ToolsTabPage`, `HomeCardHelper`, `AmHubImporter`, `ProjectImporter`, `FontImporter`, `ColorPickerHelper`) на `@color/ext_*` / `Context.getColor(resId)` с fallback-константами из палитры.
2. **Шаг 2 — Главная, проекты, диалоги, `Tools`, браузер эффектов:**
   - Точечно заменить `@color/W1` / `@color/W3` / `#ffffff` там, где они используются как **фон** (а не как текст/иконки): `activity_home_screen.xml`, `activity_project_list*.xml`, `create_project_fragment.xml`, `effect_browser_activity.xml`, `am_dialog.xml`, `custom_dialog.xml`, `dialog_bottom_sheet_menu.xml`, `export_item.xml`.
   - Применить `pill`-радиусы (`ext_radius_pill`) и карточки `ext_radius_card` + `1dp` обводку `ext_border`.
3. **Шаг 3 — Безопасная перекраска редактора и таймлайна:**
   - Проверить `activity_edit*.xml`, `fragment_effects.xml`, `activity_colorpicker.xml` (10 хардкодных hex), `activity_edit_infobar.xml` (6 hex), `activity_edit_navbar.xml` (3 hex) и ключевые drawable-акценты (`#00ffa8`, `#01ffa8`, `#1f2238`, `#1e2239`).
   - Не трогать `@id/...`, не ломать сетку таймлайна и контраст иконок; проверить читаемость светлых/тёмных состояний на реальном устройстве.
