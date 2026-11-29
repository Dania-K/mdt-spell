
import { useState, useEffect } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'
import {
  BookOpen,
  Trophy,
  Target,
  Clock,
  Volume2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Sparkles
} from 'lucide-react'

function StudentPortal({ onBackToAdmin, words = [] }) {
  const [studentName, setStudentName] = useLocalStorage(
  'mdt-student-name',
  ''
)
  const [grade, setGrade] = useState('5')
  const [activeTab, setActiveTab] = useLocalStorage(
  'mdt-student-current-tab',
  'practice'
)
  const [difficulty, setDifficulty] = useState('All')
  const [sessionLength, setSessionLength] = useState('5')
  const [session, setSession] = useLocalStorage(
  'mdt-student-active-session',
  null
)
  const [answer, setAnswer] = useState('')

  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('mdt-student-practice-history')
      ) || []
    } catch {
      return []
    }
  })

  useEffect(() => {
  if (!session || session.completed || session.currentIndex !== 0) return

  const firstWord = session.words[0]

  if ('speechSynthesis' in window && firstWord) {
    const timer = setTimeout(() => {
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(firstWord)
      utterance.rate = 0.8

      window.speechSynthesis.speak(utterance)
    }, 500)

    return () => clearTimeout(timer)
  }
}, [session?.words])

  const studentHistory = history.filter(
    item => item.studentName.toLowerCase() === studentName.trim().toLowerCase()
  )
const totalXP = studentHistory.reduce(
  (total, item) => total + (item.xpEarned || 0),
  0
)

const currentLevel = Math.floor(totalXP / 100) + 1
const xpToNextLevel = 100 - (totalXP % 100)
const levelProgress = totalXP % 100
const totalWordsPracticed = studentHistory.reduce(
  (total, item) => total + item.total,
  0
)

const badges = [
  {
    name: 'First Steps',
    description: 'Complete your first practice session',
    unlocked: studentHistory.length >= 1
  },
  {
    name: 'Perfect Round',
    description: 'Get every word correct in a session',
    unlocked: studentHistory.some(
      item => item.correctCount === item.total && item.total > 0
    )
  },
  {
    name: 'Word Explorer',
    description: 'Practice at least 50 words',
    unlocked: totalWordsPracticed >= 50
  }
]

const leaderboardData = [
  { name: 'Amina Hassan', grade: 5, xp: 980, streak: 12 },
  { name: 'Yusuf Ahmed', grade: 6, xp: 850, streak: 9 },
  { name: 'Maryam Ali', grade: 4, xp: 790, streak: 8 },
  { name: 'Omar Ibrahim', grade: 5, xp: 720, streak: 7 },
  { name: 'Hana Abdi', grade: 6, xp: 650, streak: 6 },
  { name: 'Adam Yusuf', grade: 4, xp: 590, streak: 5 },
  { name: 'Sara Mohamed', grade: 5, xp: 510, streak: 4 },
  { name: 'Bilal Hassan', grade: 7, xp: 430, streak: 3 }
]

  function startSession(event) {
    event.preventDefault()

    if (!studentName.trim()) {
      alert('Please enter your name.')
      return
    }

    const selectedGrade = Number(grade)

    const eligibleWords = words.filter(item => {
      const gradeMatch =
        Number(item.grade) >= Math.max(1, selectedGrade - 2) &&
        Number(item.grade) <= Math.min(12, selectedGrade + 2)

      const difficultyMatch =
        difficulty === 'All' || item.difficulty === difficulty

      return gradeMatch && difficultyMatch
    })

    const count = Number(sessionLength)

    if (eligibleWords.length < count) {
      alert(
        `Only ${eligibleWords.length} words are available for these settings. Choose a different difficulty or shorter session.`
      )
      return
    }

    const shuffled = [...eligibleWords]

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }

    setSession({
  studentName: studentName.trim(),
  grade: selectedGrade,
  difficulty,
  words: shuffled.slice(0, count).map(item => item.word),
  currentIndex: 0,
  score: 0,
  correctCount: 0,
  wrongCount: 0,
  results: [],
  feedback: null,
  completed: false,
  saved: false
})

    setAnswer('')
  }

  function hearWord() {
    if (!session || session.completed) return

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(
        session.words[session.currentIndex]
      )

      utterance.rate = 0.80
      window.speechSynthesis.speak(utterance)
    } else {
      alert('Your browser does not support spoken words.')
    }
  }

  function submitAnswer(event) {
  event.preventDefault()

  if (!answer.trim() || !session || session.feedback) return

  const correctAnswer = session.words[session.currentIndex]
  const correct =
    answer.trim().toLowerCase() === correctAnswer.toLowerCase()

  setSession(previous => ({
    ...previous,
    score: previous.score + (correct ? 1 : 0),
    correctCount: previous.correctCount + (correct ? 1 : 0),
    wrongCount: previous.wrongCount + (correct ? 0 : 1),
    results: [...previous.results, correct],
    feedback: {
      correct,
      correctAnswer
    }
  }))
}

