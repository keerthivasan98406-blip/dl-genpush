import React from 'react'
import { X } from 'lucide-react'

export default function SettingsPanel({ settings, onChange, onClose }) {
  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-panel" onClick={e => e.stopPropagation()}>
        <div className="settings-header">
          <span>Editor Settings</span>
          <button className="icon-btn" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="settings-body">
          <label className="setting-row">
            <span>Font Size</span>
            <input
              type="number"
              min={10}
              max={28}
              value={settings.fontSize}
              onChange={e => onChange('fontSize', Number(e.target.value))}
              className="setting-input"
            />
          </label>

          <label className="setting-row">
            <span>Word Wrap</span>
            <input
              type="checkbox"
              checked={settings.wordWrap}
              onChange={e => onChange('wordWrap', e.target.checked)}
              className="setting-checkbox"
            />
          </label>

          <label className="setting-row">
            <span>Minimap</span>
            <input
              type="checkbox"
              checked={settings.minimap}
              onChange={e => onChange('minimap', e.target.checked)}
              className="setting-checkbox"
            />
          </label>
        </div>
      </div>
    </div>
  )
}
