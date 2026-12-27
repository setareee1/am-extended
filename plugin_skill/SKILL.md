---
name: am-extended-plugins
description: Author runtime .amplugin (JavaScript/Rhino) plugins and native GLSL ES XML shader effects for AM Extended (modded Alight Motion). Use when creating, debugging, or packaging plugins, project XML automations, custom GPU effects, or lightweight animated WebP effect thumbnails for AM Extended.
---

# AM Extended — Plugin & Effect Development Skill

This guide documents the real architecture, APIs, XML schema, GLSL ES constraints, and packaging workflow of **AM Extended v0.2.4** (`com.amextended.motion`, `minSdk 24`, `targetSdk 34`). *(Legacy releases up to `v0.1.4.4` used package `com.alightcreative.motion`.)*

---

## 1. Architecture Overview

AM Extended provides **two extension layers**:

| Layer | Format | Where it runs | Needs APK rebuild? | Best for |
| --- | --- | --- | --- | --- |
| **Runtime JS Plugins** (`plugin_engine/`) | `.amplugin` (ZIP with `manifest.json` + `main.js`), fallback `.zip` / `.js` | Mozilla Rhino 1.7.14 (ES6, `optimizationLevel = -1`) inside `decompiled/smali_classes10/` | **No** — import directly in app (`Menu → Plugins → Import`) | Project XML presets/effect stacks, batch edits, floating UI buttons, dialogs, accent color themes, project tools |
| **Native GLSL Effects** | `decompiled/assets/effects/<snake_name>.xml` + `thumb/<snake_name>.webp` | Alight Motion native OpenGL ES pipeline (`VisualEffectParserKt`) | **Yes** — `apktool b` + `zipalign` + `apksigner` | Real-time GPU shaders in the **Effects** tab with keyframeable sliders/spinners/colors |

### Runtime Engine Components (`plugin_engine/src/com/am/plugins/`)
- `PluginBridge.java` — hooked into `AlightMotionApplication.onCreate()` and `MainActivity`; initializes `PluginStorage`, `JsEngine`, `onActivityResult` routing (including `PluginFilePicker`), and auto-runs enabled plugins.
- `PluginManagerActivity.java` — UI screen for importing (`.amplugin` / `.zip` / `.js` via SAF `*/*`), toggling (`Switch`), running, deleting, and viewing logs.
- `PluginStorage.java` — stores extracted plugins in `files/am_plugins/<uuid>/`, metadata in `SharedPreferences` (`am_plugins_prefs` / `plugins_json`), and unregisters external XML effects and `ParticleEngine` effects on disable/delete.
- `PluginEffectsHelper.java` — registers external `effects/*.xml` shaders bundled inside `.amplugin` archives directly into AM's `VisualEffect` registry (supports `"effects": [...]` in `manifest.json` or auto-scan).
- `PluginFilePicker.java` — native system file picker (`requestCode = 7490`) delivering `(uriString, displayName)` back to JS via `AM.ui.pickFile` from both `MainActivity` and `PluginManagerActivity` *(available since `v0.2.3+`)*.
- `ParticleEngine.java` — native OpenGL ES 2.0 2D particle & metaball engine hooked into `dqi/z.smali:tQq(...)` *(available since `v0.2.4+`)*.
- `DeltaPatcher.java` — pure-Java streaming `AMDIFF01` binary delta patcher with `SHA-256` verification *(available since `v0.2.1+`)*.
- `JsEngine.java` — runs each plugin on a background `SingleThreadExecutor` in a fresh Rhino ES6 scope, clearing previous floating buttons from that plugin before re-running.
- `AMApi.java` — injects the global `AM` object (and `console.log`) into every plugin scope.
- `UiOverlayManager.java` — attaches floating buttons, dialogs, and accent color updates onto the currently active `Activity` on the UI thread.

---

## 2. File Structures & Manifests

### 2.1 Runtime Plugin Package (`.amplugin`)

An `.amplugin` file is a standard ZIP archive (`PK\x03\x04`):

```text
my_plugin.amplugin (ZIP)
├── manifest.json       # Optional for raw .zip, required for proper .amplugin metadata
├── main.js             # Entry script (or path specified in manifest.json -> "main")
└── effects/            # Optional: external GLSL VisualEffect XML definitions
    ├── my_effect.xml
    └── thumb/my_effect.webp
```

#### `manifest.json` Schema
```json
{
  "id": "com.amextended.plugins.my_plugin",
  "name": "My Plugin",
  "version": "1.0.0",
  "main": "main.js",
  "effects": ["effects/my_effect.xml"],
  "description": "Short description of what this plugin does."
}
```

| Field | Required | Parsed by `PluginStorage` / `PluginEffectsHelper` | Notes |
| --- | --- | --- | --- |
| `name` | Recommended | Yes (`optString("name")`) | Display name in Plugin Manager; falls back to filename without `.amplugin`/`.zip` |
| `version` | Optional | Yes (`optString("version")`) | Shown in Plugin Manager list |
| `main` (or `entry`) | Recommended | Yes (`optString("main", optString("entry"))`) | Relative path inside archive (zip-slip checked); optional if plugin only ships `effects/*.xml` |
| `effects` | Optional | Yes (`optJSONArray("effects")`) | Explicit list of relative XML paths; if omitted, `effects/*.xml` is auto-scanned |
| `id`, `description`, `author` | Optional | Metadata only | Good practice for sharing |

**Entry-point resolution order in `PluginStorage.resolveZipEntry()`:**
1. If archive has a single top-level directory, `PluginStorage` automatically descends into it.
2. Reads `manifest.json` → `main` (fallback `entry`).
3. Falls back to `main.js` → `index.js` → `plugin.js`.
4. Falls back to the first `.js` file alphabetically (ignoring `__MACOSX/` and `._*`).

---

### 2.2 Native GLSL Effect XML (`decompiled/assets/effects/<snake_name>.xml`)

```xml
<?xml version='1.0' encoding='UTF-8' ?>
<effect
    id="com.amextended.effects.my_effect_ae"
    name="My Effect AE"
    desc="Short clear English description of the effect."
    category="color"
    tags="color,filter,ae,raster"
    thumb="thumb/my_effect_ae.webp"
    experimental="false">

    <params>
        <texture id="inputImg" srcType="content" />
        <!-- Effect parameters go here -->
    </params>

    <shader type="fragment" precision="high"><![CDATA[
        void main() {
            vec4 col = texture2DCv(inputImg.texture, acScreenNorm.st);
            gl_FragColor = col;
        }
    ]]></shader>
</effect>
```

#### `<effect>` Attributes

| Attribute | Required | Description |
| --- | --- | --- |
| `id` | **Yes** | Unique reverse-DNS ID: `com.amextended.effects.<snake_name>` |
| `name` | **Yes** | Plain English display name (e.g. `Levels AE`, `Burn Film AE`) |
| `desc` | **Yes** | Plain English description (escape `&` as `&amp;`) |
| `category` | **Yes** | One of: `color`, `distort`, `blur`, `matte`, `opacity`, `procedural`, `drawing`, `3d`, `transform`, `text`, `repeat`, `other` |
| `thumb` | **Yes** | Relative path to thumbnail: `thumb/<snake_name>.webp` |
| `tags` | Recommended | Comma-separated search keywords (include `ae,raster` for raster shaders) |
| `experimental` | Optional | `"false"` (default) |
| `overdraw` | Optional | `"true"` when the shader draws outside the layer's original bounding box (e.g. blur, glow, 3D card flip, glass distortion) |
| `max-overdraw` | Optional | Fraction of layer size to expand canvas when `overdraw="true"`, e.g. `"0.12"` – `"0.35"` |

---

## 3. Complete Reference of `plugin_engine/` & Shader Parameters

### 3.1 JavaScript API (`AM.*` in Rhino ES6)

Every enabled plugin receives a global `AM` object and `console.log`:

