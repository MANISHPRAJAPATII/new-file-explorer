import { useState, useRef, useEffect } from "react";

export const INITIAL_FS = {
  id: "root",
  name: "my-project",
  type: "folder",
  open: true,
  children: [
    {
      id: "1",
      name: "src",
      type: "folder",
      open: true,
      children: [
        {
          id: "1-1",
          name: "components",
          type: "folder",
          open: false,
          children: [
            {
              id: "1-1-1",
              name: "Header.jsx",
              type: "file",
              content:
                "// Header Component\nexport default function Header() {\n  return <header>My App</header>;\n}",
            },
            {
              id: "1-1-2",
              name: "Footer.jsx",
              type: "file",
              content:
                "// Footer Component\nexport default function Footer() {\n  return <footer>© 2024</footer>;\n}",
            },
          ],
        },
        {
          id: "1-2",
          name: "App.jsx",
          type: "file",
          content:
            "import React from 'react';\n\nfunction App() {\n  return <div>Hello World</div>;\n}\n\nexport default App;",
        },
        {
          id: "1-3",
          name: "index.js",
          type: "file",
          content:
            "import React from 'react';\nimport ReactDOM from 'react-dom';\nimport App from './App';\n\nReactDOM.render(<App />, document.getElementById('root'));",
        },
        {
          id: "1-4",
          name: "style.css",
          type: "file",
          content:
            "body {\n  margin: 0;\n  font-family: sans-serif;\n  background: #f5f5f5;\n}",
        },
      ],
    },
    {
      id: "2",
      name: "public",
      type: "folder",
      open: false,
      children: [
        {
          id: "2-1",
          name: "index.html",
          type: "file",
          content:
            '<!DOCTYPE html>\n<html>\n  <head><title>App</title></head>\n  <body><div id="root"></div></body>\n</html>',
        },
      ],
    },
    {
      id: "3",
      name: "package.json",
      type: "file",
      content:
        '{\n  "name": "my-project",\n  "version": "1.0.0",\n  "dependencies": {\n    "react": "^18.0.0"\n  }\n}',
    },
    {
      id: "4",
      name: "README.md",
      type: "file",
      content:
        "# My Project\n\nA simple React app.\n\n## How to run\n\n```\nnpm install\nnpm start\n```",
    },
    {
      id: "5",
      name: ".gitignore",
      type: "file",
      content: "node_modules\nbuild\n.env",
    },
  ],
};

let nextId = 100;
export const makeId = () => String(++nextId);

export function cloneTree(node) {
  if (node.type === "file") return { ...node };
  return { ...node, children: node.children.map(cloneTree) };
}

export function findNode(root, id) {
  if (root.id === id) return root;
  if (root.children) {
    for (const c of root.children) {
      const found = findNode(c, id);
      if (found) return found;
    }
  }
  return null;
}

export function updateNode(root, id, fn) {
  if (root.id === id) return fn(root);
  if (!root.children) return root;
  return { ...root, children: root.children.map((c) => updateNode(c, id, fn)) };
}

export function deleteNode(root, id) {
  if (!root.children) return root;
  return {
    ...root,
    children: root.children
      .filter((c) => c.id !== id)
      .map((c) => deleteNode(c, id)),
  };
}

export function addNode(root, parentId, newNode) {
  if (root.id === parentId) {
    return { ...root, children: [...(root.children || []), newNode] };
  }
  if (!root.children) return root;
  return {
    ...root,
    children: root.children.map((c) => addNode(c, parentId, newNode)),
  };
}

export function searchNodes(node, query) {
  const results = [];
  if (
    node.id !== "root" &&
    node.name.toLowerCase().includes(query.toLowerCase())
  ) {
    results.push(node);
  }
  if (node.children) {
    node.children.forEach((c) =>
      searchNodes(c, query).forEach((r) => results.push(r)),
    );
  }
  return results;
}

function getIcon(name, type) {
  if (type === "folder") return "📁";
  const ext = name.split(".").pop();
  const icons = {
    jsx: "⚛️",
    js: "📜",
    ts: "📘",
    tsx: "⚛️",
    css: "🎨",
    html: "🌐",
    json: "📋",
    md: "📝",
    gitignore: "🚫",
    env: "🔒",
  };
  return icons[ext] || "📄";
}

