import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";
import "./DashboardExtras.css";
import Brand from "./Brand";

import TaskManager from "./components/TaskManager";
import KanbanBoard from "./components/KanbanBoard";
import CalendarView from "./components/CalendarView";
import ProfileSettings from "./components/ProfileSettings";
import ReportsAnalytics from "./components/ReportsAnalytics";
import TeamMembers from "./components/TeamMembers";
import DashboardOverview from "./components/DashboardOverview";

import { CURRENT_USER_ID } from "./data/sampleData";

/* ==========================================
   NAVIGATION LISTS (one per role)
   ========================================== */

const LEADER_NAV = [
  { id: "overview", label: "Overview", icon: "▦", description: "See how your project is performing." },
  { id: "tasks", label: "All Tasks", icon: "✓", description: "Create and assign tasks, and see what each member is working on." },
  { id: "kanban", label: "Kanban Board", icon: "▤", description: "See your team's progress. Members update their own tasks." },
  { id: "team", label: "Team Members", icon: "◉", description: "View your team and their progress." },
  { id: "calendar", label: "Calendar", icon: "▣", description: "See tasks on the calendar and upcoming deadlines." },
  { id: "reports", label: "Reports & Analytics", icon: "▥", description: "Project-wide progress and statistics." }
];

const MEMBER_NAV = [
  { id: "overview", label: "Overview", icon: "▦", description: "See your work and your team's progress." },
  { id: "tasks", label: "My Tasks", icon: "✓", description: "The tasks assigned to you. Update progress on the Kanban Board." },
  { id: "kanban", label: "Kanban Board", icon: "▤", description: "Update the progress of your tasks." },
  { id: "team", label: "Team Members", icon: "◉", description: "View your teammates." },
  { id: "calendar", label: "Calendar", icon: "▣", description: "See tasks on the calendar and upcoming deadlines." },
  { id: "reports", label: "My Reports", icon: "▥", description: "Your personal progress report." }
];

// Settings is shown at the bottom of the sidebar for both roles
const SETTINGS_ITEM = {
  id: "settings",
  label: "Settings",
  icon: "⚙",
  description: "Manage your profile and preferences."
};

