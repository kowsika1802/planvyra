import { useCallback, useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";

import "./App.css";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SelectProject from "./pages/SelectProject";
import CreateProject from "./pages/CreateProject";
import InvitationConfirmation from "./pages/InvitationConfirmation";
import Dashboard from "./Dashboard";
import ProjectSettings from "./pages/ProjectSettings";

import { api } from "./api";
import { CURRENT_USER_ID } from "./data/sampleData";

// Read the saved login, so a refresh does not log you out
function loadUser() {
  try {
    const token = localStorage.getItem("token");
    const { exp } = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    if (exp * 1000 < Date.now()) return null; // login expired
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

// Change a backend project into the shape your pages use
function toScreenProject(item, index, userId) {
  const person = (p) => ({ id: p._id, name: p.name, email: p.email });
  const members = item.members.map(person);
  const invitations = item.invitations.map(person);
  const isLeader = item.leader._id === userId;

  // Everyone except me. Your pages use number ids: 100 is me, 200+ are others.
  const others = [
    { ...person(item.leader), userId: item.leader._id, role: "Team Leader", status: "Active" },
    ...members.map((m) => ({ ...m, userId: m.id, role: "Team Member", status: "Active" })),
    ...invitations.map((m) => ({ ...m, userId: null, role: "Team Member", status: "Invited" }))
  ]
    .filter((m) => m.userId !== userId)
    .map((m, i) => ({ ...m, localId: 200 + i }));

  return {
    id: item._id,
    name: item.name,
    description: item.description,
    completed: item.completed,
    color: index % 2 === 0 ? "blue" : "teal",
    role: isLeader ? "Team Leader" : "Team Member",
    members: members.length + 1,
    memberList: [{ ...person(item.leader), isLeader: true }, ...members],
    invitations,
    teamMembers: others,
    myUserId: userId
  };
}

// Database task -> screen task
function toScreenTask(task, project) {
  const other = project.teamMembers.find((m) => m.userId === task.assignedTo);
  let assignedTo = null;
  if (task.assignedTo === project.myUserId) assignedTo = CURRENT_USER_ID;
  else if (task.assignedTo && other) assignedTo = other.localId;

  return {
    id: task.localId,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    category: task.category,
    dueDate: task.dueDate,
    completedAt: task.completedAt,
    createdAt: task.createdAt,
    assignedTo
  };
}

// Screen task -> database task
function toServerTask(task, project) {
  const other = project.teamMembers.find((m) => m.localId === Number(task.assignedTo));
  const assignedTo =
    Number(task.assignedTo) === CURRENT_USER_ID ? project.myUserId : other?.userId || null;

  return { ...task, localId: task.id, projectId: project.id, assignedTo };
}

function App() {
  const navigate = useNavigate();

  const [user, setUser] = useState(loadUser);

  // Save the user after login, and clear everything after logout
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
  }, [user]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [recentlyCreatedProject, setRecentlyCreatedProject] = useState(null);

  const [projects, setProjects] = useState([]);

  // Get my projects from the database
  const userId = user?.id;

  const loadProjects = useCallback(async () => {
    if (!userId) return;

    try {
      const [list, tasks] = await Promise.all([api("/projects"), api("/tasks")]);
      const screenProjects = list.map((item, index) => toScreenProject(item, index, userId));

      const grouped = {};
      for (const project of screenProjects) {
        grouped[project.id] = tasks
          .filter((task) => task.project === project.id)
          .map((task) => toScreenTask(task, project));
      }

      setProjects(screenProjects);
      setTasksByProject(grouped);
    } catch (error) {
      alert(error.message);
    }
  }, [userId]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  // Tasks are stored per project: { projectId: [task, task, ...] }
  const [tasksByProject, setTasksByProject] = useState({});

  // Update the tasks of ONE project, then save the changes in the database
  async function updateProjectTasks(projectId, update) {
    const project = projects.find((item) => item.id === projectId);
    const currentTasks = tasksByProject[projectId] || [];

    const requestedTasks =
      typeof update === "function" ? update(currentTasks) : update;

    // A completed task is final: keep it "Done" whatever the screen asks for
    const nextTasks = requestedTasks.map((task) => {
      const oldTask = currentTasks.find((item) => item.id === task.id);

      return oldTask && oldTask.status === "Done"
        ? { ...task, status: "Done" }
        : task;
    });

    setTasksByProject((previous) => ({ ...previous, [projectId]: nextTasks }));

    try {
      for (const task of nextTasks) {
        const oldTask = currentTasks.find((item) => item.id === task.id);

        if (!oldTask) {
          await api("/tasks", { method: "POST", body: toServerTask(task, project) });
        } else if (JSON.stringify(oldTask) !== JSON.stringify(task)) {
          await api(`/tasks/${projectId}/${task.id}`, {
            method: "PUT",
            body: toServerTask(task, project)
          });
        }
      }

      for (const task of currentTasks) {
        if (!nextTasks.some((item) => item.id === task.id)) {
          await api(`/tasks/${projectId}/${task.id}`, { method: "DELETE" });
        }
      }
    } catch (error) {
      alert(error.message);
      await loadProjects(); // go back to what is really saved
    }
  }

  // Progress is calculated from the real tasks, so it is always up to date
  const projectsWithProgress = projects.map((project) => {
    const projectTasks = tasksByProject[project.id] || [];

    const completedTasks = projectTasks.filter(
      (task) => task.status === "Done"
    ).length;

    const totalTasks = projectTasks.length;

    return {
      ...project,
      totalTasks,
      completedTasks,
      progress:
        totalTasks > 0
          ? Math.round((completedTasks / totalTasks) * 100)
          : 0
    };
  });

  // Latest copy of the selected project (includes changes made in Settings)
  const currentProject =
    selectedProject &&
    projectsWithProgress.find((item) => item.id === selectedProject.id);

  const isLeader = currentProject?.role === "Team Leader";

  // Save Project Settings changes in the database
  async function handleUpdateProject(changes) {
    const path = `/projects/${currentProject.id}`;

    try {
      if ("name" in changes || "completed" in changes) {
        await api(path, { method: "PATCH", body: changes });
      }

      if (changes.memberList) {
        const keep = changes.memberList.map((m) => m.id);
        for (const member of currentProject.memberList) {
          if (!keep.includes(member.id)) {
            await api(`${path}/members/${member.id}`, { method: "DELETE" });
          }
        }
      }

      if (changes.invitations) {
        const before = currentProject.invitations;
        for (const invite of changes.invitations) {
          if (!before.some((old) => old.id === invite.id)) {
            await api(`${path}/invitations`, { method: "POST", body: invite });
          }
        }
        for (const old of before) {
          if (!changes.invitations.some((invite) => invite.id === old.id)) {
            await api(`${path}/invitations/${old.id}`, { method: "DELETE" });
          }
        }
      }
    } catch (error) {
      alert(error.message);
    }

    await loadProjects();
  }

  async function handleRegister(data) {
    try {
      await api("/auth/register", { method: "POST", body: data });
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleLogin(data) {
    try {
      const result = await api("/auth/login", { method: "POST", body: data });
      localStorage.setItem("token", result.token);
      setProjects([]);
      setUser(result.user);
      navigate("/select-project");
    } catch (error) {
      alert(error.message);
    }
  }

  function handleSelectProject(project) {
    setSelectedProject(project);
    loadProjects(); // get the newest tasks
  }

  async function handleCreateProject(project) {
    try {
      const saved = await api("/projects", {
        method: "POST",
        body: { name: project.name, description: project.description }
      });

      for (const member of project.teamMembers || []) {
        try {
          await api(`/projects/${saved._id}/invitations`, {
            method: "POST",
            body: { name: member.name, email: member.email }
          });
        } catch (error) {
          alert(`${member.email}: ${error.message}`);
        }
      }

      await loadProjects();
      setRecentlyCreatedProject({ ...project, id: saved._id });
      navigate("/invitation-confirmation");
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/select-project" replace />
          ) : (
            <Login
              onLogin={handleLogin}
              onSwitch={() => navigate("/register")}
            />
          )
        }
      />

      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/select-project" replace />
          ) : (
            <Register
              onRegister={handleRegister}
              onSwitch={() => navigate("/login")}
            />
          )
        }
      />

      <Route
        path="/select-project"
        element={
          user ? (
            <SelectProject
              user={user}
              projects={projectsWithProgress}
              onSelectProject={handleSelectProject}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/create-project"
        element={
          user ? (
            <CreateProject
              user={user}
              onBack={() => navigate("/select-project")}
              onCreate={handleCreateProject}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route
        path="/invitation-confirmation"
        element={
          user && recentlyCreatedProject ? (
            <InvitationConfirmation
              project={recentlyCreatedProject}
              user={user}
              onContinue={() => navigate("/select-project")}
            />
          ) : (
            <Navigate
              to={user ? "/select-project" : "/login"}
              replace
            />
          )
        }
      />

      <Route
        path="/dashboard"
        element={
          user && currentProject ? (
            <Dashboard
              user={user}
              setUser={setUser}
              selectedProject={currentProject}
              tasks={tasksByProject[currentProject.id] || []}
              setTasks={(update) =>
                updateProjectTasks(currentProject.id, update)
              }
            />
          ) : (
            <Navigate
              to={user ? "/select-project" : "/login"}
              replace
            />
          )
        }
      />

      <Route
        path="/settings"
        element={
          user && currentProject && isLeader ? (
            <ProjectSettings
              user={user}
              project={currentProject}
              onUpdate={handleUpdateProject}
            />
          ) : (
            <Navigate
              to={user ? "/select-project" : "/login"}
              replace
            />
          )
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;