function ContextMenu({ x, y, node, onClose, handlers }) {
  const ref = useRef();

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [onClose]);

  return (
    <div className="ctx-menu" ref={ref} style={{ left: x, top: y }}>
      {node.type === "folder" && (
        <>
          <button
            className="ctx-item"
            onClick={() => {
              handlers.newFile(node.id);
              onClose();
            }}
          >
            📄 New File
          </button>
          <button
            className="ctx-item"
            onClick={() => {
              handlers.newFolder(node.id);
              onClose();
            }}
          >
            📁 New Folder
          </button>
          <div className="ctx-divider" />
        </>
      )}
      <button
        className="ctx-item"
        onClick={() => {
          handlers.rename(node.id);
          onClose();
        }}
      >
        ✏️ Rename
      </button>
      <button
        className="ctx-item danger"
        onClick={() => {
          handlers.delete(node.id);
          onClose();
        }}
      >
        🗑️ Delete
      </button>
    </div>
  );
}

function CreateModal({ type, onConfirm, onCancel, error }) {
  const [name, setName] = useState("");
  const inputRef = useRef();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = () => onConfirm(name);

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h3>New {type === "folder" ? "Folder" : "File"}</h3>
        <input
          ref={inputRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={type === "folder" ? "folder-name" : "filename.js"}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            if (e.key === "Escape") onCancel();
          }}
        />
        {error && <div className="modal-error">{error}</div>}
        <div className="modal-actions">
          <button className="btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn-ok" onClick={submit}>
            Create
          </button>
        </div>
      </div>
    </div>
  );
}

function TreeNode({ node, depth, selectedId, renamingId, onSelect, handlers }) {
  const [ctx, setCtx] = useState(null);
  const [renameVal, setRenameVal] = useState(node.name);
  const renameRef = useRef();
  const isRenaming = renamingId === node.id;

  useEffect(() => {
    if (isRenaming) {
      setRenameVal(node.name);
      renameRef.current?.focus();
      renameRef.current?.select();
    }
  }, [isRenaming, node.name]);

  const handleClick = () => {
    onSelect(node);
    if (node.type === "folder") {
      handlers.toggle(node.id);
    }
  };

  const commitRename = () => {
    const trimmed = renameVal.trim();
    handlers.renameCommit(node.id, trimmed || node.name);
  };

  return (
    <>
      <div
        className={`tree-node ${selectedId === node.id ? "selected" : ""}`}
        style={{ paddingLeft: `${depth * 14 + 8}px` }}
        onClick={handleClick}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setCtx({ x: e.clientX, y: e.clientY });
        }}
      >
        {node.type === "folder" ? (
          <span className="chevron">{node.open ? "▾" : "▸"}</span>
        ) : (
          <span className="chevron"></span>
        )}

        <span className="icon">{getIcon(node.name, node.type)}</span>

        {isRenaming ? (
          <input
            ref={renameRef}
            className="rename-input"
            value={renameVal}
            onChange={(e) => setRenameVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") handlers.renameCommit(node.id, node.name);
            }}
            onBlur={commitRename}
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="name">{node.name}</span>
        )}
      </div>

      {node.type === "folder" &&
        node.open &&
        node.children?.map((child) => (
          <TreeNode
            key={child.id}
            node={child}
            depth={depth + 1}
            selectedId={selectedId}
            renamingId={renamingId}
            onSelect={onSelect}
            handlers={handlers}
          />
        ))}

      {ctx && (
        <ContextMenu
          x={ctx.x}
          y={ctx.y}
          node={node}
          onClose={() => setCtx(null)}
          handlers={handlers}
        />
      )}
    </>
  );
}

function FileViewer({ file, onSave }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setDraft(file?.content || "");
    setEditing(false);
  }, [file?.id]);

  if (!file) {
    return (
      <div className="file-viewer">
        <div className="viewer-empty">
          <p>Select a file to view</p>
          <small style={{ color: "#666", fontSize: "12px" }}>
            Right-click for options
          </small>
        </div>
      </div>
    );
  }

  const lines = (editing ? draft : file.content || "").split("\n");

  return (
    <div className="file-viewer">
      <div className="viewer-tab">
        <span>{getIcon(file.name, "file")}</span>
        <span className="filename">{file.name}</span>
        {!editing ? (
          <button className="edit-btn" onClick={() => setEditing(true)}>
            ✏ Edit
          </button>
        ) : (
          <>
            <button
              className="edit-btn save"
              onClick={() => {
                onSave(file.id, draft);
                setEditing(false);
              }}
            >
              ✓ Save
            </button>
            <button
              className="edit-btn cancel"
              onClick={() => {
                setDraft(file.content);
                setEditing(false);
              }}
            >
              ✗ Cancel
            </button>
          </>
        )}
      </div>

      <div className="code-area">
        <div className="line-numbers">
          {lines.map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        {editing ? (
          <textarea
            className="code-textarea"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
        ) : (
          <pre className="code-content">{file.content || "// empty file"}</pre>
        )}
      </div>

      <div className="status-bar">
        <span>{file.name.split(".").pop().toUpperCase()}</span>
        <span>{lines.length} lines</span>
        <span>{(file.content || "").length} chars</span>
      </div>
    </div>
  );
}

