import React from 'react'
import { Play, Trash2, RotateCcw, Copy, Maximize2 } from 'lucide-react'
import LanguageSelector from './LanguageSelector'

export default function EditorToolbar({
  languages,
  selectedId,
  onLanguageChange,
  loadingLanguages,
  onRun,
  onClear,
  onReset,
  onCopy,
  onFullscreen,
  isRunning,
}) {
  return (
    <div className="editor-toolbar">
      <div className="editor-toolbar-left">
        <LanguageSelector
          languages={languages}
          selectedId={selectedId}
          onChange={onLanguageChange}
          loading={loadingLanguages}
        />
      </div>

      <div className="editor-toolbar-right">
        <button
          className="run-btn"
          onClick={onRun}
          disabled={isRunning}
          title="Run Code (Ctrl+Enter)"
        >
          <Play size={15} />
          <span>{isRunning ? 'Running…' : 'Run'}</span>
        </button>

        <button className="toolbar-btn" onClick={onCopy} title="Copy Code">
          <Copy size={15} />
          <span className="btn-label-desktop">Copy</span>
        </button>

        <button className="toolbar-btn" onClick={onReset} title="Reset to starter template">
          <RotateCcw size={15} />
          <span className="btn-label-desktop">Reset</span>
        </button>

        <button className="toolbar-btn" onClick={onClear} title="Clear Output">
          <Trash2 size={15} />
          <span className="btn-label-desktop">Clear</span>
        </button>

        <button className="icon-btn" onClick={onFullscreen} title="Fullscreen Editor">
          <Maximize2 size={15} />
        </button>
      </div>
    </div>
  )
}
