
import { useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'

function getRoundDifficulty(round) {
  if (round <= 2) return 'Easy'
  if (round <= 4) return 'Medium'
  return 'Hard'
}
function getNextWord(
  words,
  usedWords,
  grade,
  round,
  difficultyOverride = null
) {
  const difficulty = difficultyOverride || getRoundDifficulty(round)

  const availableWords = words.filter((word) => {
    const correctGrade =
      Math.abs(Number(word.grade) - Number(grade)) <= 2

    const correctDifficulty =
      word.difficulty === difficulty

    const notUsed = !usedWords.includes(
      word.word.toLowerCase()
    )

    return correctGrade && correctDifficulty && notUsed
  })

  if (availableWords.length === 0) return null

  const selectedWord =
    availableWords[Math.floor(Math.random() * availableWords.length)]

  return selectedWord.word
}

function getInitialCompetitions() {
  const saved = localStorage.getItem('mdt-competition')

  if (!saved) return []

  try {
    const oldCompetition = JSON.parse(saved)

    return oldCompetition
      ? [{
          ...oldCompetition,
          id: oldCompetition.id || `C-${Date.now()}`
        }]
      : []
  } catch {
    return []
  }
}

function Competition() {
    const [participants] = useLocalStorage(
  'mdt-participants',
  []
)
  const [difficulty, setDifficulty] = useState('All')
  const [words] = useLocalStorage('mdt-words', [])
  const [title, setTitle] = useState('')
  const [grade, setGrade] = useState('5')
  const [selectedIds, setSelectedIds] = useState(
  () =>
    participants
      .filter((participant) => Number(participant.grade) === 5)
      .map((participant) => participant.id)
)

const [competitions, setCompetitions] = useLocalStorage(
  'mdt-competitions',
  getInitialCompetitions()
)

const [activeCompetitionId, setActiveCompetitionId] = useState(
  () => competitions[0]?.id || null
)

const [showCreateForm, setShowCreateForm] = useState(
  () => competitions.length === 0
)

const competition =
  competitions.find((item) => item.id === activeCompetitionId) || null

function setCompetition(updater) {
  setCompetitions((current) =>
    current.map((item) =>
      item.id === activeCompetitionId
        ? typeof updater === 'function'
          ? updater(item)
          : updater
        : item
    )
  )
}
    const [archive, setArchive] = useLocalStorage('mdt-competition-archive', [])
const [judges] = useLocalStorage('mdt-judges', [])
const [selectedJudge, setSelectedJudge] = useState('')
  function toggleParticipant(id) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((participantId) => participantId !== id)
        : [...current, id]
    )
  }

  
function createCompetition() {
  if (!title.trim()) {
    alert('Please enter a competition title.')
    return
  }

  if (selectedIds.length < 5) {
    alert('Please assign at least five participants.')
    return
  }

  if (!selectedJudge) {
    alert('Please assign a judge to this competition.')
    return
  }

  const newCompetition = {
    id: `C-${Date.now()}`,
    title: title.trim(),
    grade,
    judgeId: selectedJudge,

    rules: {
      elimination: 'One incorrect answer eliminates the participant.',
      championship: 'The final remaining participant receives one additional Hard word. A correct answer declares them the winner.',
      wordRepeats: 'Words cannot repeat within the same competition.'
    },

    participants: participants
      .filter((participant) => selectedIds.includes(participant.id))
      .map((participant) => ({
        ...participant,
        status: 'Active'
      })),

    started: false,
    finished: false,
    currentRound: 1,
    currentIndex: 0,
    currentWord: null,
    usedWords: [],
    history: [],
    winner: null
  }

  setCompetitions((current) => [
    ...current,
    newCompetition
  ])

  setActiveCompetitionId(newCompetition.id)
  setShowCreateForm(false)
}


function startCompetition() {
  const firstWord = getNextWord(
    words,
    [],
    competition.grade,
    1
  )

  if (!firstWord) {
    alert('No Easy words are available for this grade. Please check your Word Bank.')
    return
  }

  setCompetition((current) => ({
    ...current,
    started: true,
    currentWord: firstWord,
    usedWords: [firstWord.toLowerCase()]
  }))
}


