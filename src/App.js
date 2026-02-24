import { useState } from "react";
import "./FileExplorer.css";

import ExplorerPage, { INITIAL_FS, cloneTree } from "./ExplorerPage";
import SettingsPage from "./SettingsPage";
import AboutPage from "./AboutPage";

const defaultSettings = {
  fontSize: "13px",
  theme: "dark",
  lineNumbers: true,
  wordWrap: true,
  autoSave: false,
  tabSize: 2,
  showHidden: true,
  confirmDelete: false,
};

export default function App() {
  const [page, setPage] = useState("Explorer");
  const [fs, setFs] = useState(() => cloneTree(INITIAL_FS));
  const [settings, setSettings] = useState(defaultSettings);

  const pages = ["Explorer", "Settings", "About"];

  return (
    <div className="app">
      <div className="navbar">
        <h1>FILE EXPLORER</h1>
        <nav>
          {pages.map((p) => (
            <button
              key={p}
              className={`nav-btn ${page === p ? "active" : ""}`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}
        </nav>
      </div>
      <div className="main-body">
        {page === "Explorer" && <ExplorerPage fs={fs} setFs={setFs} />}
        {page === "Settings" && (
          <SettingsPage fs={fs} settings={settings} setSettings={setSettings} />
        )}
        {page === "About" && <AboutPage />}
      </div>
    </div>
  );
}
