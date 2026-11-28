import React from 'react'
import { FilePlus, FolderOpen, Save, SaveAll, Download } from 'lucide-react'

export default function FileToolbar({
  filename,
  isDirty,
  onNew,
  onOpen,
  onSave,
  onSaveAs,
  onDownload,
  onLabClick,
}) {
  return (
    <div className="file-toolbar">
      <div className="file-toolbar-actions">
        <button className="toolbar-btn" onClick={onNew} title="New File">
          <FilePlus size={15} />
          <span>New</span>
        </button>

        <button className="toolbar-btn" onClick={onOpen} title="Open File">
          <FolderOpen size={15} />
          <span>Open</span>
        </button>

        <button className="toolbar-btn" onClick={onSave} title="Save (Ctrl+S)">
          <Save size={15} />
          <span>Save</span>
        </button>

        <button className="toolbar-btn" onClick={onSaveAs} title="Save As">
          <SaveAll size={15} />
          <span>Save As</span>
        </button>

        <button className="toolbar-btn" onClick={onDownload} title="Download">
          <Download size={15} />
          <span>Download</span>
        </button>
      </div>

      <div className="file-name-display">
        <button className="lab-inline-btn" onClick={onLabClick} title="Open Lab Programs">
          {filename}
        </button>
        {isDirty && <span className="unsaved-indicator" title="Unsaved changes">●</span>}
      </div>
    </div>
  )
}
