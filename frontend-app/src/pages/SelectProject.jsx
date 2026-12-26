import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SelectProject.css";
import Brand from "../Brand";
import PendingInvitations from "./PendingInvitations";

function SelectProject({ user, projects, onSelectProject }) {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [showMenu, setShowMenu] = useState(false);

  // Clear the saved login and open the login page
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.assign("/login");
  };

  // Search projects by name
  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  const handleSelect = (project) => {
    // Only project members can open a project
    if (!project.role) {
      alert("Access denied! You are not a member of this project.");
      return;
    }

    onSelectProject(project);
    navigate("/dashboard");
  };

  return (
    <div className="select-project-page">
      <header className="project-header">
        <button
          type="button"
          onClick={() => navigate("/")}
          title="Go to home page"
          style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
        >
          <Brand showTagline={true} />
        </button>

        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="project-user"
            onClick={() => setShowMenu(!showMenu)}
            aria-expanded={showMenu}
            style={{ cursor: "pointer", font: "inherit" }}
          >
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <span>{user?.name || "User"}</span>
            <span aria-hidden="true">▾</span>
          </button>

          {showMenu && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: "calc(100% + 8px)",
                zIndex: 100,
                minWidth: 220,
                padding: 12,
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 12,
                boxShadow: "0 12px 30px rgba(23, 43, 77, 0.14)",
                textAlign: "left"
              }}
            >
              <p style={{ margin: "0 0 10px", color: "#64748b", fontSize: 13, overflowWrap: "anywhere" }}>
                {user?.email}
              </p>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  color: "#dc2626",
                  background: "#fef2f2",
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="project-content">
        <div className="project-heading">
          <span className="project-tag">YOUR WORKSPACE</span>
          <h1>Select Your Project</h1>
          <p>
            Choose a project to continue working with your team.
          </p>
        </div>

        <div className="project-actions">
          <button
            className="create-project-btn"
            onClick={() => navigate("/create-project")}
          >
            + Create New Project
          </button>

        </div>

        <PendingInvitations />

        <div className="project-section-title">
          <h2>Your Projects</h2>
          <span>{filteredProjects.length} Projects</span>
        </div>

        {/* Project Search */}
        <div className="project-search-container">
          <span className="project-search-icon">⌕</span>

          <input
            type="text"
            className="project-search-input"
            placeholder="Search your projects by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {searchTerm && (
            <button
              className="clear-search-button"
              onClick={() => setSearchTerm("")}
              type="button"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {/* Project Cards */}
        {filteredProjects.length > 0 ? (
          <div className="project-grid">
            {filteredProjects.map((project) => (
              <div className="project-card" key={project.id}>
                <div className={`project-card-icon ${project.color}`}>
                  <span>{project.name.charAt(0)}</span>
                </div>

                <div className="project-card-info">
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                </div>

                <div className="project-role">
                  <span>{project.role}</span>
                  <span>{project.members} Members</span>
                </div>

                <div className="project-progress">
                  <div className="progress-label">
                    <span>Project Progress</span>
                    <strong>{project.progress}%</strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>

                  <span className="progress-caption">
                    {project.completedTasks ?? 0} of {project.totalTasks ?? 0} tasks completed
                  </span>
                </div>

                <button
                  className="open-project-btn"
                  onClick={() => handleSelect(project)}
                >
                  Open Project →
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-projects-found">
            <div className="no-projects-icon">⌕</div>
            <h3>No Projects Found</h3>
            <p>
              We couldn't find a project matching "{searchTerm}".
              Check the name and try again.
            </p>
            <button
              onClick={() => setSearchTerm("")}
              className="reset-search-button"
            >
              Clear Search
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default SelectProject;