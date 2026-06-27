import { getEmail, getRole } from '../utils/auth';

export default function Settings() {
  const role = getRole() || 'USER';
  const email = getEmail() || 'user@university.com';
  const fullName = role === 'ADMIN' ? 'Alex Admin' : role === 'FACULTY' ? 'Faculty Member' : 'Student User';

  return (
    <div className="figma-page settings-page">
      <div className="figma-page-head">
        <div>
          <h2>Settings</h2>
          <p>Manage your account preferences and application settings</p>
        </div>
      </div>

      <section className="figma-panel settings-panel">
        <h3>Profile Information</h3>
        <div className="settings-form-grid">
          <label>
            Full Name
            <input value={fullName} readOnly />
          </label>
          <label>
            Email Address
            <input value={email} readOnly />
          </label>
        </div>
        <button className="figma-primary-btn" type="button">Save Changes</button>
      </section>

      <section className="figma-panel settings-panel">
        <h3>Preferences</h3>
        <div className="preference-row">
          <div>
            <strong>Email Notifications</strong>
            <p>Receive alerts and updates via email</p>
          </div>
          <span className="toggle-on"><i /></span>
        </div>
        <div className="preference-row">
          <div>
            <strong>Dark Mode</strong>
            <p>Cosmic theme is enabled by default</p>
          </div>
          <span className="toggle-on"><i /></span>
        </div>
      </section>
    </div>
  );
}
