import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApplicationForm from '../components/ApplicationForm.jsx';
import {
  createApplication,
  deleteApplication,
  getApplications,
  logoutStudent,
  updateApplication,
} from '../lib/api.js';

const statuses = ['All', 'Applied', 'Interview', 'Selected', 'Rejected'];

const formatDate = (date) =>
  new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(date));

const formatSalary = (salary) =>
  salary == null
    ? 'Salary not listed'
    : `${new Intl.NumberFormat().format(salary)} / year`;

const Applications = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadApplications = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const { data } = await getApplications({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== 'All' ? { status } : {}),
      });
      setApplications(data.applications);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      setError(requestError.response?.data?.message || 'We could not load your applications.');
    } finally {
      setIsLoading(false);
    }
  }, [navigate, search, status]);

  useEffect(() => {
    const timer = window.setTimeout(loadApplications, 180);
    return () => window.clearTimeout(timer);
  }, [loadApplications]);

  const saveApplication = async (values) => {
    setIsSaving(true);
    setError('');
    setNotice('');
    try {
      if (editing) {
        await updateApplication(editing._id, values);
        setNotice('Application updated.');
      } else {
        await createApplication(values);
        setNotice('Application added.');
      }
      setEditing(null);
      setIsFormOpen(false);
      await loadApplications();
    } catch (requestError) {
      throw new Error(requestError.response?.data?.message || 'We could not save this application. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const removeApplication = async (application) => {
    if (!window.confirm(`Delete your ${application.role} application at ${application.company}?`)) return;
    setError('');
    setNotice('');
    try {
      await deleteApplication(application._id);
      setNotice('Application deleted.');
      await loadApplications();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not delete this application.');
    }
  };

  const handleLogout = async () => {
    try {
      await logoutStudent();
      navigate('/login', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not log you out. Please try again.');
    }
  };

  return (
    <main className="applications-page">
      <header className="site-header">
        <nav className="navigation page-width" aria-label="Main navigation">
          <Link className="brand" to="/" aria-label="Trackwise home">
            <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
            <span>trackwise</span>
          </Link>
          <div className="applications-nav">
            <Link to="/dashboard">Dashboard</Link>
            <button className="button button-text" type="button" onClick={handleLogout}>Log out</button>
          </div>
        </nav>
      </header>

      <section className="applications-content page-width">
        <div className="applications-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" /> YOUR OPPORTUNITIES</p>
            <h1>Applications</h1>
            <p>Keep track of every next step, all in one place.</p>
          </div>
          <button className="button button-primary" type="button" onClick={() => {
            setEditing(null);
            setIsFormOpen(true);
          }}>
            <span aria-hidden="true">＋</span> Add application
          </button>
        </div>

        {notice && <p className="form-message form-success" role="status">{notice}</p>}
        {error && <p className="form-message form-error" role="alert">{error}</p>}

        <div className="application-toolbar">
          <label className="application-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search company or job role"
              aria-label="Search company or job role"
            />
          </label>
          <label className="status-filter">
            <span>Status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by status">
              {statuses.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>

        {isLoading ? (
          <div className="applications-loading" role="status">Loading your applications…</div>
        ) : applications.length === 0 ? (
          <div className="applications-empty">
            <span className="empty-mark" aria-hidden="true">✳</span>
            <h2>{search || status !== 'All' ? 'No matching applications' : 'Your next opportunity starts here.'}</h2>
            <p>
              {search || status !== 'All'
                ? 'Try another search or status filter.'
                : 'Add an application to start keeping your job search organized.'}
            </p>
            {!search && status === 'All' && (
              <button className="button button-primary" type="button" onClick={() => {
                setEditing(null);
                setIsFormOpen(true);
              }}>
                Add your first application
              </button>
            )}
          </div>
        ) : (
          <div className="application-list-panel">
            <div className="application-list-header">
              <span>{applications.length} {applications.length === 1 ? 'application' : 'applications'}</span>
              <span>Most recent first</span>
            </div>
            <div className="application-cards">
              {applications.map((application) => (
                <article className="managed-application-card" key={application._id}>
                  <div className="managed-company-mark" aria-hidden="true">{application.company.charAt(0).toUpperCase()}</div>
                  <div className="managed-application-main">
                    <div className="managed-application-title">
                      <div>
                        <h2>{application.role}</h2>
                        <p>{application.company} <span>·</span> {application.location}</p>
                      </div>
                      <span className={`application-status status-${application.status.toLowerCase()}`}>
                        <span />{application.status}
                      </span>
                    </div>
                    <div className="managed-application-meta">
                      <span>Applied {formatDate(application.applicationDate)}</span>
                      <span>{formatSalary(application.salary)}</span>
                      {application.jobLink && (
                        <a href={application.jobLink} target="_blank" rel="noreferrer">Job listing <span aria-hidden="true">↗</span></a>
                      )}
                    </div>
                    {application.notes && <p className="managed-application-notes">{application.notes}</p>}
                  </div>
                  <div className="managed-application-actions">
                    <button className="button button-outline" type="button" onClick={() => {
                      setEditing(application);
                      setIsFormOpen(true);
                    }}>Edit</button>
                    <button className="button button-danger" type="button" onClick={() => removeApplication(application)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {isFormOpen && (
        <div className="application-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !isSaving) setIsFormOpen(false);
        }}>
          <section className="application-modal" role="dialog" aria-modal="true" aria-labelledby="application-form-title">
            <div className="application-modal-heading">
              <div>
                <p className="auth-kicker">{editing ? 'UPDATE YOUR TRACKER' : 'ADD TO YOUR TRACKER'}</p>
                <h2 id="application-form-title">{editing ? 'Edit application' : 'Add an application'}</h2>
              </div>
              <button className="modal-close" type="button" onClick={() => setIsFormOpen(false)} disabled={isSaving} aria-label="Close form">×</button>
            </div>
            <ApplicationForm
              key={editing?._id || 'new'}
              application={editing}
              isSaving={isSaving}
              onCancel={() => setIsFormOpen(false)}
              onSave={saveApplication}
            />
          </section>
        </div>
      )}
    </main>
  );
};

export default Applications;
