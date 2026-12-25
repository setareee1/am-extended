// Minimal AM Extended runtime plugin (.amplugin)
// Package with: zip -r starter_preset.amplugin manifest.json main.js
// Import directly via AM Extended -> Menu -> Plugins -> Import (no APK rebuild needed)

const EFFECT_SNIPPET =
  '\n      <effect id="com.amextended.effects.levels_ae" locallyApplied="false">\n' +
  '        <property name="inBlack" type="float" value="0.060000" />\n' +
  '        <property name="inWhite" type="float" value="0.940000" />\n' +
  '        <property name="gamma" type="float" value="1.150000" />\n' +
  '      </effect>\n';

function applyToProject(project) {
  const xml = AM.project.read(project.name);
  if (!xml) {
    AM.ui.toast("Failed to read project XML");
    return;
  }

  // Always create a backup before modifying project XML
  const bak = AM.project.backup(project.name);
  if (!bak) {
    AM.ui.toast("Backup failed — aborted");
    return;
  }

  // Inject effect before closing </shape>, </image>, or </video> layer tags
  let count = 0;
  const updated = xml.replace(/<\/(shape|image|video)>/g, (match) => {
    count++;
    return EFFECT_SNIPPET + match;
  });

  if (count === 0) {
    AM.ui.alert("Starter Preset", "No compatible layers found in \"" + project.title + "\".");
    return;
  }

  if (AM.project.write(project.name, updated)) {
    AM.project.refresh();
    AM.log("Injected Levels AE into " + count + " layer(s) of " + project.title);
    AM.ui.toast("Applied to " + count + " layer(s) (backup: " + bak + ")");
  } else {
    AM.ui.toast("Failed to save project XML");
  }
}

const btn = AM.ui.addFloatingButton("Preset", () => {
  const projects = AM.project.listInfo();
  if (!projects || projects.length === 0) {
    AM.ui.toast("No projects found");
    return;
  }
  const labels = projects.map((p) => p.title + (p.hasBackup ? " [bak]" : ""));
  AM.ui.choose("Select project", labels, (index) => {
    if (index >= 0 && index < projects.length) {
      applyToProject(projects[index]);
    }
  });
});

btn.setColor("#3B82F6");
AM.log("Starter Preset Injector ready.");