| API | Signature & Return | Behavior |
| --- | --- | --- |
| `AM.log` | `AM.log(...args)` → `undefined` | Logs to `logcat` (tag `AMPlugins`) and the in-app Log Viewer (ring buffer of 200 lines). Alias: `console.log(...)`. |
| `AM.ui.toast` | `AM.ui.toast(text)` → `undefined` | Shows Android `Toast` on the main thread. |
| `AM.ui.alert` | `AM.ui.alert(title, msg)` or `AM.ui.alert(msg)` → `undefined` | Shows `AlertDialog` over the current `Activity` (falls back to `Toast` if no Activity is active). |
| `AM.ui.choose` | `AM.ui.choose(title, itemsArray, callback)` → `boolean` | Shows single-choice list dialog; invokes `callback(index, label)` asynchronously on the JS thread. |
| `AM.ui.pickFile` *(v0.2.3+)* | `AM.ui.pickFile([mimeType], callback)` → `boolean` | Launches native system file picker (`ACTION_OPEN_DOCUMENT`, fallback `ACTION_GET_CONTENT`, `ClipData` support) from either `MainActivity` or `PluginManagerActivity`. Invokes `callback(uriString, displayName)` asynchronously (`null, null` if cancelled). **Always prefer this over manual `ActivityResultRegistry` reflection in JS.** |
| `AM.ui.setAccentColor` | `AM.ui.setAccentColor("#RRGGBB")` → `boolean` | Updates status bar, navigation bar, toolbar divider, and floating button accent color. |
| `AM.ui.addFloatingButton` | `AM.ui.addFloatingButton(label, callback)` → `handle` | Adds a floating overlay button above active Activities. Returns `{ id, setColor(hex), setLabel(text), remove() }`. |
| `AM.particles.register` *(v0.2.4+)* | `AM.particles.register(effectId, config)` → `boolean` | Registers a native GLES 2.0 2D particle + metaball pipeline for `effectId` (custom `#version 100` Pass 2 fragment shader + defaults). Auto-unregistered when the plugin is disabled or deleted. |
| `AM.particles.unregister` *(v0.2.4+)* | `AM.particles.unregister(effectId)` → `boolean` | Unregisters a previously registered `effectId` from `ParticleEngine`. |
| `AM.particles.isRegistered` *(v0.2.4+)* | `AM.particles.isRegistered(effectId)` → `boolean` | Returns `true` if `effectId` is currently handled by `ParticleEngine`. |
| `AM.project.list` | `AM.project.list()` → `string[]` | Returns `.xml` filenames in `files/projects/` sorted by `lastModified` descending (newest first). |
| `AM.project.listInfo` | `AM.project.listInfo()` → `object[]` | Returns `[{ name, title, lastModified, size, hasBackup }, ...]`. |
| `AM.project.read` | `AM.project.read(name)` → `string \| null` | Reads UTF-8 XML of a project (`name` may omit `.xml`; path traversal is blocked). |
| `AM.project.write` | `AM.project.write(name, xml)` → `boolean` | Atomically writes UTF-8 XML (`.xmltmp` + `fsync` + `rename`) and deletes `cache/pcache.json`. |
| `AM.project.backup` | `AM.project.backup(name)` → `string \| null` | Copies `<name>.xml` to `<name>.xml.bak`; returns backup filename on success. |
| `AM.project.restoreBackup` | `AM.project.restoreBackup(name)` → `boolean` | Restores `<name>.xml` from `<name>.xml.bak` and invalidates `cache/pcache.json`. |
| `AM.project.refresh` | `AM.project.refresh()` → `boolean` | Deletes `cache/pcache.json` and invokes `MainActivity.B()` to reload the project list UI. |

**Rhino Runtime Constraints:**
- Standard ES6 syntax (`const`, `let`, arrow functions, template literals, `Array` methods, `RegExp`, `JSON`) works, but there is **no** browser DOM, `fetch`, `setTimeout`, or Node `require`.
- When calling Android `int` color methods via `Packages.*` in Rhino, use `Packages.android.graphics.Color.parseColor("#RRGGBB")` instead of `0xFF...` hex literals (values above `0x7FFFFFFF` become JS `Double` and fail Java overload resolution).
- Use `context.getPackageName()` (never hardcode `com.alightcreative.motion`) for `FileProvider` authorities (`context.getPackageName() + ".fileprovider"`) and `Intent` packages.
- Always call `AM.project.backup(name)` before `AM.project.write(name, xml)`.
- Keep plugin startup fast; do heavy work inside floating button or `AM.ui.choose` callbacks.

#### 3.1.1 Native 2D Particle & Metaball Engine (`AM.particles`, v0.2.4+)

`ParticleEngine` runs **two OpenGL ES 2.0 passes** with zero `.so` libraries:
1. **Pass 1 (native):** deterministic analytical physics up to **`256`** active droplets from `acTime - acStartTime` (repeatable forward/backward scrubbing) + additive (`GL_ONE, GL_ONE`) quad splatting into a downsampled `RGBA_8888` offscreen FBO (`uMetaTex`).
2. **Pass 2 (plugin shader):** executes your `#version 100` `fragmentShader` with `EGLContext` verification and strict GL state save/restore (FBO, viewport, program, VBO/EBO, texture units `0..2`, blend, scissor/depth/stencil/cull, colorMask, clearColor).

