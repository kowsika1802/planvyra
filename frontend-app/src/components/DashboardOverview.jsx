/* ==========================================
   DASHBOARD OVERVIEW
   One component, two versions:
   - Team Leader: whole project
   - Team Member: personal work + team overview
   ========================================== */

function parseDate(dateString) {
  if (!dateString) return null;
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function daysUntil(dateString) {
  const due = parseDate(dateString);
  if (!due) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Math.round((due - today) / 86400000);
}

function dueLabel(days) {
  if (days < 0) return `Overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

function dueClass(days) {
  if (days < 0) return "due-overdue";
  if (days <= 2) return "due-soon";
  return "due-later";
}

function percentage(done, total) {
  return total > 0 ? Math.round((done / total) * 100) : 0;
}

function DashboardOverview({
  isLeader,
  allTasks = [],
  myTasks = [],
  teamMembers = [],
  currentUserId,
  onNavigate
}) {
  // Leader sees the whole project, member sees personal numbers
  const scopeTasks = isLeader ? allTasks : myTasks;

  const total = scopeTasks.length;
  const completed = scopeTasks.filter((task) => task.status === "Done").length;
  const pending = total - completed;
  const progress = percentage(completed, total);

  const projectCompleted = allTasks.filter((task) => task.status === "Done").length;
  const projectProgress = percentage(projectCompleted, allTasks.length);

  const upcoming = scopeTasks
    .filter((task) => task.status !== "Done" && task.dueDate)
    .sort((a, b) => parseDate(a.dueDate) - parseDate(b.dueDate))
    .slice(0, 4);

  const teamProgress = teamMembers.map((member) => {
    const memberTasks = allTasks.filter(
      (task) => String(task.assignedTo) === String(member.id)
    );
    const done = memberTasks.filter((task) => task.status === "Done").length;

    return {
      ...member,
      total: memberTasks.length,
      done,
      percent: percentage(done, memberTasks.length)
    };
  });

  return (
    <>
      {/* Number cards */}
      <section className={`stats ${isLeader ? "stats-4" : ""}`}>
        <div className="stat-card">
          <span className="stat-label">TOTAL TASKS</span>
          <h2>{total}</h2>
          <p>{isLeader ? "All project tasks" : "Assigned to you"}</p>
        </div>

        <div className="stat-card completed-stat">
          <span className="stat-label">COMPLETED</span>
          <h2>{completed}</h2>
          <p>Successfully finished</p>
        </div>

        <div className="stat-card pending-stat">
          <span className="stat-label">PENDING</span>
          <h2>{pending}</h2>
          <p>Tasks in progress or to do</p>
        </div>

        {isLeader && (
          <div className="stat-card">
            <span className="stat-label">TEAM SIZE</span>
            <h2>{teamMembers.length}</h2>
            <p>People in this project</p>
          </div>
        )}
      </section>

      {/* Progress */}
      <div className="overview-card">
        <div className="overview-card-heading">
          <div>
            <h3>{isLeader ? "Overall Project Progress" : "My Progress"}</h3>
            <p>
              {completed} of {total} tasks completed
            </p>
          </div>
        </div>

        <div className="progress-summary">
          <strong>{progress}%</strong>
          <span>{isLeader ? "of the project is done" : "of your tasks are done"}</span>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Team + Deadlines */}
      <div className="overview-grid">

        <div className="overview-card">
          <div className="overview-card-heading">
            <div>
              <h3>{isLeader ? "Team Member Progress" : "Team Overview"}</h3>
              <p>
                {teamMembers.length} members · Project {projectProgress}% complete
              </p>
            </div>

            <button
              type="button"
              className="link-button"
              onClick={() => onNavigate("team")}
            >
              View team
            </button>
          </div>

          {teamProgress.map((member) => (
            <div className="team-progress-row" key={member.id}>
              <div className="team-progress-avatar">
                {member.name.charAt(0).toUpperCase()}
              </div>

              <div className="team-progress-info">
                <div className="team-progress-top">
                  <strong>
                    {member.name}
                    {String(member.id) === String(currentUserId) ? " (You)" : ""}
                  </strong>
                  <span>
                    {member.done}/{member.total} tasks
                  </span>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${member.percent}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="overview-card">
          <div className="overview-card-heading">
            <div>
              <h3>Upcoming Deadlines</h3>
              <p>{isLeader ? "Next project deadlines" : "Your next deadlines"}</p>
            </div>

            <button
              type="button"
              className="link-button"
              onClick={() => onNavigate("calendar")}
            >
              View calendar
            </button>
          </div>

          {upcoming.length === 0 ? (
            <div className="overview-empty">🎉 No upcoming deadlines.</div>
          ) : (
            upcoming.map((task) => {
              const days = daysUntil(task.dueDate);

              return (
                <div className="overview-deadline" key={task.id}>
                  <div className="overview-deadline-info">
                    <strong>{task.title}</strong>
                    <span>{task.priority} priority</span>
                  </div>

                  <span className={`due-pill ${dueClass(days)}`}>
                    {dueLabel(days)}
                  </span>
                </div>
              );
            })
          )}
        </div>

      </div>
    </>
  );
}

export default DashboardOverview;