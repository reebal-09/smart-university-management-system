import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../api/auth';
import { setAuth } from '../../utils/auth';

const accounts = {
  ADMIN: { label: 'Admin', email: 'admin@university.com', password: 'Admin@123' },
  FACULTY: { label: 'Faculty', email: 'faculty.demo@university.com', password: 'Faculty@123' },
  STUDENT: { label: 'Student', email: 'student.demo@university.com', password: 'Student@123' }
};

const Login = () => {
  const [role, setRole] = useState('ADMIN');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const selectRole = (nextRole) => {
    setRole(nextRole);
    setForm({ email: accounts[nextRole].email, password: accounts[nextRole].password });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await login(form);
      setAuth(res.data.token, res.data.role, res.data.email, res.data.userId);
      navigate('/dashboard');
    } catch {
      setError('Invalid email or password');
    }
  };

  return (
    <div className="figma-login-page">
      <div className="login-glow login-glow-one" />
      <div className="login-glow login-glow-two" />

      <section className="figma-login-panel">
        <div className="login-brand-mark">✦</div>
        <h1>Smart University</h1>
        <p>Sign in to your account</p>

        <form className="figma-login-card" onSubmit={handleSubmit}>
          <div className="role-tabs" aria-label="Select Role">
            {Object.entries(accounts).map(([key, item]) => (
              <button
                type="button"
                key={key}
                className={role === key ? 'active' : ''}
                onClick={() => selectRole(key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {error && <div className="figma-error">{error}</div>}

          <label>Email Address</label>
          <input
            type="email"
            placeholder="e.g. admin@university.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            autoComplete="username"
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            autoComplete="current-password"
            required
          />

          <button type="submit" className="figma-login-submit">
            Sign In <span>→</span>
          </button>

          <div className="demo-hint">
            <b>Quick demo accounts</b>
            <small>Admin: admin@university.com / Admin@123</small>
            <small>Faculty and Student use the default passwords created from Admin panel.</small>
          </div>
        </form>
        <footer>© 2026 Smart University Management System.</footer>
      </section>
    </div>
  );
};

export default Login;