**`config` fields & defaults (any matching `<params>` ID in `effects/*.xml` overrides the default per frame, including `<point id="producer">`):**

| Field | Type | Default | Range / Notes |
| --- | --- | --- | --- |
| `fragmentShader` | `string` | Built-in Mercury shader | Full `#version 100` fragment shader (`varying vec2 vUv;`) |
| `downsample` | `int` | `2` | `1..8` — FBO scale `1 / downsample` |
| `radiusX`, `radiusY` | `float` | `0.06`, `0.06` | Emitter ellipse radii |
| `producerX`, `producerY` | `float` | `0.0`, `0.0` | Emitter offset (overridden by `<point id="producer">`) |
| `birthRate` | `float` | `20.0` | `1.0..120.0` particles/sec |
| `longevity` | `float` | `1.8` | `0.1..10.0` seconds |
| `velocity` | `float` | `0.30` | Initial launch speed |
| `gravity` | `float` | `0.45` | Positive pulls downward (`-Y` in GL NDC) |
| `resistance` | `float` | `0.35` | `>= 0.0` exponential drag coefficient |
| `direction` | `float` | `0.0` | Launch angle in degrees (`0` = up) |
| `spread` | `float` | `360.0` | `0.0..360.0` cone width in degrees (`360` = radial) |
| `seed` | `float` | `1.0` | Deterministic hash seed |
| `blobBirthSize`, `blobDeathSize` | `float` | `0.09`, `0.025` | Droplet radius at birth / death |
| `refraction` | `float` | `0.55` | Passed to Pass 2 (`uRefraction`) |
| `lightAngle` | `float` | `-45.0` | Degrees → `uLightDir` and `uLightAngle` |
| `metal` | `float` | `0.85` | Passed to Pass 2 (`uMetal`) |
| `specular` | `float` | `0.90` | Passed to Pass 2 (`uSpecular`) |
| `shading` | `float` | `0.65` | Passed to Pass 2 (`uShading`) |
| `threshold` | `float` | `0.38` | `0.02..0.98` metaball `smoothstep` threshold |
| `softness` | `float` | `0.12` | `0.005..0.5` metaball edge softness |

**Pass 2 `#version 100` Uniforms (`varying vec2 vUv;` in `0..1`, output premultiplied `gl_FragColor`):**

| Uniform | Type | Description |
| --- | --- | --- |
| `uMetaTex` | `sampler2D` | Additive metaball heightfield (`RGBA_8888`, read `.r`) |
| `uContentTex` | `sampler2D` | Input layer texture |
| `uCompTex` | `sampler2D` | Composition background buffer (falls back to `uContentTex` when `uHasComp == 0.0`) |
| `uHasComp` | `float` | `1.0` if composition buffer is available, else `0.0` |
| `uTexelSize` | `vec2` | `(1.0 / metaW, 1.0 / metaH)` |
| `uResolution` | `vec2` | `(outW, outH)` |
| `uTime`, `uStartTime`, `uEndTime` | `float` | `acTime`, `acStartTime`, `acEndTime` |
| `uRefraction` | `float` | Refraction strength |
| `uLightDir` | `vec3` | `(cos(rad), sin(rad), 0.72)` derived from `lightAngle` |
| `uLightAngle` | `float` | Raw angle in degrees |
| `uMetal`, `uSpecular`, `uShading` | `float` | Lighting/surface parameters |
| `uThreshold`, `uSoftness` | `float` | Metaball edge parameters |

See the complete runnable template in `examples/mercury_demo/`.

#### 3.1.2 Local Delta Updates (`DeltaPatcher`, v0.2.1+)

For utility plugins that apply a local **`AMDIFF01`** binary patch (`.amdiff`) via `Packages.com.am.plugins.DeltaPatcher`:
- **Format:** 48-byte uncompressed header (`"AMDIFF01"` ASCII magic + `uint64` big-endian `targetSize` + 32-byte raw target `SHA-256`) followed by a GZIP stream of `0x00` (`EOF`), `0x01` (`COPY` `oldOffset`, `length`), `0x02` (`INSERT` `length`, `bytes`).
- **Java signature:**
  ```java
  DeltaPatcher.applyPatch(
      File oldApk,                     // new File(ctx.getApplicationInfo().sourceDir)
      File patchFile,                  // local copy in ctx.getCacheDir()
      File outApk,                     // <cacheDir|externalCacheDir>/updates/update_new.apk
      String expectedApkSha256,        // nullable (still verifies 32-byte SHA-256 in header)
      AtomicBoolean cancelled,
      DeltaPatcher.ProgressListener listener // onProgress(long writtenBytes, long totalBytes)
  )
  ```