function Dashboard({ user, setUser, selectedProject, tasks, setTasks }) {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");

  /* ---------- ROLE ---------- */
  // The role comes from the project the user opened.
  // Anything that is not exactly "Team Leader" is treated as a member (safer default).
  const isLeader = selectedProject?.role === "Team Leader";
  const roleLabel = isLeader ? "Team Leader" : "Team Member";
  const mainNav = isLeader ? LEADER_NAV : MEMBER_NAV;
  const allNav = [...mainNav, SETTINGS_ITEM];

  // If the active section is not allowed for this role, fall back to Overview.
  const currentItem =
    allNav.find((item) => item.id === activeSection) || allNav[0];

  /* ---------- TEAM (temporary sample data) ---------- */
  // The logged-in user is part of the team too.
  const currentMember = {
    id: CURRENT_USER_ID,
    name: user.name,
    role: roleLabel,
    email: user.email,
    status: "Active",
    lastSeen: "Just now"
  };

  // Real people from the database (members and pending invitations)
  const projectMembers = (selectedProject.teamMembers || []).map((member) => ({
    id: member.localId,
    name: member.name,
    role: member.role,
    email: member.email,
    status: member.status,
    lastSeen: member.status === "Invited" ? "Invitation pending" : "Joined"
  }));

  const teamMembers = [currentMember, ...projectMembers];


  /* ---------- WHICH TASKS CAN THIS USER SEE? ---------- */
  // Leader: every task.  Member: only tasks assigned to them.
  const myTasks = tasks.filter(
    (task) => String(task.assignedTo) === String(CURRENT_USER_ID)
  );

  const visibleTasks = isLeader ? tasks : myTasks;

  // Components like TaskManager and KanbanBoard call "setTasks" with the
  // list they were given. For a member that list is only THEIR tasks, so
  // this function merges the changes back without losing anyone else's tasks.
  function setVisibleTasks(update) {
    if (isLeader) {
      // The leader can add, edit, delete and assign tasks,
      // but can NEVER change a task's status. Status belongs to the member.
      setTasks((previousTasks) => {
        const requestedTasks =
          typeof update === "function" ? update(previousTasks) : update;

        return requestedTasks.map((task) => {
          const oldTask = previousTasks.find((item) => item.id === task.id);

          return oldTask
            ? { ...task, status: oldTask.status, completedAt: oldTask.completedAt }
            : { ...task, status: "To Do" };
        });
      });
      return;
    }

    setTasks((previousTasks) => {
      const visibleNow = previousTasks.filter(
        (task) => String(task.assignedTo) === String(CURRENT_USER_ID)
      );

      const updatedList =
        typeof update === "function" ? update(visibleNow) : update;

      return previousTasks.map(
        (task) => updatedList.find((item) => item.id === task.id) || task
      );
    });
  }

  /* ---------- HANDLERS ---------- */
  function handleLogout() {
    setUser(null);
    setSidebarOpen(false);
    navigate("/login");
  }

  function handleSwitchProject() {
    setSidebarOpen(false);
    navigate("/select-project");
  }

  function closeSidebar() {
    setSidebarOpen(false);
  }

  function handleNavClick(sectionId) {
    setActiveSection(sectionId);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- WHICH PAGE TO SHOW ---------- */
  function renderSection() {
    switch (currentItem.id) {
      case "overview":
        return (
          <DashboardOverview
            isLeader={isLeader}
            allTasks={tasks}
            myTasks={myTasks}
            teamMembers={teamMembers}
            currentUserId={CURRENT_USER_ID}
            onNavigate={handleNavClick}
          />
        );

      case "tasks":
        return (
          <TaskManager
            tasks={visibleTasks}
            setTasks={setVisibleTasks}
            teamMembers={teamMembers}
            assignableMembers={projectMembers.filter(
              (member) => member.status === "Active" && member.role === "Team Member"
            )}
            isLeader={isLeader}
            onOpenKanban={() => handleNavClick("kanban")}
          />
        );

      case "kanban":
        return (
          <KanbanBoard
            tasks={visibleTasks}
            setTasks={setVisibleTasks}
            teamMembers={teamMembers}
            isLeader={isLeader}
            canUpdate={!isLeader}
          />
        );

      case "team":
        return (
          <TeamMembers
            members={teamMembers}
            tasks={tasks}
            currentUserId={CURRENT_USER_ID}
          />
        );

      case "calendar":
        return <CalendarView tasks={tasks} />;

      case "reports":
        return <ReportsAnalytics tasks={visibleTasks} />;

      case "settings":
        return (
          <ProfileSettings
              user={user}
              onLogout={handleLogout}
              onUpdateUser={setUser}
          />
        );

      default:
        return null;
    }
  }

  return (
    <div className="dashboard">

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={closeSidebar}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="sidebar-brand">
          <button
            type="button"
            className="brand-home"
            onClick={() => navigate("/")}
            title="Go to home page"
          >
            <Brand showTagline={true} />
          </button>

          <button
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="sidebar-menu">
          <span className="menu-label">
            {isLeader ? "LEADER WORKSPACE" : "MEMBER WORKSPACE"}
          </span>

          <nav>
            {mainNav.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${
                  currentItem.id === item.id ? "active" : ""
                }`}
                onClick={() => handleNavClick(item.id)}
              >
                <span>{item.icon}</span> {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <nav>
            <button
              type="button"
              className={`nav-item ${
                currentItem.id === "settings" ? "active" : ""
              }`}
              onClick={() => handleNavClick("settings")}
            >
              <span>{SETTINGS_ITEM.icon}</span> {SETTINGS_ITEM.label}
            </button>
          </nav>

          {isLeader && (
            <button
              type="button"
              className="sidebar-logout"
              onClick={() => navigate("/settings")}
            >
              <span>☰</span> Project Settings
            </button>
          )}

          <button
            className="sidebar-logout"
            onClick={handleSwitchProject}
          >
            <span>⇆</span> Switch Project
          </button>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <span>↪</span> Logout
          </button>

          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user.name}</strong>
              <span>{roleLabel}</span>
            </div>
          </div>
        </div>

      </aside>

      <main className="main-content">

        <header className="dashboard-header">
          <div className="header-left">

            <button
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              aria-expanded={sidebarOpen}
            >
              ☰
            </button>

            <div className="header-title">
              <span className="welcome-label">
                {selectedProject.name.toUpperCase()}
              </span>

              <h1>{currentItem.label}</h1>

              <p>
                {currentItem.id === "overview"
                  ? selectedProject.description
                  : currentItem.description}
              </p>
            </div>

          </div>

          <div className="user-actions">
            <span className={`role-badge ${isLeader ? "leader" : "member"}`}>
              {roleLabel}
            </span>

            <div className="user-info">
              <div className="user-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        <section className="dashboard-section">
          {renderSection()}
        </section>

        <footer className="dashboard-footer">
          <p>Planvyra © 2026. Plan. Track. Deliver.</p>
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;