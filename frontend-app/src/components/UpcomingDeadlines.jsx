
function UpcomingDeadlines({ tasks }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDate = (dateString) => {
    if (!dateString) return null;

    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const getCategory = (task) => {
    if (task.status === "Done") return "Completed";

    const dueDate = getDate(task.dueDate);

    if (!dueDate) return "No deadline";
    if (dueDate < today) return "Overdue";
    if (dueDate.getTime() === today.getTime()) return "Due Today";

    return "Upcoming";
  };

  const categories = [
    { name: "Overdue", icon: "⚠️" },
    { name: "Due Today", icon: "📌" },
    { name: "Upcoming", icon: "📅" },
    { name: "Completed", icon: "✓" },
    { name: "No deadline", icon: "○" }
  ];

  const categoryTasks = categories.map((category) => ({
    ...category,
    tasks: tasks.filter(
      (task) => getCategory(task) === category.name
    )
  }));

  const counts = {
    overdue: categoryTasks[0].tasks.length,
    today: categoryTasks[1].tasks.length,
    upcoming: categoryTasks[2].tasks.length,
    completed: categoryTasks[3].tasks.length
  };

  const formatDate = (dateString) => {
    if (!dateString) return "No due date";

    const date = getDate(dateString);

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="deadlines-container">

      <div className="deadlines-heading">
        <div>
          <h2>Upcoming Deadlines</h2>
          <p>Stay on top of your work and deadlines.</p>
        </div>

        <span className="deadline-total">
          {tasks.length} Total Tasks
        </span>
      </div>

      <div className="deadline-summary">

        <div className="deadline-summary-card overdue-card">
          <span>⚠️ Overdue</span>
          <h3>{counts.overdue}</h3>
          <p>Past due tasks</p>
        </div>

        <div className="deadline-summary-card today-card">
          <span>📌 Due Today</span>
          <h3>{counts.today}</h3>
          <p>Tasks to finish today</p>
        </div>

        <div className="deadline-summary-card upcoming-card">
          <span>📅 Upcoming</span>
          <h3>{counts.upcoming}</h3>
          <p>Future deadlines</p>
        </div>

        <div className="deadline-summary-card completed-card">
          <span>✓ Completed</span>
          <h3>{counts.completed}</h3>
          <p>Finished tasks</p>
        </div>

      </div>

      {tasks.length === 0 ? (
        <div className="deadlines-empty-state">
          <div className="empty-icon">📅</div>
          <h3>No Tasks Yet</h3>
          <p>Your tasks and deadlines will appear here.</p>
        </div>
      ) : (

        <div className="deadline-groups">

          {categoryTasks
            .filter((category) => category.tasks.length > 0)
            .map((category) => (

              <div className="deadline-group" key={category.name}>

                <div className="deadline-group-heading">
                  <h3>
                    <span>{category.icon}</span>
                    {category.name}
                  </h3>

                  <span className="deadline-count">
                    {category.tasks.length}
                  </span>
                </div>

                <div className="deadline-task-list">

                  {category.tasks.map((task) => (

                    <div
                      className="deadline-card"
                      key={task.id ?? task._id}
                    >

                      <div className="deadline-task-info">
                        <strong>{task.title}</strong>

                        <p>
                          Due: {formatDate(task.dueDate)}
                        </p>
                      </div>

                      <div className="deadline-task-meta">

                        <span
                          className={`deadline-priority priority-${(
                            task.priority || "Medium"
                          ).toLowerCase()}`}
                        >
                          {task.priority || "Medium"}
                        </span>

                        <span className="deadline-status">
                          {task.status}
                        </span>

                      </div>

                    </div>

                  ))}

                </div>

              </div>

            ))}

          {categoryTasks[4].tasks.length > 0 && (
            <div className="deadline-no-date-note">
              <strong>No deadline assigned</strong>
              <span>
                {categoryTasks[4].tasks.length} tasks need a due date.
              </span>
            </div>
          )}

        </div>
      )}

    </div>
  );
}

export default UpcomingDeadlines;