function nextWord() {
  if (!session || !session.feedback) return

  const nextIndex = session.currentIndex + 1

  if (nextIndex >= session.words.length) {
    const missedWords = session.words.filter(
      (word, index) => !session.results[index]
    )

    const completedSession = {
      ...session,
      currentIndex: nextIndex,
      completed: true,
      missedWords,
      saved: true
    }

    setSession(completedSession)

  const xpEarned = (session.correctCount * 10) + 5

const historyEntry = {
  id: Date.now(),
  studentName: session.studentName,
  grade: session.grade,
  difficulty: session.difficulty,
  score: session.score,
  correctCount: session.correctCount,
  wrongCount: session.wrongCount,
  total: session.words.length,
  xpEarned,
  missedWords,
  date: new Date().toLocaleString()
}

    const updatedHistory = [historyEntry, ...history]

    setHistory(updatedHistory)

    localStorage.setItem(
      'mdt-student-practice-history',
      JSON.stringify(updatedHistory)
    )
  } else {
  setSession(previous => ({
    ...previous,
    currentIndex: nextIndex,
    feedback: null
  }))

  setTimeout(() => {
    const nextWord = session.words[nextIndex]

    if ('speechSynthesis' in window && nextWord) {
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(nextWord)
      utterance.rate = 0.8

      window.speechSynthesis.speak(utterance)
    }
  }, 300)
}

  setAnswer('')
}

  function startAnotherSession() {
    setSession(null)
    setAnswer('')
  }
