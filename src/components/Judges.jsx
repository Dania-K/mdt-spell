
import { useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'

function Judges() {
  const [judges, setJudges] = useLocalStorage('mdt-judges', [])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [editingId, setEditingId] = useState(null)

  function handleSubmit(e) {
    e.preventDefault()

    if (!name.trim() || !email.trim()) {
      alert('Please enter the judge name and email.')
      return
    }

    if (judges.some(
      (judge) =>
        judge.email.toLowerCase() === email.trim().toLowerCase() &&
        judge.id !== editingId
    )) {
      alert('A judge with this email already exists.')
      return
    }

    if (editingId) {
      setJudges((current) =>
        current.map((judge) =>
          judge.id === editingId
            ? { ...judge, name: name.trim(), email: email.trim() }
            : judge
        )
      )
    } else {
      const nextNumber = judges.reduce((max, judge) => {
        const number = Number(judge.id.replace('J', ''))
        return Math.max(max, number || 0)
      }, 0) + 1

      setJudges((current) => [
        ...current,
        {
          id: `J${String(nextNumber).padStart(3, '0')}`,
          name: name.trim(),
          email: email.trim()
        }
      ])
    }

    setName('')
    setEmail('')
    setEditingId(null)
  }

  function editJudge(judge) {
    setName(judge.name)
    setEmail(judge.email)
    setEditingId(judge.id)
  }

  function deleteJudge(id) {
    if (!window.confirm('Are you sure you want to delete this judge?')) {
      return
    }

    setJudges((current) =>
      current.filter((judge) => judge.id !== id)
    )
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <h1>Judges</h1>
        <p>Manage judges who oversee spelling bee competitions.</p>
      </div>

      <div className="competition-setup">
        <h2>{editingId ? 'Edit Judge' : 'Add New Judge'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Judge Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter judge name"
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter judge email"
            />
          </div>

          <button type="submit" className="primary-button">
            {editingId ? 'Save Changes' : 'Add Judge'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={() => {
                setName('')
                setEmail('')
                setEditingId(null)
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="competition-setup">
        <h2>Registered Judges ({judges.length})</h2>

        {judges.length === 0 ? (
          <p>No judges have been added yet.</p>
        ) : (
          <div className="registered-participant-list">
            {judges.map((judge) => (
              <div className="competition-participant" key={judge.id}>
                <span className="participant-info">
                  <strong>{judge.name}</strong>
                  <small>{judge.id} · {judge.email}</small>
                </span>

                <div className="judge-actions">
  <button
    className="judge-edit-button"
    onClick={() => editJudge(judge)}
  >
    Edit
  </button>

  <button
    className="judge-delete-button"
    onClick={() => deleteJudge(judge.id)}
  >
    Delete
  </button>
</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Judges
