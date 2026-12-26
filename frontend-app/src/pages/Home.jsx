
import { Link } from "react-router-dom";
import Brand from "../Brand";
import "./Home.css";
import "./Auth.css";

function Home() {
  return (
    <div className="home-page">
      <nav className="home-navbar">
        <Brand showTagline={true} />

        <div className="home-nav-links">
          <Link to="/login" className="nav-login">
            Login
          </Link>
          <Link to="/register" className="nav-register">
            Get Started
          </Link>
        </div>
      </nav>

      <main>
        <section className="home-hero">
          <div className="hero-content">
            <span className="hero-tag">
              TEAMWORK MADE SIMPLE
            </span>

            <h1>
              Bring Your Team
              <br />
              <span>Projects Together.</span>
            </h1>

            <p>
              Plan projects, organize tasks, collaborate with
              your teammates and track progress — all in one
              place with Planvyra.
            </p>

            <div className="hero-buttons">
              <Link to="/register" className="hero-primary">
                Get Started Free →
              </Link>

              <Link to="/login" className="hero-secondary">
                Login to Workspace
              </Link>
            </div>

            <div className="hero-features">
              <div>
                <strong>Organize</strong>
                <span>Manage your projects</span>
              </div>

              <div>
                <strong>Collaborate</strong>
                <span>Work with your team</span>
              </div>

              <div>
                <strong>Achieve</strong>
                <span>Reach your goals</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-illustration">
              <div className="illustration-circle"></div>

              <div className="illustration-card main-card">
                <div className="illustration-icon">✓</div>
                <h3>Work Together.</h3>
                <p>Make progress together.</p>
              </div>

              <div className="illustration-card floating-card top-card">
                <span>✦</span>
                <div>
                  <strong>Stay Organized</strong>
                  <small>Everything in one place</small>
                </div>
              </div>

              <div className="illustration-card floating-card bottom-card">
                <span>↗</span>
                <div>
                  <strong>Keep Growing</strong>
                  <small>Track your team progress</small>
                </div>
              </div>

              <div className="illustration-decoration decoration-one"></div>
              <div className="illustration-decoration decoration-two"></div>
            </div>
          </div>
        </section>

        {/* Planvyra Statistics */}
        <section className="home-stats">
          <div className="stats-heading">
            <span>OUR IMPACT</span>
            <h2>Progress Made Together</h2>
            <p>
              Every completed project reflects teamwork,
              dedication and shared achievements.
            </p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon stat-blue">▣</div>
              <h3>—</h3>
              <p>Projects Completed</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-teal">♧</div>
              <h3>—</h3>
              <p>Teams Collaborated</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-amber">✓</div>
              <h3>—</h3>
              <p>Tasks Completed</p>
            </div>
          </div>
        </section>


        <section className="home-benefits">
          <div className="benefits-heading">
            <span className="hero-tag">WHY PLANVYRA?</span>
            <h2>Everything Your Team Needs</h2>
            <p>
              Simple tools to plan, manage and complete
              projects successfully.
            </p>
          </div>

          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-icon blue-icon">♧</div>
              <h3>Team Collaboration</h3>
              <p>
                Bring leaders and team members together
                in one shared workspace.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon teal-icon">✓</div>
              <h3>Task Management</h3>
              <p>
                Assign responsibilities and follow
                every task from start to finish.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon amber-icon">▦</div>
              <h3>Project Planning</h3>
              <p>
                Organize project activities, meetings
                and important deadlines.
              </p>
            </div>

            <div className="benefit-card">
              <div className="benefit-icon green-icon">↗</div>
              <h3>Progress Tracking</h3>
              <p>
                Understand team performance and
                monitor project progress.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        © 2026 Planvyra. Bringing teams together.
      </footer>
    </div>
  );
}

export default Home;
