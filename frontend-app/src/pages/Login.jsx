
import { useState } from "react";
import "./Auth.css";
import Brand from "../Brand";

function Login({ onLogin, onSwitch }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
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

    onLogin({
      email: cleanEmail,
      password
    });
  };

  return (
    <div className="login-page">
      <div className="login-layout">

        {/* Left Side - Login Form */}
        <div className="login-form-panel">
          <div className="login-heading">
            <Brand showTagline={true} />

            <h1>Welcome Back!</h1>
            <p>Login to continue managing your projects.</p>
          </div>

          <form onSubmit={handleSubmit}>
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
              placeholder="Enter your password"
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
              Login to Workspace
            </button>
          </form>

          <p className="login-switch">
            Don't have an account?{" "}
            <span onClick={onSwitch}>Create Account</span>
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

export default Login;
