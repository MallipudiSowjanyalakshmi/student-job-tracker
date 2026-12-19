import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerStudent } from '../lib/api.js';

const Register = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    const formData = new FormData(event.currentTarget);
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    if (password !== confirmPassword) {
      setError('Your passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await registerStudent({
        name: formData.get('name'),
        email: formData.get('email'),
        password,
      });
      setMessage(data.message);
      navigate('/login', { state: { message: data.message } });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not create your account. Please try again.');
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
        <p>Already have an account? <Link to="/login">Log in</Link></p>
      </header>
      <div className="auth-layout page-width">
        <section className="auth-intro">
          <p className="eyebrow"><span className="eyebrow-dot" /> YOUR CAREER, WITH A PLAN</p>
          <h1>A little more organized. <span>A lot more you.</span></h1>
          <p>Make space for the opportunities that matter. Track every application and take your next career step with confidence.</p>
          <div className="auth-points">
            <span><span aria-hidden="true">✓</span> Keep your job search in one place</span>
            <span><span aria-hidden="true">✓</span> See your progress at a glance</span>
            <span><span aria-hidden="true">✓</span> Stay focused on your next move</span>
          </div>
        </section>
        <section className="auth-card" aria-labelledby="register-title">
          <p className="auth-kicker">START YOUR NEXT CHAPTER</p>
          <h2 id="register-title">Create your account</h2>
          <p className="auth-subtitle">A clearer job search starts here.</p>
          {error && <p className="form-message form-error" role="alert">{error}</p>}
          {message && <p className="form-message form-success" role="status">{message}</p>}
          <form onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Full name</span>
              <input autoComplete="name" name="name" placeholder="Your name" required maxLength={80} />
            </label>
            <label className="form-field">
              <span>Email address</span>
              <input autoComplete="email" name="email" type="email" placeholder="you@example.com" required maxLength={254} />
            </label>
            <label className="form-field">
              <span>Password</span>
              <input autoComplete="new-password" name="password" type="password" placeholder="At least 8 characters" required minLength={8} maxLength={72} />
            </label>
            <label className="form-field">
              <span>Confirm password</span>
              <input autoComplete="new-password" name="confirmPassword" type="password" placeholder="Enter your password again" required minLength={8} maxLength={72} />
            </label>
            <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account…' : 'Create account'} <span aria-hidden="true">↗</span>
            </button>
          </form>
          <p className="auth-switch">Already registered? <Link to="/login">Log in</Link></p>
        </section>
      </div>
    </main>
  );
};

export default Register;
