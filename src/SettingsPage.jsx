export default function SettingsPage({ settings, setSettings }) {
  const update = (key, val) => setSettings((p) => ({ ...p, [key]: val }));

  return (
    <div className="settings-page">
      <h2>Settings</h2>
      <p className="subtitle">Manage your editor and workspace preferences</p>

      <div className="settings-card">
        <h3>APPEARANCE</h3>

        <div className="setting-row">
          <label>Font Size</label>
          <select
            value={settings.fontSize}
            onChange={(e) => update("fontSize", e.target.value)}
          >
            {["12px", "13px", "14px", "15px", "16px"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="setting-row">
          <label>Theme</label>
          <select
            value={settings.theme}
            onChange={(e) => update("theme", e.target.value)}
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>
      </div>
    </div>
  );
}
