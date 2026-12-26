import { useState } from "react";
import "./Auth.css";
import Brand from "../Brand";

function Register({ onRegister, onSwitch }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (cleanName.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setError("");

    onRegister({
      name: cleanName,
      email: cleanEmail,
      password
    });
  };

  return (
    <div className="login-page">
      <div className="login-layout">

        {/* Left Side - Registration Form */}
        <div className="login-form-panel">
          <div className="login-heading">
            <Brand showTagline={true} />

            <h1>Create Account</h1>
            <p>Join Planvyra and organize your work.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
            />

            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
            />

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="login-submit">
              Create My Account
            </button>
          </form>

          <p className="login-switch">
            Already have an account?{" "}
            <span onClick={onSwitch}>Login</span>
          </p>
        </div>

        {/* Right Side - Full Image Only */}
        <div className="login-illustration-panel">
          <img
            src="/images/taskflow-login.webp"
            alt="Planvyra workspace"
            className="login-illustration"
          />
        </div>

      </div>
    </div>
  );
}

export default Register;