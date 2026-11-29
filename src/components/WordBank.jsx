import useLocalStorage from '../hooks/useLocalStorage'
import { useState } from 'react'


const initialWords = [
  { id: 1, word: 'Apple', grade: 1, difficulty: 'Easy' },
  { id: 2, word: 'Garden', grade: 1, difficulty: 'Easy' },
  { id: 3, word: 'Rabbit', grade: 2, difficulty: 'Easy' },
  { id: 4, word: 'Journey', grade: 2, difficulty: 'Medium' },
  { id: 5, word: 'Whisper', grade: 3, difficulty: 'Medium' },
  { id: 6, word: 'Adventure', grade: 3, difficulty: 'Medium' },
  { id: 7, word: 'Curious', grade: 4, difficulty: 'Medium' },
  { id: 8, word: 'Excellent', grade: 4, difficulty: 'Medium' },
  { id: 9, word: 'Familiar', grade: 5, difficulty: 'Medium' },
  { id: 10, word: 'Government', grade: 5, difficulty: 'Hard' },
  { id: 11, word: 'Necessary', grade: 6, difficulty: 'Hard' },
  { id: 12, word: 'Appreciate', grade: 6, difficulty: 'Medium' },
  { id: 13, word: 'Environment', grade: 7, difficulty: 'Hard' },
  { id: 14, word: 'Consequence', grade: 7, difficulty: 'Hard' },
  { id: 15, word: 'Accommodate', grade: 8, difficulty: 'Hard' },
  { id: 16, word: 'Privilege', grade: 8, difficulty: 'Hard' },
  { id: 17, word: 'Enthusiasm', grade: 9, difficulty: 'Hard' },
  { id: 18, word: 'Miscellaneous', grade: 9, difficulty: 'Hard' },
  { id: 19, word: 'Entrepreneur', grade: 10, difficulty: 'Hard' },
  { id: 20, word: 'Pronunciation', grade: 10, difficulty: 'Hard' },
  { id: 21, word: 'Bureaucracy', grade: 11, difficulty: 'Hard' },
  { id: 22, word: 'Unprecedented', grade: 11, difficulty: 'Hard' },
  { id: 23, word: 'Idiosyncrasy', grade: 12, difficulty: 'Hard' },
  { id: 24, word: 'Metamorphosis', grade: 12, difficulty: 'Hard' },
  { id: 25, word: 'Mountain', grade: 3, difficulty: 'Easy' },
  { id: 26, word: 'Celebrate', grade: 4, difficulty: 'Easy' },
  { id: 27, word: 'Determined', grade: 5, difficulty: 'Medium' },
  { id: 28, word: 'Perspective', grade: 6, difficulty: 'Hard' },
  { id: 29, word: 'Resilience', grade: 8, difficulty: 'Hard' },
  { id: 30, word: 'Transformation', grade: 10, difficulty: 'Hard' }
]

function WordBank() {
  const [words, setWords] = useLocalStorage(
  'mdt-words',
  initialWords
)
  const [importMessage, setImportMessage] = useState('')
  const [isImporting, setIsImporting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [word, setWord] = useState('')
  const [grade, setGrade] = useState('')
  const [difficulty, setDifficulty] = useState('Easy')

  const [search, setSearch] = useState('')
  const [gradeFilter, setGradeFilter] = useState('All')
  const [difficultyFilter, setDifficultyFilter] = useState('All')

  function openAddForm() {
    setEditingId(null)
    setWord('')
    setGrade('')
    setDifficulty('Easy')
    setShowForm(true)
  }

  function openEditForm(item) {
    setEditingId(item.id)
    setWord(item.word)
    setGrade(String(item.grade))
    setDifficulty(item.difficulty)
    setShowForm(true)
  }

  function saveWord(event) {
    event.preventDefault()

    const cleanWord = word.trim()

    if (!cleanWord) {
  alert('Please enter a spelling word.')
  return
}

if (!grade || Number(grade) < 1 || Number(grade) > 12) {
  alert('Please select a valid grade.')
  return
}

if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
  alert('Please select a valid difficulty.')
  return
}

    const duplicate = words.some(
      (item) =>
        item.word.toLowerCase() === cleanWord.toLowerCase() &&
        item.id !== editingId
    )

    if (duplicate) {
      alert('This word already exists in the Word Bank.')
      return
    }

    if (editingId !== null) {
      setWords(words.map((item) =>
        item.id === editingId
          ? { ...item, word: cleanWord, grade: Number(grade), difficulty }
          : item
      ))
    } else {
      const highestId = words.reduce(
  (highest, item) => Math.max(highest, item.id),
  0
)

setWords([...words, {
  id: highestId + 1,
  word: cleanWord,
  grade: Number(grade),
  difficulty
}])
      
    }

    setShowForm(false)
    setEditingId(null)
  }

  function deleteWord(id) {
    if (window.confirm('Delete this word from the Word Bank?')) {
      setWords(words.filter((item) => item.id !== id))
    }
  }

  const filteredWords = words.filter((item) => {
    const matchesSearch = item.word.toLowerCase().includes(search.toLowerCase())
    const matchesGrade = gradeFilter === 'All' || String(item.grade) === gradeFilter
    const matchesDifficulty =
      difficultyFilter === 'All' || item.difficulty === difficultyFilter

    return matchesSearch && matchesGrade && matchesDifficulty
  })
function parseCSV(text) {
  const rows = []
  let row = []
  let value = ''
  let insideQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    const nextChar = text[i + 1]

    if (char === '"' && insideQuotes && nextChar === '"') {
      value += '"'
      i++
    } else if (char === '"') {
      insideQuotes = !insideQuotes
    } else if (char === ',' && !insideQuotes) {
      row.push(value.trim())
      value = ''
    } else if ((char === '\n' || char === '\r') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') i++

      row.push(value.trim())

      if (row.some((cell) => cell !== '')) {
        rows.push(row)
      }

      row = []
      value = ''
    } else {
      value += char
    }
  }

  row.push(value.trim())

  if (row.some((cell) => cell !== '')) {
    rows.push(row)
  }

  if (insideQuotes) {
    throw new Error('CSV contains an unfinished quoted field.')
  }

  return rows
}