- **Helpers:** `DeltaPatcher.sha256Hex(File)` and `DeltaPatcher.normalizeHexSha(String)`.
- **Installing the patched APK:** write output to `updates/update_new.apk` (declared in `res/xml/file_paths.xml` under both `<cache-path>` and `<external-cache-path>`). Resolve `androidx.core.content.FileProvider` with authority `ctx.getPackageName() + ".fileprovider"`, trying method name `"getUriForFile"`, then R8-obfuscated `"hQt"`, then signature scan `(Context, String, File) -> Uri`. Check `canRequestPackageInstalls()` on API 26+ before launching `ACTION_VIEW` (`application/vnd.android.package-archive`, `FLAG_GRANT_READ_URI_PERMISSION | FLAG_ACTIVITY_NEW_TASK`).
- Always use `AM.ui.pickFile("*/*", cb)` (`v0.2.3+`) when letting users choose a `.amdiff` file.

---

### 3.2 Native Effect `<params>` Types & Ranges

Every parameter declared in `<params>` is **automatically injected as a GLSL uniform** with the exact same `id` name (never redeclare it in GLSL!):

| XML Tag | GLSL Uniform Type | Key Attributes | Example |
| --- | --- | --- | --- |
| `<texture>` | `struct { sampler2D texture; ... }` | `id="inputImg"`, `srcType="content"` | `<texture id="inputImg" srcType="content" />` |
| `<slider>` | `float` (or `int` if `type="integer"`) | `id`, `default`, `min`, `max`, `step`, `label`, optional `type="percent"\|"integer"` | `<slider id="gamma" default="1.0" min="0.1" max="5.0" step="0.01" label="Gamma" />` |
| `<spinner>` | `float` | `id`, `default`, `min`, `max`, `step`, `label`, `type="percent"\|"angle"`, optional `ticks`, `snap` | `<spinner id="angle" default="0.0" min="0.0" max="360.0" step="1.0" type="angle" label="Direction" ticks="0,90,180,270,360" snap="0,90,180,270" />` |
| `<selector>` | `int` | `id`, `style="dropdown"`, `default="0"`, `label`; children `<choice label="..." value="0" />` | `<selector id="channel" style="dropdown" default="0" label="Channel">...</selector>` |
| `<switch>` | `bool` | `id`, `default="true"\|"false"`, `label` | `<switch id="clipToOutput" default="true" label="Clip to Output" />` |
| `<color>` | `vec4` (`.rgb`, `.a` in `0..1`) | `id`, `default="#AARRGGBB"`, `label`, `alpha="true"\|"false"` | `<color id="flameInner" default="#FFFFF2A0" label="Flame Color Inner" alpha="false" />` |
| `<point>` | `vec2` | `id`, `default="0.5,0.5"`, `min="0.0,0.0"`, `max="1.0,1.0"`, `step="0.01"`, `label` | `<point id="center" default="0.5,0.5" min="0.0,0.0" max="1.0,1.0" step="0.01" label="Center" />` |
| `<section>` | *(none — UI header only)* | `text` | `<section text="Camera &amp; Perspective" />` |

> Note on `type="percent"`: UI displays `0%..100%`, while the uniform value passed to GLSL is normalized `0.0..1.0`.
> Note on `type="angle"`: UI displays degrees (`0°..360°`), and GLSL receives **degrees** — convert via `angle * 0.017453292519943295`.

---

### 3.3 Built-in Alight Motion GLSL Uniforms & Helpers

