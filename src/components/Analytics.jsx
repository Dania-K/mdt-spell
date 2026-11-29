
import useLocalStorage from '../hooks/useLocalStorage'

function Analytics() {
  const [competitions] = useLocalStorage('mdt-competitions', [])
  const [participants] = useLocalStorage('mdt-participants', [])

  const ongoing = competitions.filter(
    item => item.started && !item.finished
  ).length

  const completed = competitions.filter(
    item => item.finished
  ).length

  const upcoming = competitions.filter(
    item => !item.started && !item.finished
  ).length

  const gradeCounts = Array.from({ length: 12 }, (_, index) => {
    const grade = index + 1

    return {
      grade,
      count: participants.filter(
        participant => Number(participant.grade) === grade
      ).length
    }
  })

  const maxCount = Math.max(
    ...gradeCounts.map(item => item.count),
    1
  )

  return (
    <section className="analytics-grid">

      <div className="analytics-card">
        <div className="analytics-heading">
          <div>
            <h2>Competition Overview</h2>
            <p>Current competition status breakdown</p>
          </div>
        </div>

        <div className="competition-stats">
          <div className="competition-stat">
            <span className="status-dot ongoing"></span>
            <span>Ongoing</span>
            <strong>{ongoing}</strong>
          </div>

          <div className="competition-stat">
            <span className="status-dot completed"></span>
            <span>Completed</span>
            <strong>{completed}</strong>
          </div>

          <div className="competition-stat">
            <span className="status-dot upcoming"></span>
            <span>Upcoming</span>
            <strong>{upcoming}</strong>
          </div>
        </div>

        {competitions.length === 0 && (
          <p>No competitions have been created yet.</p>
        )}
      </div>

      <div className="analytics-card">
        <div className="analytics-heading">
          <div>
            <h2>Participants by Grade</h2>
            <p>Current participant distribution</p>
          </div>
        </div>

        {participants.length === 0 ? (
          <p>No participants have been added yet.</p>
        ) : (
          <div className="progress-chart">
            {gradeCounts.map(item => (
              <div className="chart-bar" key={item.grade}>
                <div
                  className="bar"
                  style={{
                    height: `${Math.max(
                      (item.count / maxCount) * 100,
                      item.count > 0 ? 8 : 0
                    )}%`
                  }}
                  title={`${item.count} participants`}
                ></div>

                <span>{item.grade}</span>
              </div>
            ))}
          </div>
        )}

        <p className="analytics-chart-caption">
        </p>
      </div>

    </section>
  )
}

export default Analytics
