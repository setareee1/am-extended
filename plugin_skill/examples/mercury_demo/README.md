# CC Mr. Mercury Demo (`AM.particles` Template Plugin)

Шаблон `.amplugin`-плагина поверх нативного **OpenGL ES 2.0 `ParticleEngine`** в **AM Extended**.

Движок работает в два прохода без `.so`-библиотек:
1. **Проход 1 (нативный, внутри APK):** детерминированный аналитический расчёт до `256` 2D-частиц от `acTime - acStartTime` (скраббинг вперёд/назад полностью повторяемый) + аддитивный (`GL_ONE, GL_ONE`) рендер гладких квадов в уменьшенный `RGBA_8888` FBO (`uMetaTex`).
2. **Проход 2 (ваш шейдер `#version 100` из плагина):** получает поле метаболов, входной слой и буфер композиции, строит нормали, блики, рефракцию и любой свой стиль.

## Структура плагина
```text
mercury_demo/
  manifest.json             # id, main.js, effects: ["effects/mercury_demo.xml"]
  main.js                   # AM.particles.register(effectId, config)
  effects/mercury_demo.xml  # UI-параметры эффекта в браузере эффектов AM
```

## API регистрации (`main.js`)
```js
AM.particles.register("com.yourname.effects.my_mercury", {
    fragmentShader: MY_FRAG_SHADER_GLSL100, // строка #version 100
    downsample: 2,          // масштаб FBO метаболов (1..8)
    radiusX: 0.06,          // радиус эмиттера X
    radiusY: 0.06,          // радиус эмиттера Y
    birthRate: 22.0,        // частиц/сек (1..120)
    longevity: 1.8,         // время жизни в сек (0.1..10.0)
    velocity: 0.28,         // начальная скорость
    gravity: 0.45,          // гравитация (>0 тянет вниз)
    resistance: 0.35,       // сопротивление среды (экспоненциальное затухание)
    direction: 0.0,         // угол выброса в градусах (0 = вверх)
    spread: 360.0,          // ширина конуса в градусах (360 = во все стороны)
    seed: 1.0,              // зерно случайности
    blobBirthSize: 0.095,   // стартовый размер капли
    blobDeathSize: 0.028,   // конечный размер капли
    refraction: 0.55,       // сила рефракции
    lightAngle: -45.0,      // угол источника света (°)
    metal: 0.85,            // металличность (0..1)
    specular: 0.90,         // интенсивность блика
    shading: 0.65,          // сила затенения (0..1)
    threshold: 0.38,        // порог smoothstep для метаболов
    softness: 0.12          // мягкость края метаболов
});
```
Также доступны `AM.particles.unregister(effectId)` и `AM.particles.isRegistered(effectId)`.

Все одноимённые параметры из `effects/*.xml` автоматически переопределяют значения по умолчанию при каждом кадре (включая `Point` с `id="producer"`).

## `uniform`-переменные Прохода 2 (`#version 100`)
| Uniform | Тип | Описание |
|---|---|---|
| `uMetaTex` | `sampler2D` | Поле высот метаболов (канал `R` / `RGBA`) |
| `uContentTex` | `sampler2D` | Входная текстура текущего слоя |
| `uCompTex` | `sampler2D` | Буфер композиции/фона (или `uContentTex`, если `uHasComp == 0`) |
| `uHasComp` | `float` | `1.0`, если фон композиции доступен |
| `uTexelSize` | `vec2` | `(1.0 / metaW, 1.0 / metaH)` |
| `uResolution` | `vec2` | `(outW, outH)` |
| `uTime` / `uStartTime` / `uEndTime` | `float` | Время слоя (`acTime`, `acStartTime`, `acEndTime`) |
| `uRefraction` | `float` | Сила рефракции |
| `uLightDir` | `vec3` | Направление света из `lightAngle` |
| `uLightAngle` | `float` | Угол света в градусах |
| `uMetal` / `uSpecular` / `uShading` | `float` | Оптические параметры |
| `uThreshold` / `uSoftness` | `float` | Порог и мягкость края метаболов |

Вершинный шейдер передаёт `varying vec2 vUv;` (`0..1`). Выход — premultiplied RGBA в `gl_FragColor`.