function startMissedWordReview(missedWords) {
  if (!missedWords || missedWords.length === 0) {
    alert('You have no missed words to review!')
    return
  }

  setSession({
    studentName: studentName.trim(),
    grade: Number(grade),
    difficulty: 'Review',
    words: missedWords,
    currentIndex: 0,
    score: 0,
    correctCount: 0,
    wrongCount: 0,
    results: [],
    feedback: null,
    completed: false,
    saved: false,
    isReview: true
  })

  setAnswer('')
  setActiveTab('practice')

}
  return (
    <div className="student-portal">
      <header className="student-topbar">
        <div className="student-brand">
          <BookOpen size={24} />
          <strong>MDT Spell</strong>
          <span>Student Portal</span>
        </div>

        <button onClick={onBackToAdmin}>
          Switch to Admin
        </button>
      </header>

      <main className="student-content">
        <nav className="student-navigation">
  <button
    className={activeTab === 'home' ? 'active' : ''}
    onClick={() => setActiveTab('home')}
  >
    <BookOpen size={18} />
    Home
  </button>

  <button
    className={activeTab === 'practice' ? 'active' : ''}
    onClick={() => setActiveTab('practice')}
  >
    <Target size={18} />
    Practice
  </button>

  <button
    className={activeTab === 'progress' ? 'active' : ''}
    onClick={() => setActiveTab('progress')}
  >
    <Trophy size={18} />
    My Progress
  </button>
<button
  className={activeTab === 'leaderboard' ? 'active' : ''}
  onClick={() => setActiveTab('leaderboard')}
>
  <Trophy size={18} />
  Leaderboard
</button>

  <button
    className={activeTab === 'competitions' ? 'active' : ''}
    onClick={() => setActiveTab('competitions')}
  >
    <Trophy size={18} />
    Competitions
  </button>
</nav>
{activeTab === 'home' && (
  <>
        <div className="game-welcome">
  <div>
    <span className="game-eyebrow">YOUR SPELLING ADVENTURE</span>
    <h1>Hey, {studentName || 'Spelling Star'}! 👋</h1>
    <p>Ready to learn new words and earn rewards?</p>
  </div>

  <div className="level-display">
    <Trophy size={30} />
    <span>LEVEL</span>
    <strong>{currentLevel}</strong>
  </div>
</div>

<div className="student-stats">
  <div className="student-stat-card stat-blue">
    <BookOpen />
    <span>Words Practiced</span>
    <strong>
      {studentHistory.reduce((total, item) => total + item.total, 0)}
    </strong>
  </div>

  <div className="student-stat-card stat-purple">
    <Target />
    <span>Correct Answers</span>
    <strong>
      {studentHistory.reduce((total, item) => total + item.score, 0)}
    </strong>
  </div>

  <div className="student-stat-card stat-orange">
    <Trophy />
    <span>Badges Earned</span>
    <strong>{badges.filter(badge => badge.unlocked).length}</strong>
  </div>

  <div className="student-stat-card stat-xp">
    <span className="xp-star">★</span>
    <span>Total XP</span>
    <strong>{totalXP}</strong>
  </div>
</div>

<div className="xp-progress">
  <div className="xp-progress-label">
    <strong>Level {currentLevel} Progress</strong>
    <span>{levelProgress}/100 XP</span>
  </div>

  <div className="xp-progress-track">
    <div
      className="xp-progress-fill"
      style={{ width: `${levelProgress}%` }}
    />
  </div>

  <p>{xpToNextLevel} XP until your next level!</p>
</div>

<section className="achievement-section">
  <div className="achievement-heading">
    <h2>🏆 My Achievements</h2>
    <span>{badges.filter(badge => badge.unlocked).length}/{badges.length} unlocked</span>
  </div>

  <div className="achievement-grid">
    {badges.map(badge => (
      <div
        key={badge.name}
        className={`achievement-card ${badge.unlocked ? 'unlocked' : 'locked'}`}
      >
        <div className="achievement-icon">
          {badge.unlocked ? '🏅' : '🔒'}
        </div>
        <strong>{badge.name}</strong>
        <p>{badge.description}</p>
        <span>{badge.unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
      </div>
    ))}
  </div>
</section>
  </>
)}


     {activeTab === 'practice' && (
  <section className="student-section">
    <h2>My Practice</h2>

          {!session && (
            <form className="practice-question" onSubmit={startSession}>
              <h3>Start a Practice Session</h3>
              <p>Choose your settings and practice at your own pace.</p>

          

              <label>Grade</label>
              <select
                value={grade}
                onChange={event => setGrade(event.target.value)}
              >
                {Array.from({ length: 12 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    Grade {index + 1}
                  </option>
                ))}
              </select>

              <label>Difficulty</label>
              <select
                value={difficulty}
                onChange={event => setDifficulty(event.target.value)}
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <label>Number of Words</label>
              <select
                value={sessionLength}
                onChange={event => setSessionLength(event.target.value)}
              >
                <option value="5">5 Words</option>
                <option value="10">10 Words</option>
                <option value="15">15 Words</option>
              </select>

              <button
                className="add-participant-button"
                type="submit"
                disabled={!words.length}
              >
                Start Practicing
              </button>

              {!words.length && (
                <p>No words are available. Ask your organizer to add words to the Word Bank.</p>
              )}
            </form>
          )}

          {activeTab === 'practice' && session && !session.completed && (
            <div className="practice-question">
              <div className="practice-session-summary">
  <div className="session-summary-item">
    <span>SESSION GOAL</span>
    <strong>{session.words.length} Words</strong>
  </div>

  <div className="session-summary-item">
    <span>YOUR PROGRESS</span>
    <strong>
      {session.currentIndex + (session.feedback ? 1 : 0)} / {session.words.length}
    </strong>
  </div>

  <div className="session-summary-item xp-summary">
    <span>XP EARNED</span>
    <strong>⭐ {session.correctCount * 10} XP</strong>
  </div>
</div>

<div className="session-progress-track">
  <div
    className="session-progress-fill"
    style={{
      width: `${((session.currentIndex + (session.feedback ? 1 : 0)) / session.words.length) * 100}%`
    }}
  />
</div>
              <div className="word-audio-panel">
  <div className="word-audio-counter">
    WORD {session.currentIndex + 1} OF {session.words.length}
  </div>

  <h3>Listen to the word...</h3>

  <div className="audio-control-row">
    <div className="audio-waveform">
      {Array.from({ length: 15 }, (_, i) => (
        <span key={i}></span>
      ))}
    </div>

    <button
      type="button"
      className="hear-word-button"
      onClick={hearWord}
      aria-label="Hear word again"
      title="Hear word again"
    >
      <Volume2 size={34} />
    </button>

    <div className="audio-waveform">
      {Array.from({ length: 15 }, (_, i) => (
        <span key={i}></span>
      ))}
    </div>
  </div>
</div>

              <form onSubmit={submitAnswer}>
                <input
                  value={answer}
                  onChange={event => setAnswer(event.target.value)}
                  placeholder="Type your spelling..."
                  autoComplete="off"
                  disabled={!!session.feedback}
                  required
                />

                {!session.feedback && (
                  <button
                    className="add-participant-button"
                    type="submit"
                  >
                    Submit Answer
                  </button>
                )}
              </form>

              {session.feedback && (
  <div
    className={`answer-feedback ${
      session.feedback.correct ? 'answer-correct' : 'answer-incorrect'
    }`}
  >
    <div className="feedback-icon">
      {session.feedback.correct ? (
        <CheckCircle2 size={32} />
      ) : (
        <XCircle size={32} />
      )}
    </div>

    <div className="feedback-content">
      <div className="feedback-heading">
        <h3>
          {session.feedback.correct ? 'Excellent work!' : 'Good effort!'}
        </h3>

        {session.feedback.correct && (
          <span className="xp-earned">
            <Sparkles size={15} /> +10 XP
          </span>
        )}
      </div>

      <p>
        {session.feedback.correct
          ? 'You spelled that word correctly. Keep up the great work!'
          : 'That one was a little tricky. Take a look at the correct spelling and keep going!'}
      </p>

      {!session.feedback.correct && (
        <div className="correct-spelling">
          <span>CORRECT SPELLING</span>
          <strong>{session.feedback.correctAnswer}</strong>
        </div>
      )}

      <button
        className="next-word-button"
        type="button"
        onClick={nextWord}
      >
        {session.currentIndex === session.words.length - 1
          ? 'Finish Session'
          : 'Continue to Next Word'}
        <span>→</span>
      </button>
    </div>
  </div>
)}
            </div>
          )}

          {session?.completed && (
  <div className="practice-completion">
    <div className="completion-icon">
      <Trophy size={38} />
    </div>

    <span className="completion-eyebrow">SESSION COMPLETED</span>
    <h2>Great work!</h2>
    <p className="completion-message">
      You've finished your spelling practice. Here's how you did.
    </p>

    <div className="completion-stats">
      <div>
        <strong>{session.score}/{session.words.length}</strong>
        <span>Correct Answers</span>
      </div>

      <div>
        <strong>{session.correctCount * 10 + 5} XP</strong>
        <span>XP Earned</span>
      </div>

      <div>
        <strong>{Math.round((session.score / session.words.length) * 100)}%</strong>
        <span>Accuracy</span>
      </div>
    </div>

    {session.missedWords?.length > 0 && (
      <p className="completion-review">
        You have {session.missedWords.length} words to review. You can practice
        them from My Progress.
      </p>
    )}

    <button
      className="add-participant-button"
      onClick={startAnotherSession}
    >
      <RotateCcw size={17} />
      Practice Again
    </button>
  </div>
)}
        </section>
        )}

        {activeTab === 'progress' && (
  <section className="student-section">
    <h2>My Progress</h2>
<section className="achievement-section">
  <div className="achievement-heading">
    <h2>🏆 My Achievements</h2>
    <span>{badges.filter(badge => badge.unlocked).length}/{badges.length} unlocked</span>
  </div>

  <div className="achievement-grid">
    {badges.map(badge => (
      <div
        key={badge.name}
        className={`achievement-card ${badge.unlocked ? 'unlocked' : 'locked'}`}
      >
        <div className="achievement-icon">
          {badge.unlocked ? '🏅' : '🔒'}
        </div>
        <strong>{badge.name}</strong>
        <p>{badge.description}</p>
        <span>{badge.unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
      </div>
    ))}
  </div>
</section>
          {studentHistory.length === 0 ? (
            <div className="student-empty">
              <Clock size={30} />
              <h3>No practice history yet</h3>
              <p>Complete a practice session to start tracking your progress.</p>
            </div>
          ) : (
            <div className="student-history">
              {studentHistory.map(item => (
                <div className="student-history-item" key={item.id}>
                  <div>
                    <strong>{item.score} / {item.total} correct</strong>
                    <p>
                      Grade {item.grade} · {item.difficulty} · {item.date}
                    </p>
                    {item.missedWords?.length > 0 && (
  <div className="missed-word-review">
    <p>
      <strong>Words to review:</strong>{' '}
      {item.missedWords.join(', ')}
    </p>

    <button
      type="button"
      className="add-participant-button"
      onClick={() => startMissedWordReview(item.missedWords)}
    >
      Practice These Words
    </button>
  </div>
)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        )}
{activeTab === 'leaderboard' && (
  <section className="leaderboard-page">
    <div className="leaderboard-heading">
      <div>
        <span className="leaderboard-eyebrow">MDT SPELL CHAMPIONS</span>
        <h1>Spelling Leaderboard</h1>
        <p>Celebrate progress, practice, and achievement!</p>
      </div>
      <div className="leaderboard-trophy">
        <Trophy size={34} />
      </div>
    </div>

    <div className="leaderboard-demo-label">
      DEMO LEADERBOARD · SAMPLE DATA
    </div>

    <div className="leaderboard-podium">
      {leaderboardData.slice(0, 3).map((student, index) => (
        <div
          key={student.name}
          className={`podium-card podium-rank-${index + 1}`}
        >
          <div className="podium-medal">
            {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
          </div>
          <span className="podium-rank">#{index + 1}</span>
          <h3>{student.name}</h3>
          <p>Grade {student.grade}</p>
          <strong>{student.xp.toLocaleString()} XP</strong>
        </div>
      ))}
    </div>

    <div className="leaderboard-table-section">
      <div className="leaderboard-table-heading">
        <div>
          <h2>All Rankings</h2>
          <p>Top spelling stars ranked by experience points</p>
        </div>
        <span>8 STUDENTS</span>
      </div>

      <div className="leaderboard-table">
        <div className="leaderboard-table-header">
          <span>RANK</span>
          <span>STUDENT</span>
          <span>GRADE</span>
          <span>STREAK</span>
          <span>TOTAL XP</span>
        </div>

        {leaderboardData.map((student, index) => (
          <div className="leaderboard-row" key={student.name}>
            <strong className="leaderboard-rank">
              {index + 1 < 4
                ? ['🥇', '🥈', '🥉'][index]
                : `#${index + 1}`}
            </strong>
            <strong>{student.name}</strong>
            <span>Grade {student.grade}</span>
            <span>🔥 {student.streak} days</span>
            <strong className="leaderboard-xp">
              {student.xp.toLocaleString()} XP
            </strong>
          </div>
        ))}
      </div>
    </div>
  </section>
)}
        {activeTab === 'competitions' && (
  <section className="student-section">
    <h2>My Competitions</h2>

          <div className="student-empty">
            <Clock size={30} />
            <h3>Competition Information</h3>
            <p>
              Competition details will appear here when you are registered
              for an upcoming competition.
            </p>
          </div>
        </section>
        )}
      </main>
    </div>
  )
}

export default StudentPortal
