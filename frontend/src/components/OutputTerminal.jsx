import React, { useEffect, useRef } from 'react'
import { Monitor, Trash2 } from 'lucide-react'

export default function OutputTerminal({ output, isRunning, onClear }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [output])

  const lines = output || []

  // Expand any line that contains \n into multiple lines
  const expanded = []
  for (const line of lines) {
    if (line.type === 'separator') {
      expanded.push(line)
      continue
    }
    const text = line.text || ''
    const parts = text.split('\n')
    for (let i = 0; i < parts.length; i++) {
      expanded.push({ text: parts[i], type: line.type })
    }
  }

  return (
    <div className="output-terminal">
      <div className="panel-header">
        <Monitor size={14} />
        <span>Output</span>
        {isRunning && <span className="running-badge">● Running</span>}
        <button
          className="icon-btn panel-clear-btn"
          onClick={onClear}
          title="Clear Output"
        >
          <Trash2 size={13} />
        </button>
      </div>

      <div className="terminal-body">
        {expanded.length === 0 && !isRunning && (
          <span className="terminal-placeholder">Run your code to see output here…</span>
        )}

        {expanded.map((line, i) => (
          <div key={i} className={`terminal-line terminal-line--${line.type || 'info'}`}>
            {line.type === 'separator'
              ? <span className="terminal-separator">{line.text}</span>
              : <span className="terminal-text">{line.text}</span>
            }
          </div>
        ))}

        {isRunning && (
          <div className="terminal-line terminal-line--info">
            <span className="terminal-spinner">⠸</span>
            <span className="terminal-text"> Executing…</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}
