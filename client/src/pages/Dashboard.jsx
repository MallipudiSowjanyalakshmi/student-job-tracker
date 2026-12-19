import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApplicationStats, getCurrentStudent, logoutStudent } from '../lib/api.js';

const Dashboard = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [stats, setStats] = useState({ total: 0, interviews: 0, selected: 0, rejected: 0 });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([getCurrentStudent(), getApplicationStats()])
      .then(([profileResponse, statsResponse]) => {
        if (active) {
          setStudent(profileResponse.data.student);
          setStats(statsResponse.data.stats);
        }
      })
      .catch((requestError) => {
        if (active && requestError.response?.status === 401) {
          navigate('/login', { replace: true });
        } else if (active) {
          setError(requestError.response?.data?.message || 'We could not load your dashboard.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    setError('');
    try {
      await logoutStudent();
      navigate('/login', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not log you out. Please try again.');
    }
  };

  if (isLoading) {
    return <main className="dashboard-loading" role="status">Loading your dashboard…</main>;
  }

  return (
    <main className="student-dashboard">
      <header className="site-header">
        <nav className="navigation page-width" aria-label="Main navigation">
          <Link className="brand" to="/" aria-label="Trackwise home">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>trackwise</span>
          </Link>
          <button className="button button-text" type="button" onClick={handleLogout}>Log out</button>
        </nav>
      </header>
      <section className="dashboard-welcome page-width">
        <p className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT CHAPTER</p>
        <h1>Welcome, <span>{student?.name || 'student'}.</span></h1>
        <p>Your Trackwise account is ready. This is your space to keep your job search organized and take the next step at your own pace.</p>
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        <div className="dashboard-stats" aria-label="Application statistics">
          <article className="dashboard-stat-card">
            <span>Total applications</span><strong>{stats.total}</strong><small>Opportunities in your tracker</small>
          </article>
          <article className="dashboard-stat-card dashboard-stat-interview">
            <span>Interviews</span><strong>{stats.interviews}</strong><small>Conversations in progress</small>
          </article>
          <article className="dashboard-stat-card dashboard-stat-selected">
            <span>Selected</span><strong>{stats.selected}</strong><small>Offers and successes</small>
          </article>
          <article className="dashboard-stat-card dashboard-stat-rejected">
            <span>Rejected</span><strong>{stats.rejected}</strong><small>Keep moving forward</small>
          </article>
        </div>
        <div className="dashboard-applications-cta">
          <div>
            <h2>Your job search, in one place.</h2>
            <p>Add applications, track status, and keep your next step visible.</p>
          </div>
          <Link className="button button-primary" to="/applications">Manage applications <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </main>
  );
};

export default Dashboard;