function recordResult(correct) {
  setCompetition((current) => {
    if (!current || current.finished || !current.currentWord) {
      return current
    }

    const currentParticipant = current.participants[current.currentIndex]

    const updatedParticipants = current.participants.map((participant) =>
      participant.id === currentParticipant.id && !correct
        ? { ...participant, status: 'Eliminated' }
        : participant
    )

    const newHistory = [
      ...current.history,
      {
        round: current.currentRound,
        participantId: currentParticipant.id,
        participantName: currentParticipant.name,
        word: current.currentWord,
        result: correct ? 'Correct' : 'Incorrect'
      }
    ]

    // Championship round: the final participant gets one extra word.
    if (current.championship) {
      const finalParticipants = updatedParticipants.map((participant) =>
        participant.id === currentParticipant.id
          ? { ...participant, status: correct ? 'Winner' : 'Eliminated' }
          : participant
      )

      const winner = correct
        ? finalParticipants.find(
            (participant) => participant.id === currentParticipant.id
          )
        : null

      return {
        ...current,
        participants: finalParticipants,
        history: newHistory,
        finished: true,
        winner,
        currentWord: null
      }
    }

    const remainingParticipants = updatedParticipants.filter(
      (participant) => participant.status === 'Active'
    )

    if (remainingParticipants.length === 0) {
      return {
        ...current,
        participants: updatedParticipants,
        history: newHistory,
        finished: true,
        winner: null,
        currentWord: null
      }
    }

    const usedWords = [
      ...current.usedWords,
      current.currentWord.toLowerCase()
    ]

    // One participant remains: begin the championship round.
    if (remainingParticipants.length === 1) {
      const finalWord = getNextWord(
  words,
  usedWords,
  current.grade,
  current.currentRound + 1,
  'Hard'
)
      if (!finalWord) {
        alert('The word pool is empty. Add more words before the championship round.')

        return {
          ...current,
          participants: updatedParticipants,
          history: newHistory,
          currentWord: null,
          usedWords
        }
      }

      const finalIndex = updatedParticipants.findIndex(
        (participant) => participant.status === 'Active'
      )

      return {
        ...current,
        participants: updatedParticipants,
        history: newHistory,
        currentIndex: finalIndex,
        currentRound: current.currentRound + 1,
        currentWord: finalWord,
        usedWords: [...usedWords, finalWord.toLowerCase()],
        championship: true
      }
    }

    // Find the next eligible participant.
    const nextIndex = updatedParticipants.findIndex(
      (participant, index) =>
        index > current.currentIndex && participant.status === 'Active'
    )

    const wrappedIndex =
      nextIndex === -1
        ? updatedParticipants.findIndex(
            (participant) => participant.status === 'Active'
          )
        : nextIndex

    const newRound =
      nextIndex === -1
        ? current.currentRound + 1
        : current.currentRound

   const nextWord = getNextWord(
  words,
  usedWords,
  current.grade,
  newRound
)

    if (!nextWord) {
      alert('The competition word pool is empty. Add more words before continuing.')

      return {
        ...current,
        participants: updatedParticipants,
        history: newHistory,
        currentWord: null,
        currentIndex: wrappedIndex,
        currentRound: newRound,
        usedWords
      }
    }

    return {
      ...current,
      participants: updatedParticipants,
      history: newHistory,
      currentIndex: wrappedIndex,
      currentRound: newRound,
      currentWord: nextWord,
      usedWords: [...usedWords, nextWord.toLowerCase()]
    }
  })
}



  function resetCompetition() {
  setActiveCompetitionId(null)
}
function deleteCompetition() {
  if (!competition) return

  const confirmed = window.confirm(
    `Are you sure you want to delete "${competition.title}"?`
  )

  if (!confirmed) return

  const remaining = competitions.filter(
    (item) => item.id !== competition.id
  )

  setCompetitions(remaining)
  setActiveCompetitionId(remaining[0]?.id || null)
  setShowCreateForm(remaining.length === 0)
}

  const currentParticipant = competition?.participants[competition.currentIndex]

  return (
    <div className="page-content">
      <div className="page-heading competition-page-heading">
  <div>
    <h1>Competition Setup</h1>
    <p>Create and manage spelling bee competitions.</p>
  </div>

  <button
    className="add-competition-button"
    onClick={() => {
      setActiveCompetitionId(null)
      setShowCreateForm(true)
    }}
  >
    + Add Competition
  </button>
</div>
{competitions.length > 0 && (
    <div className="competition-switcher">
    <label>Switch Competition</label>

    <select
      value={activeCompetitionId || ''}
      onChange={(e) =>
        setActiveCompetitionId(e.target.value || null)
      }
    >
      <option value="">+ Create New Competition</option>

      {competitions.map((item) => (
        <option key={item.id} value={item.id}>
          {item.title} — Grade {item.grade}
        </option>
      ))}
    </select>
  </div>
)}
      {showCreateForm || !competition ? (
        <div className="competition-setup">
          <h2>Create Competition</h2>

          <div className="form-group">
            <label>Competition Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Example: Fall Spelling Bee 2026"
            />
          </div>

          <div className="form-group">
            <label>Grade Level</label>
            <select
              value={grade}
              onChange={(e) => {
  const newGrade = e.target.value
  setGrade(newGrade)

  setSelectedIds(
    participants
      .filter(
        (participant) =>
          Number(participant.grade) === Number(newGrade)
      )
      .map((participant) => participant.id)
  )
}}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((number) => (
                <option key={number} value={number}>
                  Grade {number}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
  <label>Assign Judge</label>

  <select
    value={selectedJudge}
    onChange={(e) => setSelectedJudge(e.target.value)}
  >
    <option value="">Select a judge</option>

    {judges.map((judge) => (
      <option key={judge.id} value={judge.id}>
        {judge.name}
      </option>
    ))}
  </select>
</div>

          <h3>Assign Participants</h3>
          <p>Select at least five participants.</p>

          <div className="competition-participant-list">
            {participants
  .filter((participant) => Number(participant.grade) === Number(grade))
  .map((participant) => (
              <label
                className="competition-participant"
                key={participant.id}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(participant.id)}
                  onChange={() => toggleParticipant(participant.id)}
                />
                <span>
                  <strong>{participant.name}</strong>
                  <small>
                    {participant.id} · Grade {participant.grade}
                  </small>
                </span>
              </label>
            ))}
          </div>

          <p>
  {selectedIds.filter((id) =>
    participants.some(
      (participant) =>
        participant.id === id &&
        Number(participant.grade) === Number(grade)
    )
  ).length} participants selected
</p>

          <button
            className="primary-button"
            onClick={createCompetition}
          >
            Create Competition
          </button>
        </div>
      ) : (
        <div className="competition-setup">
          <h2>{competition.title}</h2>
          <p>Grade {competition.grade}</p>
<div className="competition-rules">
  <h3>Competition Rules</h3>
  <ul>
    <li>Each participant receives one spelling word per turn.</li>
    <li>An incorrect answer results in elimination.</li>
    <li>Participants take turns in their registered order.</li>
    <li>Used words cannot be repeated within the competition.</li>
    <li>When one participant remains, they enter the championship round.</li>
    <li>The finalist receives one additional Hard word. A correct answer declares them the winner.</li>
  </ul>
</div>
          <div className="competition-status">
            <strong>Status:</strong>{' '}
            {competition.finished
              ? 'Completed'
              : competition.started
                ? 'In Progress'
                : 'Ready to Start'}
          </div>

          <h3>Registered Participants</h3>

         <div className="registered-participant-list">
  {competition.participants.map((participant) => (
    <div
      className="competition-participant"
      key={participant.id}
    >
      <span className="participant-info">
        <strong>{participant.name}</strong>
        <small>{participant.id}</small>
      </span>

      <span
        className={`competition-participant-status ${participant.status.toLowerCase()}`}
      >
        {participant.status}
      </span>
    </div>
  ))}
</div>

          {!competition.started ? (
            <button
              className="primary-button"
              onClick={startCompetition}
            >
              Start Competition
            </button>
          ) : competition.finished ? (
            <div className="competition-winner">
  {competition.winner ? (
    <>
      <h3>Competition Winner</h3>
      <h2>{competition.winner.name}</h2>
      <p>{competition.winner.id}</p>
    </>
  ) : (
    <>
      <h3>Competition Completed</h3>
      <p>No winner was declared.</p>
    </>
  )}
</div>
          ) : competition.currentWord ? (
            <div className="competition-judge">
              <h3>Live Competition</h3>
              <p>
  {competition.championship
    ? 'Championship Round'
    : `Current Round: ${competition.currentRound}`}
</p>
<p>
  Current Difficulty: {' '}
  <strong>
    {getRoundDifficulty(competition.currentRound)}
  </strong>
</p>
              <div className="competition-current-turn">
                <p>Current Participant</p>
                <h2>{currentParticipant?.name}</h2>
                <small>{currentParticipant?.id}</small>
              </div>

              <div className="competition-word">
                <p>Word to Spell</p>
                <h2>{competition.currentWord}</h2>
              </div>

              <div className="judge-actions">
                <button
                  className="judge-button correct-button"
                  onClick={() => recordResult(true)}
                >
                  Correct
                </button>

                <button
                  className="judge-button incorrect-button"
                  onClick={() => recordResult(false)}
                >
                  Incorrect
                </button>
              </div>
            </div>
          ) : (
            <div className="competition-judge">
              <h3>Word pool exhausted</h3>
              <p>Add more competition words before continuing.</p>
            </div>
          )}

          {competition.started && (
            <div className="competition-history">
              <h3>Round Results</h3>

              {competition.history.length === 0 ? (
                <p>No results have been recorded yet.</p>
              ) : (
                <div className="participants-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Round</th>
                        <th>Participant</th>
                        <th>Word</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {competition.history.map((entry, index) => (
                        <tr key={index}>
                          <td>{entry.round}</td>
                          <td>{entry.participantName}</td>
                          <td>{entry.word}</td>
                          <td>{entry.result}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          <div className="competition-actions">
  <button
    className="primary-button"
    onClick={resetCompetition}
  >
    Back to Competition Setup
  </button>

  <button
    className="delete-competition-button"
    onClick={deleteCompetition}
  >
    Delete Competition
  </button>
</div>
        </div>
      )}
    </div>
  )
}

export default Competition
