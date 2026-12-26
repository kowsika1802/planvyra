import { useState } from "react";
import { api } from "../api";

function ProfileSettings({ user, onLogout, onUpdateUser }) {
  const [name, setName] = useState(user?.name || "");
  const [darkMode, setDarkMode] = useState(() =>
    document.body.classList.contains("dark-mode")
  );
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const saveProfile = async () => {
    if (name.trim().length < 2) {
      setMessage("Name must contain at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const result = await api("/auth/profile", {
        method: "PUT",
        body: { name: name.trim() }
      });
      onUpdateUser({ ...user, name: result.user.name });
      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage(error.message);
    }
    setSaving(false);
  };

  const toggleTheme = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    document.body.classList.toggle("dark-mode", newMode);
  };

  return (
    <section className="profile-settings" id="settings">
      <div className="settings-heading">
        <div>
          <h2>Profile & Settings</h2>
          <p>Manage your personal information and preferences.</p>
        </div>
      </div>

      <div className="profile-settings-grid">
        <div className="profile-card">
          <div className="settings-card-heading">
            <div className="settings-icon">👤</div>
            <div>
              <h3>Personal Information</h3>
              <p>Update your account details</p>
            </div>
          </div>

          <div className="profile-avatar">
            {(name || "U").charAt(0).toUpperCase()}
          </div>

          <label>Display Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
          />

          <label>Email Address</label>
          <input type="email" value={user?.email || ""} disabled />

          <button
            className="save-profile-btn"
            onClick={saveProfile}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>

          {message && <p className="profile-message">{message}</p>}
        </div>

        <div className="settings-right-column">
          <div className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">🎨</div>
              <div>
                <h3>Appearance</h3>
                <p>Customize your workspace</p>
              </div>
            </div>

            <div className="settings-option">
              <div>
                <strong>Dark Mode</strong>
                <p>Switch between light and dark themes</p>
              </div>
              <button
                className={`theme-toggle ${darkMode ? "active" : ""}`}
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
              >
                <span />
              </button>
            </div>
          </div>

          <div className="settings-card account-card">
            <div className="settings-card-heading">
              <div className="settings-icon">🔐</div>
              <div>
                <h3>Account</h3>
                <p>Manage your account session</p>
              </div>
            </div>

            <button className="settings-logout-btn" onClick={onLogout}>
              Log Out
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProfileSettings;