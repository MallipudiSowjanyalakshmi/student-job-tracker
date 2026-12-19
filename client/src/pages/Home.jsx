import { Link } from 'react-router-dom';

const applications = [
  { company: 'Northstar Labs', role: 'Product Design Intern', status: 'Interview', tone: 'violet' },
  { company: 'Greenfield', role: 'UX Research Intern', status: 'In review', tone: 'blue' },
  { company: 'Orbit Studio', role: 'Visual Design Intern', status: 'Applied', tone: 'mint' },
];

const features = [
  {
    number: '01',
    title: 'Every opportunity, in one place',
    description: 'Keep roles, companies, and application details together instead of scattered across tabs.',
  },
  {
    number: '02',
    title: 'Know what needs your attention',
    description: 'See where each application stands and keep your next follow-up from slipping by.',
  },
  {
    number: '03',
    title: 'Make your next move with confidence',
    description: 'A clear overview helps you stay organized from your first application to your next offer.',
  },
];

const Home = () => {
  return (
    <main>
      <header className="site-header">
        <nav className="navigation page-width" aria-label="Main navigation">
          <a className="brand" href="#home" aria-label="Trackwise home">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>trackwise</span>
          </a>
          <div className="nav-links">
            <a href="#features">Why Trackwise</a>
            <a href="#how-it-works">How it works</a>
          </div>
          <div className="nav-actions">
            <Link className="button button-text" to="/login">Login</Link>
            <Link className="button button-small" to="/register">Register <span aria-hidden="true">↗</span></Link>
          </div>
        </nav>
      </header>

      <section className="hero page-width" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> YOUR CAREER, WITH A PLAN</p>
          <h1>Make your next<br />move <span>your best one.</span></h1>
          <p className="hero-description">
            Job hunting is a big enough job. Keep every application organized, track your progress, and focus on finding the right opportunity.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/register">Get started <span aria-hidden="true">↗</span></Link>
            <a className="text-link" href="#how-it-works">See how it works <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-note">
            <span className="note-icon" aria-hidden="true">✳</span>
            <span>Built for students taking the first step in their careers.</span>
          </div>
        </div>

        <div className="dashboard-wrap" aria-label="Preview of the application tracking dashboard">
          <div className="dashboard-glow" />
          <div className="dashboard-card">
            <div className="dashboard-top">
              <div>
                <p className="dashboard-kicker">YOUR DASHBOARD</p>
                <h2>Application overview</h2>
              </div>
              <span className="dashboard-menu" aria-hidden="true">•••</span>
            </div>
            <div className="stats-row">
              <div className="stat-box">
                <span className="stat-label">Total applications</span>
                <strong>12</strong>
                <span className="stat-change">↑ 4 this month</span>
              </div>
              <div className="stat-box stat-box-accent">
                <span className="stat-label">In progress</span>
                <strong>08</strong>
                <span className="stat-change">Keep it going</span>
              </div>
            </div>
            <div className="application-heading">
              <h3>Recent applications</h3>
              <span>View all <span aria-hidden="true">↗</span></span>
            </div>
            <div className="application-list">
              {applications.map((application) => (
                <div className="application-row" key={application.company}>
                  <span className={`company-icon ${application.tone}`} aria-hidden="true">
                    {application.company.charAt(0)}
                  </span>
                  <span className="application-details">
                    <strong>{application.company}</strong>
                    <span>{application.role}</span>
                  </span>
                  <span className={`status status-${application.tone}`}>
                    <span />{application.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="dashboard-footer">
              <span className="footer-spark" aria-hidden="true">✳</span>
              <span>Small steps add up. You're doing great.</span>
            </div>
          </div>
          <div className="floating-note">
            <span className="floating-check" aria-hidden="true">✓</span>
            <span><strong>One step at a time</strong><small>Your progress, made visible</small></span>
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="page-width">
          <div className="section-heading">
            <p className="eyebrow">LESS CHAOS, MORE CLARITY</p>
            <h2>Make room for the<br />opportunities that matter.</h2>
            <p>One simple space to bring a little more calm to your job search.</p>
          </div>
          <div className="feature-grid" id="how-it-works">
            {features.map((feature) => (
              <article className="feature-card" key={feature.number}>
                <span className="feature-number">{feature.number}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <span className="feature-arrow" aria-hidden="true">↗</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="page-width footer-content">
          <a className="brand footer-brand" href="#home">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>trackwise</span>
          </a>
          <p>A little more organized. A lot more you.</p>
          <span>Made for your next chapter <span aria-hidden="true">✳</span></span>
        </div>
      </footer>
    </main>
  );
};

export default Home;
