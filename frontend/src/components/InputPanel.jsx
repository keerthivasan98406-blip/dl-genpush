import React from 'react'
import { Terminal } from 'lucide-react'

export default function InputPanel({ value, onChange }) {
  return (
    <div className="input-panel">
      <div className="panel-header">
        <Terminal size={14} />
        <span>Program Input (stdin)</span>
      </div>
      <textarea
        className="input-textarea"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Enter program input here…&#10;Each line = one input"
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
      />
    </div>
  )
}
