import React from 'react'

// Priority language names we want to show first (matched by inclusion)
const PRIORITY = ['Python', 'Java', 'C++', 'C ', 'C#', 'JavaScript', 'TypeScript', 'Go', 'Ruby', 'PHP', 'Kotlin', 'Rust']

function sortLanguages(langs) {
  return [...langs].sort((a, b) => {
    const aPri = PRIORITY.findIndex(p => a.name.includes(p))
    const bPri = PRIORITY.findIndex(p => b.name.includes(p))
    if (aPri !== -1 && bPri !== -1) return aPri - bPri
    if (aPri !== -1) return -1
    if (bPri !== -1) return 1
    return a.name.localeCompare(b.name)
  })
}

export default function LanguageSelector({ languages, selectedId, onChange, loading }) {
  const sorted = sortLanguages(languages || [])

  return (
    <div className="language-selector-wrap">
      <select
        className="language-select"
        value={selectedId || ''}
        onChange={e => onChange(Number(e.target.value))}
        disabled={loading || !languages?.length}
        aria-label="Select programming language"
      >
        {loading && <option value="">Loading languages…</option>}
        {!loading && !languages?.length && <option value="">No languages available</option>}
        {!loading && sorted.map(lang => (
          <option key={lang.id} value={lang.id}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  )
}