| Symbol | Type | Meaning |
| --- | --- | --- |
| `acScreenNorm` | `vec2` (`.st` / `.xy`) | Current fragment position normalized in screen/framebuffer space `[0..1]` |
| `acLayerNorm` | `vec2` (`.st` / `.xy`) | Current fragment position normalized in layer local space `[0..1]` (may be outside `0..1` when `overdraw="true"`) |
| `acScreenSize` | `vec2` | Framebuffer size in pixels `(width, height)` |
| `acLayerSize` | `vec2` | Layer size in pixels `(width, height)` |
| `acLayerCenterNorm` | `vec2` | Layer center in screen normalized coordinates |
| `acLayerToScreen` | `mat4` | Transform matrix from layer UV to screen UV: `vec2 sUv = (vec4(layerUv, 0.0, 1.0) * acLayerToScreen).xy;` |
| `acScreenToLayer` | `mat4` | Inverse matrix from screen UV to layer UV |
| `acTime` | `float` | Current layer/project playback time in seconds |
| `acPass` | `int` | Current render pass index (for multi-pass effects) |
| `texture2DCv(inputImg.texture, uv)` | `vec4` | Built-in sampler helper returning **premultiplied RGBA** |

---

## 4. GLSL ES Restrictions Checklist for Alight Motion

Failing any of the rules below causes silent shader compilation failure (layer turns completely invisible) or visual artifacts on mobile GPUs (Adreno / Mali / PowerVR):

1. **DO NOT write `precision highp float;` inside `<![CDATA[ ... ]]>`**
   Alight Motion prepends its own precision header automatically from `<shader type="fragment" precision="high">`. Adding another `precision` statement causes compilation errors on many Android GPU drivers.
2. **DO NOT redeclare parameter uniforms or built-in `ac*` uniforms**
   Use `<params>` IDs directly as global variables inside GLSL.
3. **Always guard `pow()`, `sqrt()`, and divisions**
   In GLSL ES, `pow(x, y)` is **undefined (`NaN` / black pixels)** when `x < 0.0` or when `x == 0.0 && y <= 0.0`.
   - Use `pow(max(x, 0.0), max(y, 0.001))` or `pow(max(x, 1e-5), y)`.
   - Use `sqrt(max(x, 0.0))`.
   - Guard denominators with `max(denom, 1e-5)` and layer/screen sizes with `max(acLayerSize, vec2(1.0))`.
4. **Use constant integer loop bounds only**
   GLSL ES 1.00 requires compile-time constant loop bounds:
   ```glsl
   for (int i = 0; i < 6; i++) {
       if (float(i) >= octaves) break;
       ...
   }
   ```
5. **Handle Premultiplied Alpha properly**
   `texture2DCv(...)` returns premultiplied RGB (`rgb * a`). Before color math (levels, gamma, glow, tint):
   ```glsl
   vec4 col = texture2DCv(inputImg.texture, acScreenNorm.st);
   float a = col.a;
   vec3 rgb = (a > 1e-5) ? (col.rgb / a) : vec3(0.0);
   // ... process rgb and outA ...
   gl_FragColor = vec4(rgb * outA, outA);
   ```
6. **NEVER use cell-based `vnoise()` / `hash21()` (`floor()`/`fract()`) for continuous organic noise**
   On mobile GPUs, `floor()`/`fract()` value-noise produces visible square/triangular seams and a center cross artifact at medium/high `Noise Scale`.
   **Always use seamless cell-free trigonometric noise instead:**

#### Ready-to-Use Seamless `fbmSmooth` (1D scalar fBM in `[0.0..1.0]`)
```glsl
float fbmSmooth(vec2 p, float octaves, float seedVal) {
    float val = 0.0;
    float norm = 0.0;
    float amp = 0.5;
    float freq = 1.0;
    vec2 shift = vec2(seedVal * 0.13, seedVal * 0.27);
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);

    for (int i = 0; i < 6; i++) {
        if (float(i) >= octaves) break;
        vec2 q = p * freq + shift;
        float n = sin(q.x + cos(q.y * 1.17 + 0.5 * seedVal)) *
                  cos(q.y + sin(q.x * 1.13 - 0.3 * seedVal));
        n += 0.5 * sin((q.x * 1.7 - q.y * 1.3) + cos(q.y * 1.9 + q.x * 0.7));
        n = n * 0.3333 + 0.5;
        val += amp * n;
        norm += amp;
        p = rot * p;
        freq *= 2.03;
        amp *= 0.5;
        shift += vec2(1.7, 9.2);
    }
    return clamp(val / max(norm, 0.001), 0.0, 1.0);
}
```

