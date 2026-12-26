import { useState } from "react";

/* ==========================================
   TEAM MEMBERS PAGE
   - Top: a card for every member with progress
   - Below: the selected member's profile, numbers
     and tasks grouped as To Do / In Progress / Completed
   ========================================== */

const AVATAR_COLORS = [
  "#2563EB",
  "#14B8A6",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#F97316"
];

// Gives every person the same colour every time
function avatarColor(id) {
  const total = String(id)
    .split("")
    .reduce((sum, character) => sum + character.charCodeAt(0), 0);

  return AVATAR_COLORS[total % AVATAR_COLORS.length];
}

function statusClass(status) {
  if (status === "Active") return "online";
  if (status === "Invited") return "invited";
  return "away";
}

function percentage(done, total) {
  return total > 0 ? Math.round((done / total) * 100) : 0;
}

function TeamMembers({ members = [], tasks = [], currentUserId }) {
  const [selectedId, setSelectedId] = useState(null);

  // First member is shown by default, so the page is never empty
  const selected =
    members.find((member) => String(member.id) === String(selectedId)) ||
    members[0];

  if (!selected) {
    return (
      <div className="tp-empty-page">
        <h3>No team members yet</h3>
        <p>Invite people to this project to see them here.</p>
      </div>
    );
  }

  function tasksOf(member) {
    return tasks.filter(
      (task) => String(task.assignedTo) === String(member.id)
    );
  }

  const memberTasks = tasksOf(selected);
  const todoTasks = memberTasks.filter((task) => task.status === "To Do");
  const progressTasks = memberTasks.filter((task) => task.status === "In Progress");
  const doneTasks = memberTasks.filter((task) => task.status === "Done");
  const progress = percentage(doneTasks.length, memberTasks.length);

  const isYou = (member) => String(member.id) === String(currentUserId);

  return (
    <div className="tp">

      {/* All members */}
      <div className="tp-grid">
        {members.map((member) => {
          const list = tasksOf(member);
          const done = list.filter((task) => task.status === "Done").length;

          return (
            <button
              key={member.id}
              type="button"
              className={`tp-card ${
                String(member.id) === String(selected.id) ? "selected" : ""
              }`}
              onClick={() => setSelectedId(member.id)}
            >
              <span className="tp-card-top">
                <span
                  className="tp-avatar"
                  style={{ background: avatarColor(member.id) }}
                >
                  {member.name.charAt(0).toUpperCase()}
                </span>

                <span className="tp-card-info">
                  <strong>
                    {member.name}
                    {isYou(member) ? " (You)" : ""}
                  </strong>
                  <span>{member.role}</span>
                </span>
              </span>

              <span className="tp-card-progress">
                <span className="tp-card-progress-top">
                  <span>
                    {done}/{list.length} tasks done
                  </span>
                  <span>{percentage(done, list.length)}%</span>
                </span>

                <span className="tp-bar">
                  <span
                    className="tp-bar-fill"
                    style={{ width: `${percentage(done, list.length)}%` }}
                  />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected member */}
      <div className="tp-detail">

        <div className="tp-profile">
          <div
            className="tp-avatar large"
            style={{ background: avatarColor(selected.id) }}
          >
            {selected.name.charAt(0).toUpperCase()}
          </div>

          <div className="tp-profile-info">
            <h2>
              {selected.name}
              {isYou(selected) ? " (You)" : ""}
            </h2>
            <p className="tp-profile-role">{selected.role}</p>

            <div className="tp-profile-meta">
              <span className="tp-email">{selected.email}</span>
              <span className={`tp-status ${statusClass(selected.status)}`}>
                {selected.status}
              </span>
            </div>
          </div>

          <div className="tp-profile-progress">
            <div className="tp-profile-progress-top">
              <strong>{progress}%</strong>
              <span>
                {doneTasks.length} of {memberTasks.length} tasks completed
              </span>
            </div>

            <span className="tp-bar">
              <span className="tp-bar-fill" style={{ width: `${progress}%` }} />
            </span>
          </div>
        </div>

        <div className="tp-stats">
          <div className="tp-stat">
            <span>Total Tasks</span>
            <strong>{memberTasks.length}</strong>
          </div>

          <div className="tp-stat todo">
            <span>To Do</span>
            <strong>{todoTasks.length}</strong>
          </div>

          <div className="tp-stat progress">
            <span>In Progress</span>
            <strong>{progressTasks.length}</strong>
          </div>

          <div className="tp-stat done">
            <span>Completed</span>
            <strong>{doneTasks.length}</strong>
          </div>
        </div>

      </div>
    </div>
  );
}

export default TeamMembers;