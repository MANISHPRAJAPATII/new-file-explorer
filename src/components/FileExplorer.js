import React, { useState } from "react";
import { fileSystem as initialData } from "../data/fileSystem";
import "./FileExplorer.css";
import { FaFolder, FaFile } from "react-icons/fa";

function FileExplorer() {
  const [fileSystem, setFileSystem] = useState(initialData);
  const [selectedFolder, setSelectedFolder] = useState({ children: fileSystem });
  const [expandedFolders, setExpandedFolders] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  const toggleFolder = (id) => {
    setExpandedFolders((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectFolder = (folder) => {
    setSelectedFolder(folder);
    setSelectedFile(null);
  };

  const selectFile = (file) => {
    setSelectedFile(file);
  };

  const createItem = (type) => {
    const name = prompt(`Enter ${type} name:`);
    if (!name) {
      alert("Name cannot be empty");
      return;
    }

    const newItem = {
      id: Date.now(),
      name,
      type,
      children: type === "folder" ? [] : undefined,
    };

    const addToFolder = (folder) => {
      if (folder === selectedFolder) {
        folder.children.push(newItem);
      } else if (folder.children) {
        folder.children.forEach(addToFolder);
      }
    };

    const newFS = [...fileSystem];
    newFS.forEach(addToFolder);
    setFileSystem(newFS);
  };

  const deleteItem = (item) => {



    if (!window.confirm(`Delete ${item.name}?`)) return;

    const removeFromFolder = (folder) => {
      if (!folder.children) return;
      folder.children = folder.children.filter((c) => c.id !== item.id);
      folder.children.forEach(removeFromFolder);
    };

    const newFS = [...fileSystem];
    newFS.forEach(removeFromFolder);
    setFileSystem(newFS);

    if (selectedFile?.id === item.id) setSelectedFile(null);
    if (selectedFolder?.id === item.id) setSelectedFolder({ children: newFS });
  };

  const renameItem = (item) => {
    const newName = prompt("Enter new name:", item.name);
    if (!newName) {
      alert("Name cannot be empty");
      return;
    }

    const renameInFolder = (folder) => {
      if (!folder.children) return;
      folder.children.forEach((c) => {
        if (c.id === item.id) c.name = newName;
        if (c.children) renameInFolder(c);
      });
    };

    const newFS = [...fileSystem];
    newFS.forEach(renameInFolder);
    setFileSystem(newFS);
  };

  const renderTree = (nodes) => (
    <ul>
      {nodes.map((node) => (
        <li key={node.id}>
          {node.type === "folder" && (
            <>
              <span
                onClick={() => toggleFolder(node.id)}
                style={{ cursor: "pointer", fontWeight: "bold" }}
              >
                {expandedFolders.includes(node.id) ? <FaFolder /> : <FaFolder />} {node.name}
              </span>
              <button onClick={() => selectFolder(node)}>Open</button>
            </>
          )}
          {node.type === "file" && (
            <>
              <span onClick={() => selectFile(node)} style={{ cursor: "pointer" }}>
                <FaFile /> {node.name}
              </span>
            </>
          )}
          <button onClick={() => renameItem(node)}>Rename</button>
          <button onClick={() => deleteItem(node)}>Delete</button>

          {node.children && expandedFolders.includes(node.id) && renderTree(node.children)}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="file-explorer">
      <div className="sidebar">{renderTree(fileSystem)}</div>

      <div className="content">
        <h3>Content Area</h3>
        {selectedFile && (
          <div>
            <h4>Viewing File: {selectedFile.name}</h4>
            <p>File content preview goes here...</p>
          </div>
        )}

        {!selectedFile && selectedFolder?.children && (
          <div>
            <h4>Folder: {selectedFolder.name || "Root"}</h4>
            <button onClick={() => createItem("file")}>New File</button>
            <button onClick={() => createItem("folder")}>New Folder</button>
            <ul>
              {selectedFolder.children.map((item) => (
                <li key={item.id}>
                  {item.type === "folder" ? <FaFolder /> : <FaFile />} {item.name}
                  <button onClick={() => renameItem(item)}>Rename</button>
                  <button onClick={() => deleteItem(item)}>Delete</button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileExplorer;