
function RecentActivity({ tasks }) {
  const recentTasks = [...tasks]
    .sort((a, b) => {
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    })
    .slice(0, 5);

  const getActivity = (task) => {
    if (task.status === "Done") return "Task completed";
    if (task.status === "In Progress") return "Task is in progress";
    return "Task created";
  };

  return (
    <section className="recent-activity">
      <div className="activity-heading">
        <div>
          <h2>Recent Activity</h2>
          <p>Stay updated with your latest task activities.</p>
        </div>
        <span className="activity-live">Latest updates</span>
      </div>

      {recentTasks.length === 0 ? (
        <div className="activity-empty">
          <span>📋</span>
          <h3>No activity yet</h3>
          <p>Your recent task activities will appear here.</p>
        </div>
      ) : (
        <div className="activity-list">
          {recentTasks.map((task) => (
            <div className="activity-item" key={task.id}>
              <div className={`activity-dot ${task.status === "Done" ? "completed" : ""}`}>
                {task.status === "Done" ? "✓" : "•"}
              </div>

              <div className="activity-content">
                <h4>{getActivity(task)}</h4>
                <p>{task.title}</p>
                <span>
                  {task.createdAt
                    ? new Date(task.createdAt).toLocaleString()
                    : "Recently added"}
                </span>
              </div>

              <span className={`activity-status ${task.status.replace(" ", "-").toLowerCase()}`}>
                {task.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default RecentActivity;
