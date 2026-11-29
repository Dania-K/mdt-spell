import { useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'

function Practice({ words = [], participants = [] }) {
  const [assignments, setAssignments] = useLocalStorage(
    'mdt-practice-assignments',
    []
  )

  const [title, setTitle] = useState('')
  const [grade, setGrade] = useState('5')
  const [difficulty, setDifficulty] = useState('All')
  const [questionCount, setQuestionCount] = useState('10')

  const [selectedIds, setSelectedIds] = useState(
    participants
      .filter((person) => Number(person.grade) === 5)
      .map((person) => person.id)
  )

  const gradeParticipants = participants.filter(
    (person) => Number(person.grade) === Number(grade)
  )

  const totalQuestions = assignments.reduce(
    (total, assignment) =>
      total + assignment.questionCount * assignment.participantIds.length,
    0
  )

  const assignedStudents = new Set(
    assignments.flatMap((assignment) => assignment.participantIds)
  )

  function changeGrade(newGrade) {
    setGrade(newGrade)

    setSelectedIds(
      participants
        .filter((person) => Number(person.grade) === Number(newGrade))
        .map((person) => person.id)
    )
  }

  function toggleStudent(id) {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((studentId) => studentId !== id)
        : [...previous, id]
    )
  }

  function createAssignment(event) {
    event.preventDefault()

    if (!title.trim()) {
      alert('Please enter an assignment title.')
      return
    }

    if (selectedIds.length === 0) {
      alert('Please select at least one student.')
      return
    }

    const newAssignment = {
      id: Date.now(),
      title: title.trim(),
      grade: Number(grade),
      difficulty,
      questionCount: Number(questionCount),
      participantIds: selectedIds,
      status: 'Active',
      createdAt: new Date().toLocaleDateString()
    }

    setAssignments((previous) => [newAssignment, ...previous])
    setTitle('')
    setQuestionCount('10')
  }

  function deleteAssignment(id) {
    if (!window.confirm('Are you sure you want to delete this assignment?')) {
      return
    }

    setAssignments((previous) =>
      previous.filter((assignment) => assignment.id !== id)
    )
  }

  function toggleAssignmentStatus(id) {
    setAssignments((previous) =>
      previous.map((assignment) =>
        assignment.id === id
          ? {
              ...assignment,
              status: assignment.status === 'Active' ? 'Paused' : 'Active'
            }
          : assignment
      )
    )
  }

  return (
    <div className="participants-page">
      <div className="page-heading">
        <h1>Practice Management</h1>
        <p>Create assignments and monitor student practice.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Assignments</h3>
          <p>{assignments.length}</p>
        </div>

        <div className="stat-card">
          <h3>Questions Assigned</h3>
          <p>{totalQuestions}</p>
        </div>

        <div className="stat-card">
          <h3>Students Assigned</h3>
          <p>{assignedStudents.size}</p>
        </div>

        <div className="stat-card">
          <h3>Active Assignments</h3>
          <p>
            {assignments.filter((item) => item.status === 'Active').length}
          </p>
        </div>
      </div>

      <div className="participant-form practice-setup">
        <h3>Create Practice Assignment</h3>

        <form onSubmit={createAssignment}>
          <div>
            <label>Assignment Title</label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Example: Week 1 Spelling Practice"
            />
          </div>

          <div>
            <label>Grade</label>
            <select
              value={grade}
              onChange={(event) => changeGrade(event.target.value)}
            >
              {Array.from({ length: 12 }, (_, index) => index + 1).map(
                (number) => (
                  <option key={number} value={number}>
                    Grade {number}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label>Difficulty</label>
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              <option>All</option>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </div>

          <div>
            <label>Number of Questions</label>
            <select
              value={questionCount}
              onChange={(event) => setQuestionCount(event.target.value)}
            >
              <option value="5">5 Questions</option>
              <option value="10">10 Questions</option>
              <option value="15">15 Questions</option>
              <option value="20">20 Questions</option>
            </select>
          </div>

          <div className="practice-student-selection">
            <label>Select Students ({selectedIds.length} selected)</label>

            {gradeParticipants.length === 0 ? (
              <p>No participants are registered in this grade.</p>
            ) : (
              <div className="practice-student-list">
                {gradeParticipants.map((person) => (
                  <label key={person.id} className="practice-student-option">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(person.id)}
                      onChange={() => toggleStudent(person.id)}
                    />
                    {person.name}
                  </label>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="add-participant-button"
            disabled={gradeParticipants.length === 0}
          >
            Create Assignment
          </button>
        </form>
      </div>

      <div className="student-section">
        <h2>Practice Assignments</h2>

        {assignments.length === 0 ? (
          <p>No assignments created yet.</p>
        ) : (
          <div className="practice-assignment-list">
            {assignments.map((assignment) => {
              const studentCount = assignment.participantIds.length

              return (
                <div className="practice-assignment-card" key={assignment.id}>
                  <div>
                    <h3>{assignment.title}</h3>
                    <p>
                      Grade {assignment.grade} · {assignment.difficulty} ·{' '}
                      {assignment.questionCount} questions
                    </p>
                    <p>
                      {studentCount} student{studentCount !== 1 ? 's' : ''}{' '}
                      assigned · Created {assignment.createdAt}
                    </p>
                    <span>{assignment.status}</span>
                  </div>

                  <div className="practice-assignment-actions">
                    <button
                      onClick={() => toggleAssignmentStatus(assignment.id)}
                    >
                      {assignment.status === 'Active' ? 'Pause' : 'Resume'}
                    </button>

                    <button onClick={() => deleteAssignment(assignment.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="student-section">
        <h2>Student Practice Activity</h2>
        <p>
          Student question counts and accuracy will appear here once practice
          sessions are connected to assignments.
        </p>
      </div>
    </div>
  )
}

export default Practice