
import { useState } from "react";
import "./CreateProject.css";

function CreateProject({ user, onBack, onCreate }) {
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [members, setMembers] = useState([
    { name: "", email: "" }
  ]);

  // Get today's local date in YYYY-MM-DD format
  function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function handleMemberChange(index, field, value) {
    const updatedMembers = [...members];
    updatedMembers[index][field] = value;
    setMembers(updatedMembers);
  }

  function addMember() {
    setMembers([...members, { name: "", email: "" }]);
  }

  function removeMember(index) {
    setMembers(members.filter((_, i) => i !== index));
  }

  function handleSubmit(e) {
    e.preventDefault();

    const cleanName = projectName.trim();
    const cleanDescription = description.trim();
    const today = getTodayDate();

    if (!cleanName || !cleanDescription || !startDate) {
      alert("Please fill in all required project details.");
      return;
    }

    if (startDate !== today) {
      alert("Invalid start date! Please select today's date only.");
      setStartDate("");
      return;
    }

    const validMembers = [];

    for (const member of members) {
      const name = member.name.trim();
      const email = member.email.trim();

      if ((name && !email) || (!name && email)) {
        alert("Please enter both name and email for each team member.");
        return;
      }

      if (name && email) {
        validMembers.push({ name, email });
      }
    }

    const project = {
      id: Date.now(),
      name: cleanName,
      description: cleanDescription,
      startDate,
      leader: user,
      role: "Team Leader",
      members: validMembers.length + 1,
      teamMembers: validMembers,
      progress: 0,
      color: "blue",
      status: "Active"
    };

    onCreate(project);
  }

  return (
    <div className="create-project-page">
      <div className="create-project-card">
        <button className="back-button" onClick={onBack}>
          ← Back to Projects
        </button>

        <div className="create-project-heading">
          <span className="create-project-label">NEW WORKSPACE</span>
          <h1>Create a Project</h1>
          <p>Set up your project and bring your team together.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Project Name *</label>
            <input
              type="text"
              placeholder="Enter your project name"
              value={projectName}
              onChange={e => setProjectName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Project Description *</label>
            <textarea
              placeholder="What is this project about?"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Start Date *</label>
            <input
              type="date"
              value={startDate}
              min={getTodayDate()}
              max={getTodayDate()}
              onChange={e => setStartDate(e.target.value)}
              required
            />
          </div>

          <div className="members-section">
            <div className="members-heading">
              <div>
                <h3>Team Members</h3>
                <p>Add people who will work on this project.</p>
              </div>
              <span>OPTIONAL</span>
            </div>

            {members.map((member, index) => (
              <div className="member-row" key={index}>
                <input
                  type="text"
                  placeholder="Member name"
                  value={member.name}
                  onChange={e =>
                    handleMemberChange(index, "name", e.target.value)
                  }
                />

                <input
                  type="email"
                  placeholder="Member email"
                  value={member.email}
                  onChange={e =>
                    handleMemberChange(index, "email", e.target.value)
                  }
                />

                {members.length > 1 && (
                  <button
                    type="button"
                    className="remove-member"
                    onClick={() => removeMember(index)}
                    aria-label="Remove team member"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              className="add-member-button"
              onClick={addMember}
            >
              + Add another member
            </button>
          </div>

          <div className="leader-info">
            <div className="leader-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user?.name}</strong>
              <p>{user?.email} · Team Leader</p>
            </div>
          </div>

          <button type="submit" className="create-project-button">
            Create Project →
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateProject;
