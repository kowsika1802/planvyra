
function TaskNotifications({ tasks }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const notifications = tasks
    .map((task) => {
      if (task.status === "Done") {
        return {
          ...task,
          type: "success",
          title: "Task completed",
          message: `"${task.title}" has been completed.`,
        };
      }

      if (task.dueDate) {
        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);

        if (dueDate < today) {
          return {
            ...task,
            type: "danger",
            title: "Overdue task",
            message: `"${task.title}" is past its due date.`,
          };
        }

        if (dueDate.getTime() === today.getTime()) {
          return {
            ...task,
            type: "warning",
            title: "Due today",
            message: `"${task.title}" is due today.`,
          };
        }
      }

      return null;
    })
    .filter(Boolean);

  return (
    <section className="task-notifications">
      <div className="notification-heading">
        <div>
          <h2>Notifications</h2>
          <p>Important updates about your tasks.</p>
        </div>

        <span className="notification-count">
          {notifications.length} Updates
        </span>
      </div>

      {notifications.length === 0 ? (
        <div className="notification-empty">
          <div className="notification-empty-icon">🔔</div>
          <h3>You're all caught up!</h3>
          <p>No important task updates right now.</p>
        </div>
      ) : (
        <div className="notification-list">
          {notifications.map((item) => (
            <div
              className={`notification-item ${item.type}`}
              key={item.id}
            >
              <div className="notification-icon">
                {item.type === "success"
                  ? "✓"
                  : item.type === "danger"
                  ? "!"
                  : "◷"}
              </div>

              <div className="notification-content">
                <h4>{item.title}</h4>
                <p>{item.message}</p>
              </div>

              <span className="notification-tag">
                {item.type === "success"
                  ? "Completed"
                  : item.type === "danger"
                  ? "Overdue"
                  : "Today"}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default TaskNotifications;
