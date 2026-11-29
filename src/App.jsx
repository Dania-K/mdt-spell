
import { useState } from 'react'
import Results from './components/Results'
import useLocalStorage from './hooks/useLocalStorage'
import Sidebar from './components/sidebar'
import StatCard from './components/statcard'
import Header from './components/Header'
import RecentActivity from './components/RecentActivity'
import Analytics from './components/Analytics'
import Participants from './components/Participants'
import WordBank from './components/WordBank'
import StudentPortal from './components/StudentPortal'
import Practice from './components/Practice'
import Competition from './components/Competition'
import Judges from './components/Judges'

import './App.css'

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [currentPage, setCurrentPage] = useLocalStorage(
  'mdt-admin-current-page',
  'Dashboard'
)
  const [currentRole, setCurrentRole] = useLocalStorage(
  'mdt-current-role',
  'admin'
)
  const [activeSession, setActiveSession] = useLocalStorage(
  'mdt-practice-session',
  null
)
const [words] = useLocalStorage('mdt-words', [])
const [participants] = useLocalStorage('mdt-participants', [])
const [competitions] = useLocalStorage('mdt-competitions', [])

const activeCompetitions = competitions.filter(
  item => item.started && !item.finished
).length

  function toggleSidebar() {
    setSidebarCollapsed(!sidebarCollapsed)
  }
function submitPracticeAnswer(answer) {
  setActiveSession((session) => {
    if (!session || session.completed) return session

    const correctAnswer = session.words[session.currentIndex]
    const correct =
      answer.trim().toLowerCase() === correctAnswer.toLowerCase()

    const nextIndex = session.currentIndex + 1

    return {
      ...session,
      currentIndex: nextIndex,
      score: session.score + (correct ? 1 : 0),
      completed: nextIndex >= session.words.length,
      feedback: {
        correct,
        correctAnswer
      }
    }
  })
}
  if (currentRole === 'student') {
  return (
    <StudentPortal
      onBackToAdmin={() => setCurrentRole('admin')}
      words={words}
    />
  )
}

  return (
    <div className="app-layout">
      <Sidebar
        collapsed={sidebarCollapsed}
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />

      <div className="main-area">
        <Header
          onToggleSidebar={toggleSidebar}
          onSwitchRole={() => setCurrentRole('student')}
        />

        <main>
          {currentPage === 'Dashboard' && (
            <>
              <div className="page-heading">
                <h1>Dashboard</h1>
                <p>Overview of your spelling bee management system</p>
              </div>

              <div className="stats-grid">
  <StatCard
    title="Participants"
    number={participants.length}
    description="Registered students"
  />

  <StatCard
    title="Word Bank"
    number={words.length}
    description="Available words"
  />

  <StatCard
    title="Competitions"
    number={competitions.length}
    description="Total competitions"
  />

  <StatCard
    title="Active"
    number={activeCompetitions}
    description="Ongoing competitions"
  />
</div>

              <Analytics />
              <RecentActivity />
            </>
          )}

       {currentPage === 'Practice' && (
  <Practice
    activeSession={activeSession}
    onStartSession={setActiveSession}
    words={words}
    participants={participants}
  />
)}

          {currentPage === 'Word Bank' && <WordBank />}
          {currentPage === 'Participants' && (
  <Participants />
)}
{currentPage === 'Competition' && <Competition />}
{currentPage === 'Results' && <Results />}
{currentPage === 'Judges' && <Judges />}
        </main>
      </div>
    </div>
  )
}

export default App
