# AM Extended

**AM Extended** — модульная система JS-плагинов (на базе Rhino) и встроенный импортер проектов по ссылке (в стиле `AM-HUB-Project-Package`) для модифицированного клиента Alight Motion (`com.alightcreative.motion`, `minSdk 24`, `targetSdk 34`).

## Структура репозитория

```text
.
├── plugin_engine/               # Исходный код движка плагинов и импортера (Java 8 -> DEX/Smali)
│   ├── src/com/am/plugins/
│   │   ├── PluginBridge.java    # Публичный фасад: init(), openManager(), openProjectImporter()
│   │   ├── PluginManagerActivity.java
│   │   ├── PluginStorage.java   # Импорт .amplugin / .zip / .js, SharedPreferences
│   │   ├── JsEngine.java        # Rhino JS runtime (ES6, optimizationLevel = -1)
│   │   ├── AMApi.java           # Глобальный объект AM.*
│   │   ├── UiOverlayManager.java# Плавающие кнопки и акцент поверх активной Activity
│   │   └── AmHubImporter.java   # Диалог и загрузчик проектов по ссылкам (topBar)
│   └── build.sh                 # Сборка Java -> classes.dex -> decompiled/smali_classes10/
├── patches/                     # Только изменённые файлы из decompiled/ (манифест, layout, smali)
├── release.sh                   # Локальная сборка APK + git tag + GitHub Release
└── .github/workflows/release.yml# CI: сборка plugin_engine.dex по тегу v*
```

> Тяжёлые и сторонние файлы (`decompiled/`, `jadx_src/`, `build_out/`, `*.apk`, `*.keystore`, `*.jar`) исключены из Git через `.gitignore`. Зависимость `rhino-runtime-1.7.14.jar` автоматически скачивается скриптом `plugin_engine/build.sh`.

---

## Формат пакетов `.amplugin`

`.amplugin` — стандартный ZIP-архив со следующей структурой (поддерживаются также `.zip` и одиночные `.js` как fallback):

```text
my_plugin.amplugin (ZIP)
├── manifest.json
└── main.js
```

Пример `manifest.json`:
```json
{
  "id": "com.am.plugins.test_demo",
  "name": "Test Demo Plugin",
  "version": "1.0.0",
  "main": "main.js",
  "description": "Описание плагина"
}
```

---

## JavaScript API (`AM.*`)

Каждый включённый плагин запускается в изолированном scope Rhino (ES6) с глобальным объектом `AM` (и алиасом `console.log`):

| Метод | Описание |
| --- | --- |
| `AM.log(msg)` | Запись в logcat (`AMPlugins`) и встроенный просмотрщик логов в менеджере |
| `AM.ui.toast(text)` | Показ `Toast` на главном потоке |
| `AM.ui.alert(title, msg)` | Диалог `AlertDialog` поверх текущей `Activity` |
| `AM.ui.choose(title, items, fn)` | Диалог выбора пункта из списка (`fn(index, label)`) |
| `AM.ui.setAccentColor(hex)` | Изменение акцентного цвета (статус-бар, навигация, разделитель тулбара, плавающие кнопки) |
| `AM.ui.addFloatingButton(label, fn)` | Добавляет полупрозрачную плавающую кнопку поверх интерфейса; возвращает handle `{ id, setColor(hex), setLabel(txt), remove() }` |
| `AM.project.list()` | Возвращает массив имён XML-проектов в `files/projects/` (от новых к старым) |
| `AM.project.listInfo()` | Возвращает массив `{ name, title, lastModified, size, hasBackup }` |
| `AM.project.read(name)` | Читает XML-содержимое проекта (с `.xml` или без) |
| `AM.project.write(name, xml)` | Атомарно сохраняет XML в `files/projects/` и сбрасывает `cache/pcache.json` |
| `AM.project.backup(name)` | Сохраняет резервную копию `<name>.xml.bak` |
| `AM.project.restoreBackup(name)` | Восстанавливает проект из `<name>.xml.bak` |
| `AM.project.refresh()` | Сбрасывает `cache/pcache.json` и обновляет список проектов на главном экране |

---

## Сборка и релизы

### 1. Сборка движка плагинов (`plugin_engine/build.sh`)
- Полная сборка в `decompiled/smali_classes10/` (требует `decompiled/` и `apktool.jar`):
  ```bash
  ./plugin_engine/build.sh
  ```
- Только `.dex` без `decompiled/` (используется в GitHub Actions):
  ```bash
  ./plugin_engine/build.sh --dex-only
  ```

### 2. Выпуск новой версии (`release.sh`)
```bash
./release.sh v0.2.0 "Добавлен импорт проектов AM-HUB и формат .amplugin"
```
Скрипт синхронизирует `patches/`, пересобирает `plugin_engine/`, `test_demo.amplugin` и подписанный APK (`build_out/am_plugins_signed.apk`), делает коммит, ставит тег, пушит в `origin` и публикует релиз на GitHub с прикреплённым APK через `gh release`.

При пуше любого тега `v*` GitHub Actions (`.github/workflows/release.yml`) дополнительно собирает `plugin_engine.dex` и `test_demo.amplugin` и прикрепляет их к релизу.