#### Ready-to-Use Seamless 2D Vector Displacement (`frostNoise2`) & Film Grain (`trigGrain`)
```glsl
vec2 frostNoise2(vec2 p, float seedVal) {
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    vec2 q = p + vec2(seedVal * 0.17, seedVal * 0.31);
    float nx = 0.0;
    float ny = 0.0;
    float amp = 0.5;
    float freq = 1.0;
    for (int i = 0; i < 4; i++) {
        vec2 s = q * freq;
        nx += amp * sin(s.x * 1.13 + cos(s.y * 1.37 + seedVal * 0.2));
        ny += amp * cos(s.y * 1.19 + sin(s.x * 1.41 - seedVal * 0.2));
        q = rot * q;
        freq *= 2.07;
        amp *= 0.5;
    }
    return vec2(nx, ny);
}

float trigGrain(vec2 px, float t, float seedVal) {
    float g1 = sin(px.x * 0.87 + px.y * 1.31 + t * 23.0 + seedVal * 0.7);
    float g2 = cos(px.x * 1.43 - px.y * 0.97 - t * 31.0 + seedVal * 1.1);
    return g1 * g2;
}
```

7. **Escape XML special characters in attributes** (`&amp;`, `&lt;`, `&gt;`, `&quot;`) outside `<![CDATA[ ... ]]>`.
8. **Use `vec2(0.5)` / `vec3(0.0)` instead of implicit float-to-vec conversions** where strict ES drivers complain, and always write float literals with a decimal point (`1.0`, `0.0`).
9. **Engine GL & Multi-Pass Limits (verified in AM source):**
   - **OpenGL ES 2.0 (`#version 100`):** Alight Motion creates an ES 2.0 context (`EGL_CONTEXT_CLIENT_VERSION = 2`) and wraps XML shaders in `#version 100` (`ParticleEngine` Pass 2 shaders must explicitly start with `#version 100`).
   - **`RGBA_8888` only:** all offscreen FBOs and `srcType="buffer"` textures are 8-bit `RGBA_8888` — **`RGBA16F` / `HALF_FLOAT` is not available**.
   - **Max 8 textures per shader:** declaring more than 8 `<texture>` entries throws `RuntimeException("Too many textures")`.
   - **Texture `srcType` values:** `content` (current layer), `buffer` (temporary FBO with optional `downsample="N"`), **`comp`** (copy of composition background — use for refraction!), `image` (bundled image asset). `srcType="user"` is parsed but throws `NotImplementedError`.
   - **`<passes>` & `blend` caveat:** `<pass target="..." src="..." effect="..." />` supports multi-pass and nested effects, **but the `blend` attribute is ignored** — offscreen `target` passes always disable blending, and the final pass hardcodes premultiplied `GL_ONE, GL_ONE_MINUS_SRC_ALPHA`.
   - **No persistent cross-frame buffers:** all `buffer` FBOs are cleared to `(0,0,0,0)` before each frame and released right after. Compute particle/animation state analytically from `acTime`.
   - **`overdraw="true"`:** set `overdraw="true"` and `max-overdraw="..."` whenever your effect expands or shifts outside the original layer bounds (e.g. glow, blur, 3D tilt, particles).

---

## 5. Naming Conventions & Lightweight Thumbnails

### Naming Rules
- **Effect ID:** `com.amextended.effects.<snake_name>` (e.g. `com.amextended.effects.levels_ae`).
- **XML File:** `decompiled/assets/effects/<snake_name>.xml`.
- **Labels & Descriptions:** Plain, concise **English** directly inside the XML (`name="Levels AE"`, `label="Input Black"`). Do **not** invent `@am:string/...` keys unless you explicitly add them to every `res/values*/strings.xml`.
- **Avoid stock slug collisions:** Never reuse stock AM thumbnail slugs (`drop_shadow`, `transform`, `wipe`, `glow`, etc.) — suffix custom variants with `_ae` or `_pro`.

### Lightweight Animated WebP Thumbnails
The Effects browser uses Fresco to decode all visible thumbnails simultaneously. Heavy WebP files cause scrolling lag and low FPS.

**Target spec (enforced by `tools/gen_effect_thumbs.py`):**
- Path: `decompiled/assets/effects/thumb/<snake_name>.webp` (plus `thumb/<snake_name>_bg.webp`)
- Base input image: `tools/thumb_base.webp` (center-cropped to square)
- Resolution: **`160×160`**
- Animation: **`15` frames**, **`100 ms/frame`** (~10 FPS, 1.5 s seamless loop, `loop=0`)
- Compression: **`lossy` WebP**, `quality=65`, `method=4` (target **`15–35 KB`**, hard cap `< 45 KB`)

**Generate thumbnails for specific new effect(s):**
```bash
uv run --with moderngl --with pillow python3 tools/gen_effect_thumbs.py --only my_effect_ae.xml
```

