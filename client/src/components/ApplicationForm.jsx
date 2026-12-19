import { useState } from 'react';

const blankApplication = {
  company: '',
  role: '',
  location: '',
  applicationDate: new Date().toISOString().slice(0, 10),
  salary: '',
  jobLink: '',
  status: 'Applied',
  notes: '',
};

const ApplicationForm = ({ application, isSaving, onCancel, onSave }) => {
  const [values, setValues] = useState(() => ({
    ...blankApplication,
    ...(application
      ? {
          ...application,
          applicationDate: new Date(application.applicationDate).toISOString().slice(0, 10),
          salary: application.salary ?? '',
        }
      : {}),
  }));
  const [error, setError] = useState('');

  const updateField = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await onSave({
        ...values,
        salary: values.salary === '' ? null : Number(values.salary),
      });
    } catch (saveError) {
      setError(saveError.message || 'We could not save this application. Please try again.');
    }
  };

  return (
    <form className="application-form" onSubmit={handleSubmit}>
      {error && <p className="form-message form-error" role="alert">{error}</p>}
      <div className="application-form-grid">
        <label className="form-field">
          <span>Company name *</span>
          <input autoFocus name="company" value={values.company} onChange={updateField} required maxLength={120} />
        </label>
        <label className="form-field">
          <span>Job role *</span>
          <input name="role" value={values.role} onChange={updateField} required maxLength={120} />
        </label>
        <label className="form-field">
          <span>Location *</span>
          <input name="location" value={values.location} onChange={updateField} required maxLength={120} />
        </label>
        <label className="form-field">
          <span>Application date *</span>
          <input name="applicationDate" type="date" value={values.applicationDate} onChange={updateField} required />
        </label>
        <label className="form-field">
          <span>Salary (annual)</span>
          <input name="salary" type="number" value={values.salary} onChange={updateField} min="0" step="1" placeholder="e.g. 65000" />
        </label>
        <label className="form-field">
          <span>Application status</span>
          <select name="status" value={values.status} onChange={updateField}>
            <option>Applied</option>
            <option>Interview</option>
            <option>Selected</option>
            <option>Rejected</option>
          </select>
        </label>
        <label className="form-field form-field-wide">
          <span>Job link</span>
          <input name="jobLink" type="url" value={values.jobLink} onChange={updateField} maxLength={2048} placeholder="https://…" />
        </label>
        <label className="form-field form-field-wide">
          <span>Notes</span>
          <textarea name="notes" value={values.notes} onChange={updateField} maxLength={3000} rows="4" placeholder="Add reminders, contacts, or next steps…" />
        </label>
      </div>
      <div className="application-form-actions">
        <button className="button button-outline" type="button" onClick={onCancel} disabled={isSaving}>Cancel</button>
        <button className="button button-primary" type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : application ? 'Save changes' : 'Add application'}
        </button>
      </div>
    </form>
  );
};

export default ApplicationForm;