function handleCSVImport(event) {
  const file = event.target.files[0]

  if (!file) return

  setIsImporting(true)
  setImportMessage('')

  const reader = new FileReader()

  reader.onload = (e) => {
    try {
      const rows = parseCSV(e.target.result)

      if (rows.length < 2) {
        throw new Error('CSV must contain a header and at least one word.')
      }

      const headers = rows[0].map((header) =>
        header.trim().toLowerCase()
      )

      if (
        !headers.includes('word') ||
        !headers.includes('grade') ||
        !headers.includes('difficulty')
      ) {
        throw new Error('CSV must have word, grade, and difficulty columns.')
      }

      const wordIndex = headers.indexOf('word')
      const gradeIndex = headers.indexOf('grade')
      const difficultyIndex = headers.indexOf('difficulty')

      const existingWords = new Set(
        words.map((item) => item.word.trim().toLowerCase())
      )

      const importedWords = []
      let skipped = 0

      rows.slice(1).forEach((columns) => {
        const newWord = columns[wordIndex]?.trim()
        const newGrade = Number(columns[gradeIndex]?.trim())
        const newDifficulty = columns[difficultyIndex]?.trim()

        if (
          !newWord ||
          !Number.isInteger(newGrade) ||
          newGrade < 1 ||
          newGrade > 12 ||
          !['Easy', 'Medium', 'Hard'].includes(newDifficulty) ||
          existingWords.has(newWord.toLowerCase())
        ) {
          skipped++
          return
        }

        existingWords.add(newWord.toLowerCase())

        importedWords.push({
          id: Date.now() + importedWords.length,
          word: newWord,
          grade: newGrade,
          difficulty: newDifficulty
        })
      })

      setWords((current) => [...current, ...importedWords])

      setImportMessage(
        `Imported ${importedWords.length} words. Skipped ${skipped} invalid or duplicate rows.`
      )
    } catch (error) {
      setImportMessage(error.message)
    }

    setIsImporting(false)
    event.target.value = ''
  }

  reader.onerror = () => {
    setImportMessage('Could not read this file.')
    setIsImporting(false)
    event.target.value = ''
  }

  reader.readAsText(file)
}
  return (
    <div className="wordbank-page">
      <div className="page-heading">
        <h1>Word Bank</h1>
        <p>Build and organize spelling words for your competitions and practice sessions.</p>
      </div>

      <div className="wordbank-toolbar">
  <div>
    <h2>All Words</h2>
    <p>{words.length} words available</p>
  </div>

  <div className="wordbank-import-actions">
    <label className="add-participant-button csv-upload-button">
      {isImporting ? 'Importing...' : 'Import CSV'}
      <input
        type="file"
        accept=".csv"
        onChange={handleCSVImport}
        disabled={isImporting}
        hidden
      />
    </label>

    <button className="add-participant-button" onClick={openAddForm}>
      + Add Word
    </button>
  </div>
</div>

{importMessage && (
  <p className="import-message">{importMessage}</p>
)}

      {showForm && (
        <form className="word-form" onSubmit={saveWord}>
          <h3>{editingId !== null ? 'Edit Word' : 'Add New Word'}</h3>

          <div>
            <label>Spelling Word</label>
            <input
              value={word}
              onChange={(event) => setWord(event.target.value)}
              placeholder="Enter a word"
              required
            />
          </div>

          <div>
            <label>Grade</label>
            <select value={grade} onChange={(event) => setGrade(event.target.value)} required>
              <option value="">Select grade</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((number) => (
                <option key={number} value={number}>Grade {number}</option>
              ))}
            </select>
          </div>

          <div>
            <label>Difficulty</label>
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </div>

          <div className="form-actions">
            <button className="add-participant-button" type="submit">
              {editingId !== null ? 'Save Changes' : 'Save Word'}
            </button>
            <button className="cancel-button" type="button" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="wordbank-filters">
        <input
          placeholder="Search words..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select value={gradeFilter} onChange={(event) => setGradeFilter(event.target.value)}>
          <option value="All">All Grades</option>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((number) => (
            <option key={number} value={String(number)}>Grade {number}</option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(event) => setDifficultyFilter(event.target.value)}
        >
          <option value="All">All Difficulties</option>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
      </div>

      <div className="participants-table">
        <table>
          <thead>
            <tr>
              <th>Word</th>
              <th>Grade</th>
              <th>Difficulty</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredWords.length > 0 ? (
              filteredWords.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.word}</strong></td>
                  <td>Grade {item.grade}</td>
                  <td>
                    <span className={`difficulty-badge ${item.difficulty.toLowerCase()}`}>
                      {item.difficulty}
                    </span>
                  </td>
                  <td>
                    <div className="participant-actions">
                      <button onClick={() => openEditForm(item)}>Edit</button>
                      <button onClick={() => deleteWord(item.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="empty-participants">No words found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default WordBank
