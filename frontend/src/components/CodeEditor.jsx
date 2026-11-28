import React, { useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'

const MONACO_THEME = 'codebox-dark'

function defineTheme(monaco) {
  monaco.editor.defineTheme(MONACO_THEME, {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment',     foreground: '4B5563', fontStyle: 'italic' },
      { token: 'keyword',     foreground: '06B6D4', fontStyle: 'bold' },
      { token: 'string',      foreground: '34D399' },
      { token: 'number',      foreground: 'FCD34D' },
      { token: 'type',        foreground: '818CF8' },
      { token: 'function',    foreground: '60A5FA' },
      { token: 'variable',    foreground: 'F8FAFC' },
      { token: 'operator',    foreground: '94A3B8' },
    ],
    colors: {
      'editor.background':              '#0B1220',
      'editor.foreground':              '#F8FAFC',
      'editorLineNumber.foreground':    '#334155',
      'editorLineNumber.activeForeground': '#06B6D4',
      'editor.selectionBackground':     '#1E3A5F',
      'editor.lineHighlightBackground': '#101827',
      'editorCursor.foreground':        '#06B6D4',
      'editor.findMatchBackground':     '#1E3A5F',
      'editorWidget.background':        '#101827',
      'editorSuggestWidget.background': '#101827',
      'editorSuggestWidget.border':     '#253247',
      'input.background':               '#101827',
      'scrollbar.shadow':               '#00000000',
      'scrollbarSlider.background':     '#253247',
      'scrollbarSlider.hoverBackground':'#334155',
    },
  })
}

export default function CodeEditor({
  code,
  onChange,
  language,
  fontSize,
  wordWrap,
  minimap,
  isFullscreen,
  onToggleFullscreen,
}) {
  const editorRef = useRef(null)

  function handleMount(editor, monaco) {
    editorRef.current = editor
    defineTheme(monaco)
    monaco.editor.setTheme(MONACO_THEME)

    // Keyboard shortcut: Ctrl+Enter → run (bubble via custom event)
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => window.dispatchEvent(new CustomEvent('codebox:run'))
    )
    // Ctrl+S → save
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
      () => window.dispatchEvent(new CustomEvent('codebox:save'))
    )
  }

  return (
    <div className={`editor-container${isFullscreen ? ' editor-fullscreen' : ''}`}>
      <Editor
        height="100%"
        language={language || 'plaintext'}
        value={code}
        theme={MONACO_THEME}
        onMount={handleMount}
        onChange={onChange}
        options={{
          fontSize:            fontSize || 14,
          fontFamily:          "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
          fontLigatures:       true,
          lineNumbers:         'on',
          minimap:             { enabled: minimap ?? false },
          wordWrap:            wordWrap ? 'on' : 'off',
          scrollBeyondLastLine:false,
          automaticLayout:     true,
          tabSize:             4,
          insertSpaces:        true,
          autoIndent:          'full',
          formatOnType:        true,
          formatOnPaste:       true,
          bracketPairColorization: { enabled: true },
          matchBrackets:       'always',
          renderWhitespace:    'selection',
          smoothScrolling:     true,
          cursorBlinking:      'smooth',
          cursorSmoothCaretAnimation: 'on',
          suggestOnTriggerCharacters: true,
          quickSuggestions:    true,
          parameterHints:      { enabled: true },
          hover:               { enabled: true },
          scrollbar: {
            verticalScrollbarSize:   8,
            horizontalScrollbarSize: 8,
          },
          padding: { top: 12, bottom: 12 },
        }}
        loading={
          <div className="editor-loading">
            <span>Loading editor…</span>
          </div>
        }
      />
    </div>
  )
}