---

## 6. Step-by-Step Workflow for AI Agents

### Path A — Create a Ready-to-Import `.amplugin` (NO APK Rebuild Needed)

Use this workflow whenever the user wants a plugin they can drop straight onto their phone and load into AM Extended immediately:

1. **Clarify the goal:** Determine what the plugin should do (e.g., inject a reusable stack of native/AM Extended effects into project XML layers, batch-tweak timing/opacity/colors, add quick-action floating buttons, customize accent color).
2. **Create a clean folder** `<plugin_slug>/` with `manifest.json` and `main.js`.
3. **Write `manifest.json`** with `id`, `name`, `version`, `"main": "main.js"`, and `description`.
4. **Write `main.js`** using `AM.*`:
   - Register a floating button (`AM.ui.addFloatingButton("✨ Tool", onClick)`) or interactive picker (`AM.ui.choose(...)`) so the user controls when edits run.
   - Read projects with `AM.project.listInfo()` and `AM.project.read(name)`.
   - **Always call `AM.project.backup(name)`** before modifying a project.
   - Inject valid Alight Motion XML nodes (e.g. `<effect id="com.amextended.effects.levels_ae" locallyApplied="false">...</effect>`) carefully without breaking XML syntax.
   - Save with `AM.project.write(name, newXml)` and call `AM.project.refresh()`.
   - Log progress via `AM.log(...)` and confirm via `AM.ui.toast(...)` or `AM.ui.alert(...)`.
5. **Package as `.amplugin` (standard ZIP):**
   ```bash
   cd <plugin_slug> && zip -r ../<plugin_slug>.amplugin manifest.json main.js
   ```
6. **Install on device (zero rebuild):** User opens **AM Extended → Side Menu → Plugins → Import**, picks `<plugin_slug>.amplugin`, toggles it ON, and taps **Run**.

---

### Path B — When an APK Rebuild IS Required

An APK rebuild + reinstall is **only** needed when:
1. Adding or editing a **native GPU GLSL effect** in `decompiled/assets/effects/*.xml` (because Alight Motion loads shader XMLs from APK `assets/`).
2. Modifying Java classes in `plugin_engine/src/com/am/plugins/` (extending `AMApi`, `PluginStorage`, `ModSettingsActivity`, etc.).

**Build & verify sequence (for repository maintainers):**
1. Add/edit `decompiled/assets/effects/<snake_name>.xml` following Sections 2.2, 3.2, 4, and 5.
2. Render its lightweight thumbnail:
   ```bash
   uv run --with moderngl --with pillow python3 tools/gen_effect_thumbs.py --only <snake_name>.xml
   ```
3. *(Only if `plugin_engine/` Java changed)* compile Java → DEX → Smali:
   ```bash
   bash plugin_engine/build.sh
   ```
4. Rebuild, align, sign, and install:
   ```bash
   apktool b decompiled -o build_out/am_unsigned.apk \
   && zipalign -f -p 4 build_out/am_unsigned.apk build_out/am_aligned.apk \
   && apksigner sign --ks build_out/debug.keystore --ks-pass pass:android --key-pass pass:android --ks-key-alias androiddebugkey --out build_out/am_plugins_signed.apk build_out/am_aligned.apk \
   && adb install --no-incremental -r build_out/am_plugins_signed.apk
   ```

---

## 7. Reference Examples

See the bundled working examples in `examples/`:
- `examples/levels_ae.xml` — Minimal clean color filter (`<selector>`, `<slider>`, `<switch>`, premultiplied alpha, `pow()` guard).
- `examples/burn_film_ae.xml` — Procedural effect using seamless `fbmSmooth` and `trigGrain` (`<spinner>`, `<color>`, `acTime`).
- `examples/burning_wipe_ae.xml` — Directional matte transition wipe (`category="matte"`, `<spinner type="angle">` with `ticks`/`snap`, `fbmSmooth`).
- `examples/amplugin_starter/` — Minimal ready-to-zip `.amplugin` (`manifest.json` + `main.js`) that runs in AM Extended without rebuilding the APK.
- `examples/mercury_demo/` — Full `AM.particles` (`v0.2.4+`) template plugin (`manifest.json`, `main.js`, `effects/mercury_demo.xml`, `README.md`): liquid metaballs, 4-tap normals, Blinn-Phong specular, and `uCompTex` refraction.