export default function ExplorerPage({ fs, setFs }) {
  const [selectedId, setSelectedId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [modal, setModal] = useState(null);
  const [modalError, setModalError] = useState("");
  const [search, setSearch] = useState("");

  const searchResults = search.trim().length > 1 ? searchNodes(fs, search) : [];

  const handleSelect = (node) => {
    setSelectedId(node.id);
    if (node.type === "file") setSelectedFile(node);
  };

  const handleToggle = (id) => {
    setFs((prev) => updateNode(prev, id, (n) => ({ ...n, open: !n.open })));
  };

  const handleDelete = (id) => {
    setFs((prev) => deleteNode(prev, id));
    if (selectedId === id) {
      setSelectedId(null);
      setSelectedFile(null);
    }
  };

  const handleRename = (id) => setRenamingId(id);

  const handleRenameCommit = (id, newName) => {
    setRenamingId(null);
    if (!newName.trim()) return;
    setFs((prev) => updateNode(prev, id, (n) => ({ ...n, name: newName })));
    setSelectedFile((prev) =>
      prev?.id === id ? { ...prev, name: newName } : prev,
    );
  };

  const handleNewFile = (parentId) => {
    setModal({ type: "file", parentId });
    setModalError("");
  };
  const handleNewFolder = (parentId) => {
    setModal({ type: "folder", parentId });
    setModalError("");
  };

  const handleModalConfirm = (name) => {
    const trimmed = name.trim();
    if (!trimmed) {
      setModalError("Name cannot be empty.");
      return;
    }
    if (/[/\\:*?"<>|]/.test(trimmed)) {
      setModalError("Name has invalid characters.");
      return;
    }

    const parent = findNode(fs, modal.parentId);
    if (parent?.children?.some((c) => c.name === trimmed)) {
      setModalError("A file/folder with this name already exists.");
      return;
    }

    const newNode =
      modal.type === "folder"
        ? {
            id: makeId(),
            name: trimmed,
            type: "folder",
            open: false,
            children: [],
          }
        : { id: makeId(), name: trimmed, type: "file", content: "" };

    setFs((prev) => {
      const updated = addNode(prev, modal.parentId, newNode);
      return updateNode(updated, modal.parentId, (n) => ({ ...n, open: true }));
    });

    setModal(null);
    setSelectedId(newNode.id);
    if (modal.type === "file") setSelectedFile(newNode);
  };

  const handleSave = (id, content) => {
    setFs((prev) => updateNode(prev, id, (n) => ({ ...n, content })));
    setSelectedFile((prev) => (prev?.id === id ? { ...prev, content } : prev));
  };

  const getParentId = () => {
    const node = findNode(fs, selectedId);
    return node?.type === "folder" ? selectedId : "root";
  };

  const handlers = {
    toggle: handleToggle,
    delete: handleDelete,
    rename: handleRename,
    renameCommit: handleRenameCommit,
    newFile: handleNewFile,
    newFolder: handleNewFolder,
  };

  return (
    <>
      <div className="sidebar">
        <div className="sidebar-header">
          EXPLORER
          <div className="sidebar-actions">
            <button
              className="action-btn"
              title="New File"
              onClick={() => handleNewFile(getParentId())}
            >
              📄
            </button>
            <button
              className="action-btn"
              title="New Folder"
              onClick={() => handleNewFolder(getParentId())}
            >
              📁
            </button>
          </div>
        </div>

        <div className="search-box">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Search files..."
          />
        </div>

        <div className="tree-area">
          {search.trim().length > 1 ? (
            searchResults.length === 0 ? (
              <div style={{ padding: "12px", color: "#888", fontSize: "12px" }}>
                No results found.
              </div>
            ) : (
              searchResults.map((node) => (
                <div
                  key={node.id}
                  className={`tree-node ${selectedId === node.id ? "selected" : ""}`}
                  style={{ paddingLeft: "12px" }}
                  onClick={() => {
                    handleSelect(node);
                    setSearch("");
                  }}
                >
                  <span className="icon">{getIcon(node.name, node.type)}</span>
                  <span className="name">{node.name}</span>
                </div>
              ))
            )
          ) : (
            fs.children?.map((child) => (
              <TreeNode
                key={child.id}
                node={child}
                depth={0}
                selectedId={selectedId}
                renamingId={renamingId}
                onSelect={handleSelect}
                handlers={handlers}
              />
            ))
          )}
        </div>
      </div>

      <FileViewer file={selectedFile} onSave={handleSave} />

      {modal && (
        <CreateModal
          type={modal.type}
          onConfirm={handleModalConfirm}
          onCancel={() => setModal(null)}
          error={modalError}
        />
      )}
    </>
  );
}
