import { useState } from "react";

/* ==========================================
   KANBAN BOARD
   - 4 summary boxes on top
   - 3 columns: To Do, In Progress, Completed
   - Buttons move tasks forward (touch friendly)
   - Completed tasks are locked and shown compactly
   ========================================== */

const COMPLETED_PREVIEW = 3;

function parseDate(dateString) {
  if (!dateString) return null;
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(dateString) {
  const date = parseDate(dateString);
  if (!date) return "No due date";

  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function isOverdue(task) {
  const due = parseDate(task.dueDate);
  if (!due || task.status === "Done") return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return due < today;
}

function percentage(part, total) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

function KanbanBoard({
  tasks = [],
  setTasks,
  teamMembers = [],
  isLeader = false,
  canUpdate = false
}) {
  const [showAllCompleted, setShowAllCompleted] = useState(false);

  /* ---------- ACTIONS ---------- */

  function moveTask(task, status) {
    // Only team members can update their own tasks (the leader is view only)
    if (!canUpdate) return;

    // A completed task is final
    if (task.status === "Done") return;

    if (
      status === "Done" &&
      !window.confirm(
        "Mark this task as completed? A completed task cannot be changed again."
      )
    ) {
      return;
    }

    setTasks(
      tasks.map((item) =>
        item.id === task.id
          ? {
              ...item,
              status,
              ...(status === "Done"
                ? { completedAt: new Date().toISOString() }
                : {})
            }
          : item
      )
    );
  }

  function findMember(id) {
    return teamMembers.find((member) => String(member.id) === String(id));
  }

  /* ---------- DATA ---------- */

  const todoTasks = tasks.filter((task) => task.status === "To Do");
  const progressTasks = tasks.filter((task) => task.status === "In Progress");

  // Newest completed first
  const doneTasks = tasks
    .filter((task) => task.status === "Done")
    .sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || ""));

  const shownDoneTasks = showAllCompleted
    ? doneTasks
    : doneTasks.slice(0, COMPLETED_PREVIEW);

  const total = tasks.length;

  const summary = [
    { key: "total", label: "Total Tasks", count: total, note: "All tasks on this board" },
    { key: "todo", label: "To Do", count: todoTasks.length, note: "Waiting to start" },
    { key: "progress", label: "In Progress", count: progressTasks.length, note: "Being worked on" },
    { key: "done", label: "Completed", count: doneTasks.length, note: "Finished and locked" }
  ];

  /* ---------- SMALL PIECES ---------- */

  function Assignee({ task }) {
    const member = findMember(task.assignedTo);

    return (
      <span className="kb-assignee">
        <span className={`kb-avatar ${member ? "" : "unassigned"}`}>
          {member ? member.name.charAt(0).toUpperCase() : "?"}
        </span>
        <span className="kb-assignee-name">
          {member ? member.name : "Unassigned"}
        </span>
      </span>
    );
  }

  function ActiveCard({ task, column }) {
    return (
      <div className="kb-card">
        <h4>{task.title}</h4>

        {task.description && <p>{task.description}</p>}

        <div className="kb-card-meta">
          <span
            className={`tm-priority ${(task.priority || "Medium").toLowerCase()}`}
          >
            {task.priority || "Medium"}
          </span>

          <span className={`kb-due ${isOverdue(task) ? "overdue" : ""}`}>
            {isOverdue(task) ? "Overdue · " : "Due "}
            {formatDate(task.dueDate)}
          </span>
        </div>

        <div className="kb-card-foot">
          {isLeader && <Assignee task={task} />}

          {canUpdate && (
          <div className="kb-actions">
            {column === "todo" && (
              <button
                type="button"
                className="kb-btn kb-btn-start"
                onClick={() => moveTask(task, "In Progress")}
              >
                Start →
              </button>
            )}

            {column === "progress" && (
              <>
                <button
                  type="button"
                  className="kb-btn kb-btn-back"
                  onClick={() => moveTask(task, "To Do")}
                >
                  ← To Do
                </button>

                <button
                  type="button"
                  className="kb-btn kb-btn-complete"
                  onClick={() => moveTask(task, "Done")}
                >
                  ✓ Complete
                </button>
              </>
            )}
          </div>
          )}
        </div>
      </div>
    );
  }

  function CompletedCard({ task }) {
    const member = findMember(task.assignedTo);

    return (
      <div className="kb-card done">
        <h4>
          <span className="kb-check">✓</span>
          {task.title}
        </h4>

        <div className="kb-done-meta">
          {isLeader && member ? `${member.name} · ` : ""}
          Completed
          {task.completedAt
            ? ` on ${new Date(task.completedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short"
              })}`
            : ""}
        </div>
      </div>
    );
  }

  /* ---------- SCREEN ---------- */

  return (
    <div className="kb">

      <div className={`kb-note ${canUpdate ? "member" : ""}`}>
        {canUpdate
          ? "Update the status of your own tasks here. Completed tasks are locked."
          : "View only. Each team member updates the status of their own tasks."}
      </div>

      {/* Four summary boxes */}
      <div className="kb-summary">
        {summary.map((item) => {
          const percent =
            item.key === "total" ? 100 : percentage(item.count, total);

          return (
            <div className={`kb-stat ${item.key}`} key={item.key}>
              <div className="kb-stat-top">
                <span className="kb-stat-label">{item.label}</span>
                <span className="kb-stat-dot" />
              </div>

              <strong>{item.count}</strong>

              <div className="kb-stat-bar">
                <span style={{ width: `${percent}%` }} />
              </div>

              <p className="kb-stat-note">
                {item.key === "total" ? item.note : `${percent}% of all tasks`}
              </p>
            </div>
          );
        })}
      </div>

      {/* Board */}
      <div className="kb-board">

        <div className="kb-column todo">
          <div className="kb-column-head">
            <h3>To Do</h3>
            <span className="kb-count">{todoTasks.length}</span>
          </div>

          {todoTasks.length === 0 ? (
            <div className="kb-empty">Nothing waiting to start</div>
          ) : (
            todoTasks.map((task) => (
              <ActiveCard key={task.id} task={task} column="todo" />
            ))
          )}
        </div>

        <div className="kb-column progress">
          <div className="kb-column-head">
            <h3>In Progress</h3>
            <span className="kb-count">{progressTasks.length}</span>
          </div>

          {progressTasks.length === 0 ? (
            <div className="kb-empty">Nothing in progress</div>
          ) : (
            progressTasks.map((task) => (
              <ActiveCard key={task.id} task={task} column="progress" />
            ))
          )}
        </div>

        <div className="kb-column done">
          <div className="kb-column-head">
            <h3>Completed</h3>
            <span className="kb-count">{doneTasks.length}</span>
          </div>

          {doneTasks.length === 0 ? (
            <div className="kb-empty">No completed tasks yet</div>
          ) : (
            <>
              {shownDoneTasks.map((task) => (
                <CompletedCard key={task.id} task={task} />
              ))}

              {doneTasks.length > COMPLETED_PREVIEW && (
                <button
                  type="button"
                  className="kb-toggle"
                  onClick={() => setShowAllCompleted(!showAllCompleted)}
                >
                  {showAllCompleted
                    ? "Show less"
                    : `Show all ${doneTasks.length} completed`}
                </button>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
}

export default KanbanBoard;