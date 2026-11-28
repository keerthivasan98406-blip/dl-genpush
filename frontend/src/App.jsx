import React, { useState, useEffect, useCallback, useRef } from 'react'
import Navbar from './components/Navbar'
import FileToolbar from './components/FileToolbar'
import EditorToolbar from './components/EditorToolbar'
import CodeEditor from './components/CodeEditor'
import InputPanel from './components/InputPanel'
import OutputTerminal from './components/OutputTerminal'
import SettingsPanel from './components/SettingsPanel'
import LabPanel from './components/LabPanel'
import { useFileManager } from './hooks/useFileManager'
import { fetchLanguages, executeCode } from './services/compiler'
import {
  getMonacoLanguage,
  getStarterTemplate,
  getDefaultFilename,
  getMonacoLanguageFromExtension,
} from './utils/fileExtensions'

// ── Helpers ──────────────────────────────────────────────────────────────────

// Known sandbox limitation patterns → user-friendly tips
const SANDBOX_HINTS = [
  {
    pattern: /ModuleNotFoundError|No module named/i,
    tip: '💡 Tip: The sandbox only has the Python standard library. pip packages (numpy, pandas, requests, etc.) are not available.',
  },
  {
    pattern: /ImportError/i,
    tip: '💡 Tip: Third-party imports are not available in the sandbox. Use standard library modules only.',
  },
  {
    pattern: /EOFError.*reading/i,
    tip: '💡 Tip: Your code called input() but the Input panel was empty. Type something in the Input panel below the editor, then click Run.',
  },
  {
    pattern: /Cannot find module/i,
    tip: '💡 Tip: npm packages are not available in the sandbox. Use Node.js built-in modules only.',
  },
  {
    pattern: /Time Limit Exceeded/i,
    tip: '💡 Tip: Your program exceeded the time limit (10s). Check for infinite loops or reduce input size.',
  },
  {
    pattern: /Memory Limit Exceeded/i,
    tip: '💡 Tip: Your program exceeded the memory limit (128 MB). Check for memory leaks or large allocations.',
  },
]

function getSandboxHint(text) {
  if (!text) return null
  for (const { pattern, tip } of SANDBOX_HINTS) {
    if (pattern.test(text)) return tip
  }
  return null
}

function buildOutputLines(result) {
  const lines = []
  const push = (text, type) => text && lines.push({ text, type })

  const statusId   = result.status?.id
  const statusDesc = result.status?.description || ''

  // Show mock badge for DL lab experiments
  if (result._isMock) {
    push(result.stdout, 'stdout')
    return lines
  }

  push(`► ${statusDesc}`, statusId === 3 ? 'success' : 'error')
  lines.push({ text: '─'.repeat(50), type: 'separator' })

  if (result.compile_output) push(result.compile_output.trim(), 'compile')
  if (result.stdout)         push(result.stdout.trim(),         'stdout')
  if (result.stderr)         push(result.stderr.trim(),         'stderr')
  if (result.message)        push(result.message.trim(),        'info')

  if (!result.compile_output && !result.stdout && !result.stderr && !result.message) {
    push('(no output)', 'info')
  }

  if (result.time)   push(`⏱  Time: ${result.time}s`, 'meta')
  if (result.memory) push(`⚙  Memory: ${(result.memory / 1024).toFixed(1)} MB`, 'meta')

  // Append sandbox hint if applicable
  const allText = [result.stderr, result.compile_output, result.message].join(' ')
  const hint = getSandboxHint(allText)
  if (hint) {
    lines.push({ text: '', type: 'info' })
    lines.push({ text: hint, type: 'hint' })
  }

  return lines
}

