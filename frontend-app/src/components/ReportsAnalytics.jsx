
function ReportsAnalytics({ tasks }) {
  const total = tasks.length;
  const completed = tasks.filter(task => task.status === "Done").length;
  const inProgress = tasks.filter(task => task.status === "In Progress").length;
  const pending = tasks.filter(task => task.status === "To Do").length;

  const completion = total
    ? Math.round((completed / total) * 100)
    : 0;

  const priorities = ["High", "Medium", "Low"];

  return (
    <section className="reports-section" id="reports">
      <div className="reports-heading">
        <div>
          <h2>Reports & Analytics</h2>
          <p>Track your productivity and task performance.</p>
        </div>
        <span className="report-label">Overview</span>
      </div>

      <div className="report-summary-grid">
        <div className="report-summary-card blue">
          <span>Total Tasks</span>
          <h3>{total}</h3>
          <p>All recorded tasks</p>
        </div>

        <div className="report-summary-card green">
          <span>Completed</span>
          <h3>{completed}</h3>
          <p>Successfully finished</p>
        </div>

        <div className="report-summary-card orange">
          <span>In Progress</span>
          <h3>{inProgress}</h3>
          <p>Currently working on</p>
        </div>

        <div className="report-summary-card purple">
          <span>Pending</span>
          <h3>{pending}</h3>
          <p>Waiting to be started</p>
        </div>
      </div>

      <div className="report-details-grid">
        <div className="report-detail-card">
          <h3>Task Completion</h3>
          <p className="report-description">
            Your overall completion progress
          </p>

          <div className="completion-circle" style={{
            background: `conic-gradient(#14B8A6 ${completion}%, #E2E8F0 0)`
          }}>
            <div className="completion-inner">
              <strong>{completion}%</strong>
              <span>Completed</span>
            </div>
          </div>

          <p className="report-note">
            {completed} out of {total} tasks completed
          </p>
        </div>

        <div className="report-detail-card">
          <h3>Priority Distribution</h3>
          <p className="report-description">
            Tasks grouped by priority level
          </p>

          {priorities.map(priority => {
            const count = tasks.filter(
              task => task.priority === priority
            ).length;

            const percentage = total
              ? (count / total) * 100
              : 0;

            return (
              <div className="priority-report" key={priority}>
                <div className="priority-report-heading">
                  <span>{priority} Priority</span>
                  <strong>{count}</strong>
                </div>

                <div className="priority-report-track">
                  <div
                    className={`priority-report-fill ${priority.toLowerCase()}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ReportsAnalytics;
