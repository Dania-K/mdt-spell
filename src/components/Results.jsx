
import { useState } from 'react'
import useLocalStorage from '../hooks/useLocalStorage'

function Results() {
  const [competitions] = useLocalStorage('mdt-competitions', [])
  const [judges] = useLocalStorage('mdt-judges', [])
  const [selectedId, setSelectedId] = useState('')

  const competition =
    competitions.find((item) => item.id === selectedId) ||
    competitions[0] ||
    null

  const history = competition?.history || []
  const participants = competition?.participants || []

  const judge = judges.find(
    (item) => item.id === competition?.judgeId
  )

  const correctAnswers = history.filter(
    (entry) => entry.result === 'Correct'
  ).length

  const incorrectAnswers = history.filter(
    (entry) => entry.result === 'Incorrect'
  ).length

  if (!competition) {
    return (
      <div className="page-content">
        <div className="page-heading">
          <h1>Competition Results</h1>
          <p>Review competition performance and final results.</p>
        </div>

        <div className="competition-setup">
          <h2>No Competition Found</h2>
          <p>Create a competition and record results to see them here.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <h1>Competition Results</h1>
        <p>Review participant performance and competition history.</p>
      </div>

      <div className="competition-switcher">
        <label>Select Competition</label>
        <select
          value={competition.id}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {competitions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title} — Grade {item.grade}
            </option>
          ))}
        </select>
      </div>

      <div className="competition-setup">
        <h2>{competition.title}</h2>
        <p>Grade {competition.grade}</p>

        <div className="competition-status">
          <strong>Status:</strong>{' '}
          {competition.finished
            ? 'Completed'
            : competition.started
              ? 'In Progress'
              : 'Ready to Start'}
        </div>

        <p>
          <strong>Assigned Judge:</strong>{' '}
          {judge?.name || 'Judge not found'}
        </p>

        {competition.finished && (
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
        )}

        <h3>Performance Summary</h3>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>{participants.length}</h3>
            <p>Participants</p>
          </div>

          <div className="stat-card">
            <h3>{correctAnswers}</h3>
            <p>Correct Answers</p>
          </div>

          <div className="stat-card">
            <h3>{incorrectAnswers}</h3>
            <p>Incorrect Answers</p>
          </div>
        </div>

        <h3>Final Participant Status</h3>

        <div className="registered-participant-list">
          {participants.map((participant) => (
            <div
              className="competition-participant"
              key={participant.id}
            >
              <span className="participant-info">
                <strong>{participant.name}</strong>
                <small>{participant.id}</small>
              </span>

              <span
                className={`competition-participant-status ${
                  participant.status.toLowerCase()
                }`}
              >
                {participant.status}
              </span>
            </div>
          ))}
        </div>

        <h3>Round-by-Round History</h3>

        {history.length === 0 ? (
          <p>No spelling results have been recorded yet.</p>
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
                {history.map((entry, index) => (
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
    </div>
  )
}

export default Results