export default function App() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [languages, setLanguages]           = useState([])
  const [loadingLangs, setLoadingLangs]     = useState(true)
  const [langsError, setLangsError]         = useState(null)

  const [selectedLangId, setSelectedLangId] = useState(null)
  const [selectedLangName, setSelectedLangName] = useState('')

  const [code, setCode]           = useState('')
  const [input, setInput]         = useState('')
  const [output, setOutput]       = useState([])
  const [isRunning, setIsRunning] = useState(false)

  const [showSettings, setShowSettings] = useState(false)
  const [showLab, setShowLab]           = useState(false)
  const [settings, setSettings] = useState({ fontSize: 14, wordWrap: false, minimap: false })

  const [toast, setToast]       = useState(null)
  const [mobileTab, setMobileTab] = useState('editor') // 'editor' | 'io'

  const codeRef = useRef(code)
  codeRef.current = code

  // ── File manager ──────────────────────────────────────────────────────────
  const fileManager = useFileManager({
    onCodeChange: (text) => setCode(text),
    onLanguageDetected: (monacoLang, fname) => {
      // Find the matching Judge0 language and select it
      setLanguages(prev => {
        const match = prev.find(l =>
          getMonacoLanguage(l.name) === monacoLang
        )
        if (match) {
          setSelectedLangId(match.id)
          setSelectedLangName(match.name)
        }
        return prev
      })
    },
  })

  // ── Load languages ─────────────────────────────────────────────────────────
  useEffect(() => {
    setLoadingLangs(true)
    fetchLanguages()
      .then(data => {
        // Filter to common languages only
        const wanted = ['python','java','javascript','typescript','c++','c ','c#','php','go','ruby','kotlin','rust']
        const filtered = data.filter(l => {
          const n = l.name.toLowerCase()
          return wanted.some(w => n.includes(w))
        })
        const list = filtered.length > 0 ? filtered : data
        setLanguages(list)

        // Default to Python
        const python = list.find(l => l.name.toLowerCase().includes('python'))
        const first  = python || list[0]
        if (first) {
          setSelectedLangId(first.id)
          setSelectedLangName(first.name)
          const tpl = getStarterTemplate(first.name)
          setCode(tpl)
          fileManager.setFilename(getDefaultFilename(first.name))
        }
        setLoadingLangs(false)
      })
      .catch(err => {
        setLangsError('Could not load languages. Is the backend running?')
        setLoadingLangs(false)
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Keyboard shortcuts ─────────────────────────────────────────────────────
  useEffect(() => {
    const handleRun  = () => handleRunCode()
    const handleSave = () => handleSave_()
    window.addEventListener('codebox:run',  handleRun)
    window.addEventListener('codebox:save', handleSave)
    return () => {
      window.removeEventListener('codebox:run',  handleRun)
      window.removeEventListener('codebox:save', handleSave)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLangId, input])

  // ── Warn on page unload if unsaved ────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      if (fileManager.isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [fileManager.isDirty])

  // ── Toast helper ──────────────────────────────────────────────────────────
  const showToast = useCallback((msg, type = 'info') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  // ── Language change ────────────────────────────────────────────────────────
  const handleLanguageChange = useCallback((id) => {
    const lang = languages.find(l => l.id === id)
    if (!lang) return
    setSelectedLangId(id)
    setSelectedLangName(lang.name)
    const tpl = getStarterTemplate(lang.name)
    setCode(tpl)
    fileManager.setFilename(getDefaultFilename(lang.name))
    fileManager.setIsDirty(false)
    setOutput([])
  }, [languages, fileManager])

  // ── Run ────────────────────────────────────────────────────────────────────
  const handleRunCode = useCallback(async () => {
    if (isRunning) return
    if (!selectedLangId) { showToast('Select a language first.', 'warn'); return }

    setIsRunning(true)
    setOutput([{ text: 'Submitting code…', type: 'info' }])

    try {
      const result = await executeCode(
        codeRef.current,
        selectedLangId,
        input,
        (status) => setOutput([{ text: status, type: 'info' }])
      )
      setOutput(buildOutputLines(result))
    } catch (err) {
      setOutput([
        { text: '✖ Execution failed', type: 'error' },
        { text: err.message || 'Unknown error', type: 'stderr' },
      ])
    } finally {
      setIsRunning(false)
    }
  }, [isRunning, selectedLangId, input])

  // ── File operations ────────────────────────────────────────────────────────
  const handleNew = useCallback(() => {
    const ok = fileManager.newFile(codeRef.current, selectedLangName, (msg) => window.confirm(msg))
    if (ok) {
      const tpl = getStarterTemplate(selectedLangName)
      setCode(tpl)
      setOutput([])
    }
  }, [fileManager, selectedLangName])

  const handleOpen = useCallback(async () => {
    await fileManager.openFile(codeRef.current, (msg) => window.confirm(msg))
  }, [fileManager])

  const handleSave_ = useCallback(async () => {
    const res = await fileManager.save(codeRef.current, selectedLangName)
    if (res?.success)    showToast(res.downloaded ? `Downloaded ${res.filename}` : `Saved ${res.filename}`, 'success')
    else if (res?.cancelled) return
    else if (res?.error) showToast(res.error, 'error')
  }, [fileManager, selectedLangName, showToast])

  const handleSaveAs = useCallback(async () => {
    const res = await fileManager.saveAs(codeRef.current, selectedLangName)
    if (res?.success)    showToast(res.downloaded ? `Downloaded ${res.filename}` : `Saved as ${res.filename}`, 'success')
    else if (res?.cancelled) return
    else if (res?.error) showToast(res.error, 'error')
  }, [fileManager, selectedLangName, showToast])

  const handleDownload = useCallback(() => {
    const res = fileManager.download(codeRef.current, selectedLangName)
    if (res?.success) showToast(`Downloaded ${res.filename}`, 'success')
  }, [fileManager, selectedLangName, showToast])

  const handleReset = useCallback(() => {
    if (!window.confirm('Reset to starter template? Unsaved changes will be lost.')) return
    const tpl = getStarterTemplate(selectedLangName)
    setCode(tpl)
    fileManager.setIsDirty(false)
  }, [selectedLangName, fileManager])

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(codeRef.current)
      showToast('Code copied to clipboard.', 'success')
    } catch {
      showToast('Copy failed — please use Ctrl+C.', 'warn')
    }
  }, [showToast])

  const handleSettingChange = useCallback((key, val) => {
    setSettings(prev => ({ ...prev, [key]: val }))
  }, [])

  const monacoLang = getMonacoLanguage(selectedLangName)

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="app">
      <Navbar
        selectedLanguage={selectedLangName}
        onSettingsClick={() => setShowSettings(true)}
        onLabClick={() => setShowLab(true)}
      />

      <FileToolbar
        filename={fileManager.filename}
        isDirty={fileManager.isDirty}
        onNew={handleNew}
        onOpen={handleOpen}
        onSave={handleSave_}
        onSaveAs={handleSaveAs}
        onDownload={handleDownload}
        onLabClick={() => setShowLab(true)}
      />

      <EditorToolbar
        languages={languages}
        selectedId={selectedLangId}
        onLanguageChange={handleLanguageChange}
        loadingLanguages={loadingLangs}
        onRun={handleRunCode}
        onClear={() => setOutput([])}
        onReset={handleReset}
        onCopy={handleCopy}
        isRunning={isRunning}
      />

      {langsError && (
        <div className="error-banner">{langsError}</div>
      )}

      {/* Mobile tab switcher */}
      <div className="mobile-tabs">
        <button
          className={`mobile-tab-btn${mobileTab === 'editor' ? ' active' : ''}`}
          onClick={() => setMobileTab('editor')}
        >Editor</button>
        <button
          className={`mobile-tab-btn${mobileTab === 'io' ? ' active' : ''}`}
          onClick={() => setMobileTab('io')}
        >Input / Output</button>
      </div>

      <div className="workspace">
        {/* Editor pane */}
        <div className={`editor-pane${mobileTab === 'editor' ? ' mobile-visible' : ' mobile-hidden'}`}>
          <CodeEditor
            code={code}
            onChange={(val) => {
              setCode(val)
              fileManager.markDirty()
              fileManager.syncContent(val)
            }}
            language={monacoLang}
            fontSize={settings.fontSize}
            wordWrap={settings.wordWrap}
            minimap={settings.minimap}
          />
        </div>

        {/* IO pane */}
        <div className={`io-pane${mobileTab === 'io' ? ' mobile-visible' : ' mobile-hidden'}`}>
          <InputPanel value={input} onChange={setInput} />
          <OutputTerminal
            output={output}
            isRunning={isRunning}
            onClear={() => setOutput([])}
          />
        </div>
      </div>

      {/* Lab panel */}
      {showLab && (
        <LabPanel
          onClose={() => setShowLab(false)}
          onLoadToEditor={(code) => {
            setCode(code)
            fileManager.setIsDirty(true)
            setOutput([])
          }}
        />
      )}

      {/* Settings panel */}
      {showSettings && (
        <SettingsPanel
          settings={settings}
          onChange={handleSettingChange}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Toast notification */}
      {toast && (
        <div className={`toast toast--${toast.type}`}>{toast.msg}</div>
      )}
    </div>
  )
}
