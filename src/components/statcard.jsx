function StatCard({ title, number, description }) {
  return (
    <div className="stat-card">
      <h3>{title}</h3>
      <h2>{number}</h2>
      <p>{description}</p>
    </div>
  )
}

export default StatCard