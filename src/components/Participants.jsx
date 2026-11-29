
import { useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'

const initialParticipants = [
  { id: 'P001', name: 'Amina Hassan', grade: 5, status: 'Registered' },
  { id: 'P002', name: 'Yusuf Ahmed', grade: 6, status: 'Registered' },
  { id: 'P003', name: 'Maryam Ali', grade: 4, status: 'Registered' },
  { id: 'P004', name: 'Omar Ibrahim', grade: 7, status: 'Registered' }
]

function Participants() {
  const [participants, setParticipants] = useLocalStorage(
  'mdt-participants',
  initialParticipants
)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [grade, setGrade] = useState('')
  const [status, setStatus] = useState('Registered')
  const [editingId, setEditingId] = useState(null)

  const [search, setSearch] = useState('')
  const [gradeFilter, setGradeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')


  function resetForm() {
    setName('')
    setGrade('')
    setStatus('Registered')
    setEditingId(null)
    setShowForm(false)
  }

  function addParticipant(event) {
    event.preventDefault()

    if (!name.trim()) {
  alert('Please enter the participant’s name.')
  return
}
const duplicateName = participants.some(
  participant =>
    participant.name.trim().toLowerCase() === name.trim().toLowerCase() &&
    participant.id !== editingId
)

if (duplicateName) {
  alert('A participant with this name already exists.')
  return
}

if (!grade || Number(grade) < 1 || Number(grade) > 12) {
  alert('Please select a valid grade.')
  return
}

    if (editingId) {
      setParticipants(current =>
        current.map(participant =>
          participant.id === editingId
            ? {
                ...participant,
                name: name.trim(),
                grade: Number(grade),
                status
              }
            : participant
        )
      )
    } else {
  const highestId = participants.reduce((highest, participant) => {
    const number = Number(participant.id.replace('P', ''))
    return Number.isNaN(number) ? highest : Math.max(highest, number)
  }, 0)

  const newParticipant = {
    id: `P${String(highestId + 1).padStart(3, '0')}`,
    name: name.trim(),
    grade: Number(grade),
    status: 'Registered'
  }

  setParticipants(current => [...current, newParticipant])
}

    resetForm()
  }

  function editParticipant(participant) {
    setName(participant.name)
    setGrade(String(participant.grade))
    setStatus(participant.status)
    setEditingId(participant.id)
    setShowForm(true)
  }

  function deleteParticipant(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this participant?'
    )

    if (!confirmed) return

    setParticipants(current =>
      current.filter(participant => participant.id !== id)
    )
  }

  const filteredParticipants = participants.filter(participant => {
    const matchesSearch =
      participant.name.toLowerCase().includes(search.toLowerCase()) ||
      participant.id.toLowerCase().includes(search.toLowerCase())

    const matchesGrade =
      gradeFilter === 'All' ||
      participant.grade === Number(gradeFilter)

    const matchesStatus =
      statusFilter === 'All' ||
      participant.status === statusFilter

    return matchesSearch && matchesGrade && matchesStatus
  })

  return (
    <div className="participants-page">
      <div className="page-heading">
        <h1>Participants</h1>
        <p>Manage and organize your spelling bee participants.</p>
      </div>

      <div className="participants-toolbar">
        <div>
          <h2>All Participants</h2>
          <p>{filteredParticipants.length} of {participants.length} participants</p>
        </div>

        <button
          className="add-participant-button"
          onClick={() => {
            if (showForm) {
              resetForm()
            } else {
              resetForm()
              setShowForm(true)
            }
          }}
        >
          + Add Participant
        </button>
      </div>

      {showForm && (
        <form className="participant-form" onSubmit={addParticipant}>
          <div>
            <label>Full Name</label>
            <input
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="Enter participant name"
              required
            />
          </div>

          <div>
            <label>Grade</label>
            <select
              value={grade}
              onChange={event => setGrade(event.target.value)}
              required
            >
              <option value="">Select grade</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(number => (
                <option key={number} value={number}>
                  Grade {number}
                </option>
              ))}
            </select>
          </div>

          {editingId && (
            <div>
              <label>Status</label>
              <select
                value={status}
                onChange={event => setStatus(event.target.value)}
              >
                <option>Registered</option>
                <option>Active</option>
                <option>Eliminated</option>
                <option>Winner</option>
              </select>
            </div>
          )}

          <button type="submit" className="add-participant-button">
            {editingId ? 'Save Changes' : 'Save Participant'}
          </button>

          <button
            type="button"
            className="cancel-participant-button"
            onClick={resetForm}
          >
            Cancel
          </button>
        </form>
      )}

      {/* Search and filters */}
      <div className="participant-controls">
        <input
          type="text"
          placeholder="Search by name or ID..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <select
          value={gradeFilter}
          onChange={event => setGradeFilter(event.target.value)}
        >
          <option value="All">All Grades</option>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(number => (
            <option key={number} value={number}>
              Grade {number}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Registered">Registered</option>
          <option value="Active">Active</option>
          <option value="Eliminated">Eliminated</option>
          <option value="Winner">Winner</option>
        </select>
      </div>

      <div className="participants-table">
        <table>
          <thead>
            <tr>
              <th>Participant</th>
              <th>Participant ID</th>
              <th>Grade</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredParticipants.length > 0 ? (
              filteredParticipants.map(participant => (
                <tr key={participant.id}>
                  <td>{participant.name}</td>
                  <td>{participant.id}</td>
                  <td>{participant.grade}</td>
                  <td>
                    <span className={`participant-status ${participant.status.toLowerCase()}`}>
                      {participant.status}
                    </span>
                  </td>
                  <td>
                    <div className="participant-row-actions">
                      <button
                        type="button"
                        onClick={() => editParticipant(participant)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteParticipant(participant.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="no-participants">
                  No participants found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Participants
