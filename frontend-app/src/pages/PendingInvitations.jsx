import { useEffect, useState } from "react";
import { api } from "../api";

// Invitations sent to the logged-in user's email
function PendingInvitations() {
  const [invitations, setInvitations] = useState([]);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    api("/projects/invitations")
      .then(setInvitations)
      .catch((error) => console.error(error.message));
  }, []);

  async function accept(id) {
    setBusyId(id);
    try {
      await api(`/projects/${id}/accept`, { method: "POST" });
      window.location.reload(); // show the new project in the list
    } catch (error) {
      alert(error.message);
      setBusyId(null);
    }
  }

  if (invitations.length === 0) return null;

  return (
    <section style={{ marginBottom: 32 }}>
      <h2 style={{ color: "#172b4d" }}>Pending Invitations</h2>

      {invitations.map((project) => (
        <div
          key={project._id}
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            padding: 20,
            marginTop: 12,
            background: "#fff",
            border: "1px solid #dbeafe",
            borderRadius: 14
          }}
        >
          <div>
            <strong style={{ color: "#172b4d" }}>{project.name}</strong>
            <p style={{ margin: "6px 0 0", color: "#64748b" }}>{project.description}</p>
          </div>

          <button
            type="button"
            onClick={() => accept(project._id)}
            disabled={busyId === project._id}
            style={{
              padding: "10px 20px",
              color: "#fff",
              background: "#2563eb",
              border: "none",
              borderRadius: 8,
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            {busyId === project._id ? "Joining..." : "Accept"}
          </button>
        </div>
      ))}
    </section>
  );
}

export default PendingInvitations;