function RecentActivity() {
  return (
    <section className="recent-activity">
      <div className="section-heading">
        <h2>Recent Activity</h2>
        <p>Latest updates from your system</p>
      </div>

      <div className="activity-list">
        <div className="activity-item">
          <div>
            <h4>New participant registered</h4>
            <p>Sarah Ahmed joined Grade 5 competition</p>
          </div>
          <span>Today</span>
        </div>

        <div className="activity-item">
          <div>
            <h4>Practice session completed</h4>
            <p>Grade 4 spelling practice completed</p>
          </div>
          <span>Yesterday</span>
        </div>

        <div className="activity-item">
          <div>
            <h4>Competition created</h4>
            <p>Grade 6 Spelling Bee was created</p>
          </div>
          <span>2 days ago</span>
        </div>
      </div>
    </section>
  )
}

export default RecentActivity