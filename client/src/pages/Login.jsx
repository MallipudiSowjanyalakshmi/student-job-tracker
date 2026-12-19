import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginStudent } from '../lib/api.js';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message] = useState(location.state?.message || '');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);

    try {
      await loginStudent({
        email: formData.get('email'),
        password: formData.get('password'),
      });
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not log you in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <header className="auth-top page-width">
        <Link className="brand" to="/" aria-label="Trackwise home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>trackwise</span>
        </Link>
        <p>New to Trackwise? <Link to="/register">Create an account</Link></p>
      </header>
      <div className="auth-layout page-width">
        <section className="auth-intro">
          <p className="eyebrow"><span className="eyebrow-dot" /> YOUR CAREER, WITH A PLAN</p>
          <h1>Pick up right where <span>you left off.</span></h1>
          <p>Your applications, progress, and next steps are all in one calm, clear place.</p>
          <div className="auth-points">
            <span><span aria-hidden="true">✓</span> Your search, all in one place</span>
            <span><span aria-hidden="true">✓</span> Your next step, easy to find</span>
            <span><span aria-hidden="true">✓</span> Your goals, moving forward</span>
          </div>
        </section>
        <section className="auth-card auth-card-login" aria-labelledby="login-title">
          <p className="auth-kicker">WELCOME BACK</p>
          <h2 id="login-title">Log in to Trackwise</h2>
          <p className="auth-subtitle">Good to have you back.</p>
          {message && <p className="form-message form-success" role="status">{message}</p>}
          {error && <p className="form-message form-error" role="alert">{error}</p>}
          <form onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Email address</span>
              <input autoComplete="email" name="email" type="email" placeholder="you@example.com" required maxLength={254} />
            </label>
            <label className="form-field">
              <span>Password</span>
              <input autoComplete="current-password" name="password" type="password" placeholder="Your password" required />
            </label>
            <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Logging in…' : 'Log in'} <span aria-hidden="true">↗</span>
            </button>
          </form>
          <p className="auth-switch">New to Trackwise? <Link to="/register">Create an account</Link></p>
        </section>
      </div>
    </main>
  );
};

export default Login;
