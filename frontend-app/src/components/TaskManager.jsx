import { useState } from "react";

/* ==========================================
   TASK MANAGER
   One job: find and read tasks.
   - Team Leader: create, edit, delete, assign
   - Team Member: view their own tasks only
   Status is shown as a badge. It is changed
   on the Kanban Board, not here.
   ========================================== */

const STATUS_CLASS = {
  "To Do": "todo",
  "In Progress": "progress"
};

function parseDate(dateString) {
  if (!dateString) return null;
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(dateString) {
  const date = parseDate(dateString);
  if (!date) return "No date";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short"
  });
}

function isOverdue(task) {
  const due = parseDate(task.dueDate);
  if (!due || task.status === "Done") return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return due < today;
}

function TaskManager({
  tasks,
  setTasks,
  teamMembers = [],
  assignableMembers,
  isLeader = false,
  onOpenKanban
}) {
  // People the leader can assign tasks to (the leader is not in this list)
  const assignOptions = assignableMembers || teamMembers;

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [category, setCategory] = useState("General");
  const [dueDate, setDueDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  // null = creating a new task, a number = editing that task
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // List controls
  const [sortBy, setSortBy] = useState("dueDate");
  const [search, setSearch] = useState("");

  /* ---------- FORM ---------- */

  function resetForm() {
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setCategory("General");
    setDueDate("");
    setAssignedTo("");
    setEditingId(null);
  }

  function openNewForm() {
    resetForm();
    setShowForm(true);
  }

  function closeForm() {
    resetForm();
    setShowForm(false);
  }

  function openEditForm(task) {
    if (!isLeader) return;

    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority || "Medium");
    setCategory(task.category || "General");
    setDueDate(task.dueDate || "");
    setAssignedTo(task.assignedTo ? String(task.assignedTo) : "");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSubmit(e) {
    e.preventDefault();

    // Extra safety: only the leader can save tasks
    if (!isLeader || !title.trim()) return;

    const details = {
      title: title.trim(),
      description: description.trim(),
      priority,
      category,
      dueDate,
      assignedTo: assignedTo ? Number(assignedTo) : null
    };

    if (editingId !== null) {
      setTasks(
        tasks.map((task) =>
          task.id === editingId ? { ...task, ...details } : task
        )
      );
    } else {
      setTasks([
        ...tasks,
        {
          id: Date.now(),
          status: "To Do",
          createdAt: new Date().toISOString(),
          ...details
        }
      ]);
    }

    closeForm();
  }

  function deleteTask(id) {
    if (!isLeader) return;
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    setTasks(tasks.filter((task) => task.id !== id));
  }

  /* ---------- LIST DATA ---------- */

  function findMember(id) {
    return teamMembers.find((member) => String(member.id) === String(id));
  }

  // Completed tasks leave this list. They live on the Kanban Board.
  const activeTasks = tasks.filter((task) => task.status !== "Done");
  const doneCount = tasks.length - activeTasks.length;

  const visibleTasks = activeTasks.filter((task) =>
    task.title.toLowerCase().includes(search.trim().toLowerCase())
  );

  const sortedTasks = [...visibleTasks].sort((a, b) => {
    if (sortBy === "priority") {
      const order = { High: 1, Medium: 2, Low: 3 };
      return (order[a.priority] || 4) - (order[b.priority] || 4);
    }

    if (sortBy === "dueDate") {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return parseDate(a.dueDate) - parseDate(b.dueDate);
    }

    if (sortBy === "oldest") return a.id - b.id;

    return b.id - a.id;
  });

  function getEmptyMessage() {
    if (tasks.length === 0) {
      return isLeader
        ? {
            icon: "📝",
            title: "No tasks yet",
            text: "Click “+ New Task” to create the first task for this project."
          }
        : {
            icon: "📭",
            title: "No tasks assigned to you",
            text: "Your Team Leader has not assigned you any tasks yet."
          };
    }

    if (search.trim()) {
      return {
        icon: "🔍",
        title: "No matching tasks",
        text: "Try another search term."
      };
    }

    return {
      icon: "🎉",
      title: "All caught up!",
      text: "Every task is completed. You can see them on the Kanban Board."
    };
  }

  const empty = getEmptyMessage();

  /* ---------- SCREEN ---------- */

  return (
    <section className={`tm ${isLeader ? "tm-leader" : "tm-member"}`}>

      {/* Counts + New Task button */}
      <div className="tm-toolbar">
        <div className="tm-count">
          <strong>{activeTasks.length}</strong> active{" "}
          {activeTasks.length === 1 ? "task" : "tasks"}

          {doneCount > 0 && (
            <>
              {" · "}
              {doneCount} completed{" "}
              {onOpenKanban && (
                <button
                  type="button"
                  className="tm-link"
                  onClick={onOpenKanban}
                >
                  View on Kanban Board →
                </button>
              )}
            </>
          )}
        </div>

        {isLeader && (
          <button
            type="button"
            className="tm-primary-btn"
            onClick={showForm ? closeForm : openNewForm}
          >
            {showForm ? "Close" : "+ New Task"}
          </button>
        )}
      </div>

      {/* Create / Edit form - Team Leader only */}
      {isLeader && showForm && (
        <form className="tm-form-card" onSubmit={handleSubmit}>
          <h3>{editingId !== null ? "Edit Task" : "Create a New Task"}</h3>

          <div className="tm-form-grid">

            <div className="tm-field full">
              <label>Task Title *</label>
              <input
                type="text"
                placeholder="e.g. Design the login screen"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="tm-field full">
              <label>Description</label>
              <textarea
                placeholder="Add a short description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="tm-field">
              <label>Assign To</label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                <option value="">Unassigned</option>

                {assignOptions.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="tm-field">
              <label>Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="tm-field">
              <label>Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="tm-field">
              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="General">General</option>
                <option value="Development">Development</option>
                <option value="Design">Design</option>
                <option value="Research">Research</option>
                <option value="Meeting">Meeting</option>
              </select>
            </div>

            <div className="tm-form-actions">
              <button type="submit" className="tm-primary-btn">
                {editingId !== null ? "Save Changes" : "Create Task"}
              </button>

              <button
                type="button"
                className="tm-ghost-btn"
                onClick={closeForm}
              >
                Cancel
              </button>
            </div>

          </div>
        </form>
      )}

      {/* Search + sort */}
      <div className="tm-filters">
        <div className="tm-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="tm-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort tasks"
        >
          <option value="dueDate">Nearest due date</option>
          <option value="priority">Highest priority</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {/* Task table */}
      {sortedTasks.length > 0 ? (
        <div className="tm-table">

          <div className="tm-head">
            <span>Task</span>
            {isLeader && <span>Assigned to</span>}
            <span>Priority</span>
            <span>Due</span>
            <span>Status</span>
            {isLeader && <span className="tm-head-actions">Actions</span>}
          </div>

          {sortedTasks.map((task) => {
            const member = findMember(task.assignedTo);
            const priorityKey = (task.priority || "Medium").toLowerCase();

            return (
              <div className="tm-row" key={task.id}>

                <div className="tm-title-cell">
                  <span className="tm-title">{task.title}</span>

                  {task.description && (
                    <p className="tm-desc">{task.description}</p>
                  )}

                  <span className="tm-category">
                    {task.category || "General"}
                  </span>
                </div>

                {isLeader && (
                  <div>
                    <span className="tm-cell-label">Assigned to</span>

                    <div className="tm-assignee">
                      <span
                        className={`tm-assignee-avatar ${
                          member ? "" : "unassigned"
                        }`}
                      >
                        {member ? member.name.charAt(0).toUpperCase() : "?"}
                      </span>

                      <span className="tm-assignee-name">
                        {member ? member.name : "Unassigned"}
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <span className="tm-cell-label">Priority</span>
                  <span className={`tm-priority ${priorityKey}`}>
                    {task.priority || "Medium"}
                  </span>
                </div>

                <div>
                  <span className="tm-cell-label">Due</span>
                  <span className={`tm-due ${isOverdue(task) ? "overdue" : ""}`}>
                    {formatDate(task.dueDate)}
                    {isOverdue(task) ? " · Overdue" : ""}
                  </span>
                </div>

                <div className="tm-status-cell">
                  <span className="tm-cell-label">Status</span>
                  <span
                    className={`tm-status-badge ${
                      STATUS_CLASS[task.status] || "todo"
                    }`}
                  >
                    {task.status}
                  </span>
                </div>

                {isLeader && (
                  <div className="tm-actions">
                    <button
                      type="button"
                      className="tm-btn tm-btn-edit"
                      onClick={() => openEditForm(task)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="tm-btn tm-btn-delete"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      ) : (
        <div className="tm-empty">
          <div className="tm-empty-icon">{empty.icon}</div>
          <h3>{empty.title}</h3>
          <p>{empty.text}</p>

          {search && (
            <button
              type="button"
              className="tm-ghost-btn"
              onClick={() => setSearch("")}
            >
              Clear search
            </button>
          )}
        </div>
      )}

    </section>
  );
}

export default TaskManager;