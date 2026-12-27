# AM Extended — AI Agent Plugin Skill

A ready-to-use skill and technical reference for AI coding agents (Antigravity, Claude Code, Cursor, Codex, ChatGPT, etc.) to build extensions for **AM Extended**:
- **Runtime `.amplugin` plugins** (JavaScript / Mozilla Rhino `AM.*` API — import directly in the app with **no APK rebuild**).
- **Native GLSL ES effects** (`assets/effects/*.xml` + lightweight `160×160` animated WebP thumbnails).

---

## English

### Contents

```text
plugin_skill/
├── SKILL.md                        # Full specification, AM.* API, XML schema & GLSL ES checklist
├── README.md                       # This bilingual guide (EN/RU)
└── examples/
    ├── levels_ae.xml               # Simple color filter (slider, selector, switch, premultiplied alpha)
    ├── burn_film_ae.xml            # Procedural effect with seamless trigonometric fbmSmooth & trigGrain
    ├── burning_wipe_ae.xml         # Matte wipe transition with direction, flame rim & fbmSmooth
    ├── amplugin_starter/           # Minimal ready-to-pack .amplugin template (manifest.json + main.js)
    │   ├── manifest.json
    │   └── main.js
    └── mercury_demo/               # Native GLES 2.0 ParticleEngine (AM.particles, v0.2.4+) template
        ├── manifest.json
        ├── main.js
        ├── README.md
        └── effects/mercury_demo.xml
```

**Up to date with AM Extended `v0.2.4` (`com.amextended.motion`)** — covers `AM.ui.pickFile` (`v0.2.3+`), `AM.particles` (`v0.2.4+`), external `effects/*.xml` in `.amplugin`, GL/multi-pass limits, and `DeltaPatcher` (`AMDIFF01`).

### How to Use with Any AI Agent

#### Option 1 — Install as a Skill Folder (Antigravity / Claude Code / Cursor / Codex)
Copy `plugin_skill/` into your agent's skills directory (for example, `.agent/skills/am-extended-plugins/` or `~/.claude/skills/am-extended-plugins/`). The agent will automatically load `SKILL.md` whenever you ask it to create or debug AM Extended plugins or effects.

#### Option 2 — Load Directly from GitHub
Paste the raw GitHub link to `SKILL.md` in your first prompt:
```text
Read https://raw.githubusercontent.com/setareee1/am-extended/main/plugin_skill/SKILL.md
and build an AM Extended .amplugin that ...
```

#### Option 3 — Attach Manually
Attach `plugin_skill/SKILL.md` (and any relevant file from `plugin_skill/examples/`) directly into any LLM chat and describe your plugin or shader idea.

---

## Русский

Готовый скилл и технический справочник для ИИ-агентов (Antigravity, Claude Code, Cursor, Codex, ChatGPT и др.) по разработке расширений для **AM Extended**:
- **Runtime-плагины `.amplugin`** (JavaScript / Mozilla Rhino `AM.*` API — импортируются прямо в приложение **без пересборки APK**);
- **Нативные GLSL ES эффекты** (`assets/effects/*.xml` + лёгкие анимированные WebP-превью `160×160`).

### Содержимое

```text
plugin_skill/
├── SKILL.md                        # Полная инструкция, AM.* API, схема XML и чек-лист GLSL ES
├── README.md                       # Этот двуязычный гайд (EN/RU)
└── examples/
    ├── levels_ae.xml               # Простой цветовой фильтр (slider, selector, switch, premultiplied alpha)
    ├── burn_film_ae.xml            # Эффект с бесшовным тригонометрическим fbmSmooth и trigGrain
    ├── burning_wipe_ae.xml         # Переход-вайп с направлением, огненной кромкой и fbmSmooth
    ├── amplugin_starter/           # Минимальный шаблон .amplugin (manifest.json + main.js)
    │   ├── manifest.json
    │   └── main.js
    └── mercury_demo/               # Шаблон нативного движка частиц AM.particles (v0.2.4+)
        ├── manifest.json
        ├── main.js
        ├── README.md
        └── effects/mercury_demo.xml
```

**Актуально для AM Extended `v0.2.4` (`com.amextended.motion`)** — описаны `AM.ui.pickFile` (`v0.2.3+`), `AM.particles` (`v0.2.4+`), внешние `effects/*.xml` в `.amplugin`, лимиты GL/multi-pass и `DeltaPatcher` (`AMDIFF01`).

### Как использовать с любым ИИ-агентом

#### Вариант 1 — Добавить в папку скиллов (Antigravity / Claude Code / Cursor / Codex)
Скопируйте папку `plugin_skill/` в директорию скиллов вашего агента (например, `.agent/skills/am-extended-plugins/` или `~/.claude/skills/am-extended-plugins/`), чтобы агент автоматически подхватывал `SKILL.md` при запросах про плагины и эффекты AM Extended.

#### Вариант 2 — Подключить напрямую по ссылке с GitHub
Вставьте в первый промпт агенту ссылку на сырой файл `SKILL.md` из репозитория:
```text
Прочитай спецификацию https://raw.githubusercontent.com/setareee1/am-extended/main/plugin_skill/SKILL.md
и сделай для AM Extended плагин .amplugin, который ...
```

#### Вариант 3 — Прикрепить файл вручную
Перетащите `plugin_skill/SKILL.md` (и при необходимости нужный файл из `plugin_skill/examples/`) прямо в чат с любой LLM и опишите идею плагина или шейдера.
