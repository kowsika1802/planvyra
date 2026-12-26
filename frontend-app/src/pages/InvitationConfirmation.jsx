import Brand from "../Brand";
import "./InvitationConfirmation.css";

function InvitationConfirmation({ project, user, onContinue }) {
  const members = project.teamMembers || [];

  return (
    <div className="invitation-page">
      <header className="invitation-header">
        <Brand showTagline={true} />
      </header>

      <main className="invitation-container">
        <div className="invitation-success-icon">✓</div>

        <span className="invitation-label">PROJECT CREATED</span>

        <h1>Your workspace is ready!</h1>

        <p className="invitation-subtitle">
          Your project has been created successfully.
          Here's a summary of your team invitations.
        </p>

        <section className="invitation-project-card">
          <span className="invitation-card-label">PROJECT DETAILS</span>

          <h2>{project.name}</h2>

          <p>{project.description}</p>

          <div className="invitation-project-meta">
            <span>📅 {project.startDate}</span>
            <span>👥 {project.members} Members</span>
          </div>
        </section>

        <section className="invitation-team-section">
          <div className="invitation-section-heading">
            <h2>Team Invitations</h2>
            <span>{members.length} Invited</span>
          </div>

          <div className="invitation-member-list">
            <div className="invitation-member">
              <div className="invitation-avatar">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>

              <div className="invitation-member-info">
                <strong>{user?.name}</strong>
                <p>{user?.email}</p>
              </div>

              <span className="leader-status">Team Leader</span>
            </div>

            {members.length > 0 ? (
              members.map((member, index) => (
                <div className="invitation-member" key={index}>
                  <div className="invitation-avatar member-avatar">
                    {member.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="invitation-member-info">
                    <strong>{member.name}</strong>
                    <p>{member.email}</p>
                  </div>

                  <span className="pending-status">
                    Invitation Pending
                  </span>
                </div>
              ))
            ) : (
              <p className="no-invitation-members">
                No additional team members were added.
                You can invite people later.
              </p>
            )}
          </div>
        </section>

        <div className="invitation-notice">
          <strong>How your team joins</strong>
          <p>
            Ask each member to register on Planvyra with the invited
            email address, then accept the invitation on the
            Select Your Project page.
          </p>
        </div>

        <button
          className="invitation-continue-button"
          onClick={onContinue}
        >
          Go to My Projects →
        </button>

        <p className="invitation-footer">
          Planvyra · Plan. Track. Deliver.
        </p>
      </main>
    </div>
  );
}

export default InvitationConfirmation;