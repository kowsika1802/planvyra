import { useState } from "react";
import { Link } from "react-router-dom";
import "./ProjectSettings.css";

export default function ProjectSettings({ user, project, onUpdate }) {
  // Your projects only store a member COUNT, so sample names are made here.
  const members = project.memberList || [
    { id: "leader", name: user.name, email: user.email, isLeader: true },
    ...Array.from({ length: Math.max((Number(project.members) || 1) - 1, 0) }, (_, i) => ({
      id: `member-${i + 1}`,
      name: `Member ${i + 1}`,
      email: `member${i + 1}@example.com`,
    })),
  ];
  const invitations = project.invitations || [];

  const [details, setDetails] = useState({
    name: project.name,
    description: project.description || "",
  });
  const [invite, setInvite] = useState({ name: "", email: "" });
  const [message, setMessage] = useState("");

  function saveDetails(e) {
    e.preventDefault();
    const name = details.name.trim();
    if (!name) return setMessage("Project name is required.");
    onUpdate({ name, description: details.description.trim() });
    setMessage("Project details saved.");
  }

  function sendInvite(e) {
    e.preventDefault();
    const name = invite.name.trim();
    const email = invite.email.trim().toLowerCase();
    if (!name || !email) return setMessage("Enter both name and email.");

    const exists = [...members, ...invitations].some(
      (person) => person.email.toLowerCase() === email
    );
    if (exists) return setMessage("This email is already a member or invited.");

    onUpdate({ invitations: [...invitations, { id: crypto.randomUUID(), name, email }] });
    setInvite({ name: "", email: "" });
    setMessage(`Invitation added for ${email}.`);
  }

  function cancelInvite(id) {
    onUpdate({ invitations: invitations.filter((i) => i.id !== id) });
  }

  function removeMember(member) {
    if (!window.confirm(`Remove ${member.name} from this project?`)) return;
    const remaining = members.filter((m) => m.id !== member.id);
    onUpdate({ memberList: remaining, members: remaining.length });
    setMessage(`${member.name} removed.`);
  }

  function toggleCompleted() {
    const action = project.completed ? "Reopen" : "Complete";
    if (!window.confirm(`${action} this project?`)) return;
    onUpdate({ completed: !project.completed });
    setMessage(project.completed ? "Project reopened." : "Project completed.");
  }

  return (
    <main className="settings">
      <Link to="/dashboard">← Back to dashboard</Link>
      <h1>Project Settings</h1>
      {message && <p className="settings-message" role="status">{message}</p>}

      <section>
        <h2>Project details</h2>
        <form onSubmit={saveDetails}>
          <label>
            Name
            <input
              value={details.name}
              onChange={(e) => setDetails({ ...details, name: e.target.value })}
              required
            />
          </label>
          <label>
            Description
            <textarea
              rows="3"
              value={details.description}
              onChange={(e) => setDetails({ ...details, description: e.target.value })}
            />
          </label>
          <button type="submit">Save changes</button>
        </form>
      </section>

      <section>
        <h2>Members</h2>
        <ul>
          {members.map((m) => (
            <li key={m.id}>
              <span>{m.name} <small>{m.email}</small></span>
              {m.isLeader ? (
                <em>Leader</em>
              ) : (
                <button className="danger" onClick={() => removeMember(m)}>Remove</button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Invite a member</h2>
        <form onSubmit={sendInvite}>
          <label>
            Name
            <input
              value={invite.name}
              onChange={(e) => setInvite({ ...invite, name: e.target.value })}
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={invite.email}
              onChange={(e) => setInvite({ ...invite, email: e.target.value })}
              required
            />
          </label>
          <button type="submit">Send invite</button>
        </form>

        <h3>Pending invitations</h3>
        {invitations.length === 0 ? (
          <p>No pending invitations.</p>
        ) : (
          <ul>
            {invitations.map((i) => (
              <li key={i.id}>
                <span>{i.name} <small>{i.email}</small></span>
                <button onClick={() => cancelInvite(i.id)}>Cancel</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Project status</h2>
        <p>This project is {project.completed ? "completed" : "active"}.</p>
        <button onClick={toggleCompleted}>
          {project.completed ? "Reopen project" : "Mark as completed"}
        </button>
      </section>
    </main>
  );
}