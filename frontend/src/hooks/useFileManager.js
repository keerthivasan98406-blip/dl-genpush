import { useState, useRef, useCallback } from 'react'
import {
  getExtensionForLanguage,
  getDefaultFilename,
  getExtensionFromFilename,
  getMonacoLanguageFromExtension,
} from '../utils/fileExtensions'

const FILE_SYSTEM_ACCESS_SUPPORTED =
  typeof window !== 'undefined' && 'showSaveFilePicker' in window

export function useFileManager({ onCodeChange, onLanguageDetected }) {
  const [filename, setFilename]           = useState('untitled.py')
  const [isDirty, setIsDirty]             = useState(false)
  const [fileHandle, setFileHandle]       = useState(null) // File System Access API handle
  const editorContentRef                  = useRef('')

  // Called by editor on every change
  const markDirty = useCallback(() => setIsDirty(true), [])

  // Keep ref in sync with editor content
  const syncContent = useCallback((code) => {
    editorContentRef.current = code
  }, [])

  // ── NEW FILE ──────────────────────────────────────────────────────────────
  const newFile = useCallback((currentCode, languageName, confirmFn) => {
    if (isDirty && currentCode) {
      if (!confirmFn('You have unsaved changes. Create a new file anyway?')) return false
    }
    const newName = getDefaultFilename(languageName)
    setFilename(newName)
    setFileHandle(null)
    setIsDirty(false)
    return true
  }, [isDirty])

  // ── OPEN FILE ─────────────────────────────────────────────────────────────
  const openFile = useCallback(async (currentCode, confirmFn) => {
    if (isDirty && currentCode) {
      if (!confirmFn('You have unsaved changes. Open a file anyway?')) return null
    }

    return new Promise((resolve) => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.py,.java,.c,.cpp,.cs,.js,.ts,.php,.go,.rb,.kt,.rs,.html,.css,.txt,.sh,.lua,.pl,.swift,.scala'

      input.onchange = async (e) => {
        const file = e.target.files[0]
        if (!file) { resolve(null); return }

        try {
          const text = await file.text()
          const ext  = getExtensionFromFilename(file.name)
          const monacoLang = getMonacoLanguageFromExtension(ext)

          setFilename(file.name)
          setFileHandle(null) // browser file input doesn't give writable handle
          setIsDirty(false)

          if (onLanguageDetected) onLanguageDetected(monacoLang, file.name)
          if (onCodeChange)       onCodeChange(text)

          resolve({ content: text, filename: file.name, monacoLang })
        } catch (err) {
          resolve({ error: 'Could not read file: ' + err.message })
        }
      }

      input.oncancel = () => resolve(null)
      input.click()
    })
  }, [isDirty, onCodeChange, onLanguageDetected])

  // ── SAVE (overwrite existing handle or fall back to Save As) ──────────────
  const save = useCallback(async (currentCode, languageName) => {
    if (fileHandle) {
      try {
        const writable = await fileHandle.createWritable()
        await writable.write(currentCode)
        await writable.close()
        setIsDirty(false)
        return { success: true, filename: fileHandle.name }
      } catch (err) {
        if (err.name === 'NotAllowedError') {
          return { error: 'Permission denied. Please use Save As.' }
        }
        return { error: err.message }
      }
    }
    // No handle → Save As
    return saveAs(currentCode, languageName)
  }, [fileHandle])

  // ── SAVE AS ───────────────────────────────────────────────────────────────
  const saveAs = useCallback(async (currentCode, languageName) => {
    if (!FILE_SYSTEM_ACCESS_SUPPORTED) {
      // Fallback: download
      return download(currentCode, languageName)
    }

    const ext          = getExtensionForLanguage(languageName)
    const suggestedName = filename.includes('.') ? filename : `main.${ext}`

    try {
      const handle = await window.showSaveFilePicker({
        suggestedName,
        types: [
          {
            description: 'Source file',
            accept: { 'text/plain': [`.${ext}`] },
          },
        ],
      })

      const writable = await handle.createWritable()
      await writable.write(currentCode)
      await writable.close()

      setFileHandle(handle)
      setFilename(handle.name)
      setIsDirty(false)
      return { success: true, filename: handle.name }
    } catch (err) {
      if (err.name === 'AbortError') return { cancelled: true }
      return { error: err.message }
    }
  }, [filename])

  // ── DOWNLOAD (Blob fallback) ───────────────────────────────────────────────
  const download = useCallback((currentCode, languageName) => {
    const ext  = getExtensionForLanguage(languageName)
    const name = filename.endsWith(`.${ext}`) ? filename : `main.${ext}`
    const blob = new Blob([currentCode], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)

    const a    = document.createElement('a')
    a.href     = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    // Revoke after a moment
    setTimeout(() => URL.revokeObjectURL(url), 5000)
    return { success: true, filename: name, downloaded: true }
  }, [filename])

  return {
    filename,
    setFilename,
    isDirty,
    setIsDirty,
    markDirty,
    syncContent,
    fileHandle,
    newFile,
    openFile,
    save,
    saveAs,
    download,
    fileSystemAccessSupported: FILE_SYSTEM_ACCESS_SUPPORTED,
  }
}
