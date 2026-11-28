import React from 'react'
import { Code2, Settings } from 'lucide-react'

export default function Navbar({ selectedLanguage, onSettingsClick, onLabClick }) {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <Code2 size={22} className="navbar-logo-icon" />
        <span className="navbar-brand">CodeBox</span>
        {selectedLanguage && (
          <span className="navbar-lang-badge">{selectedLanguage}</span>
        )}
      </div>
      <div className="navbar-right">
        <button className="icon-btn" title="Settings" onClick={onSettingsClick}>
          <Settings size={18} />
        </button>
      </div>
    </nav>
  )
}
