import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { clearAuth, getEmail, getRole, isFaculty, isStudent } from '../utils/auth';

const roleLabel = {
  ADMIN: 'Admin',
  FACULTY: 'Faculty',
  STUDENT: 'Student'
};

const roleName = {
  ADMIN: 'Administrator',
  FACULTY: 'Faculty Member',
  STUDENT: 'Student'
};

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: '⌂', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
  { name: 'Students', path: '/students', icon: '◉', roles: ['ADMIN'] },
  { name: 'My Profile', path: '/students', icon: '◉', roles: ['STUDENT'] },
  { name: 'Faculty', path: '/faculty', icon: '◇', roles: ['ADMIN'] },
  { name: 'My Profile', path: '/faculty', icon: '◇', roles: ['FACULTY'] },
  { name: 'Courses', path: '/courses', icon: '▣', roles: ['ADMIN'] },
  { name: 'My Courses', path: '/courses', icon: '▣', roles: ['FACULTY', 'STUDENT'] },
  { name: 'Enrollments', path: '/enrollments', icon: '◎', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
  { name: 'Attendance', path: '/attendance', icon: '✓', roles: ['ADMIN', 'FACULTY'] },
  { name: 'My Attendance', path: '/attendance', icon: '✓', roles: ['STUDENT'] },
  { name: 'Grades', path: '/grades', icon: '★', roles: ['ADMIN', 'FACULTY'] },
  { name: 'My Grades', path: '/grades', icon: '★', roles: ['STUDENT'] },
  { name: 'Assignments', path: '/assignments', icon: '▤', roles: ['ADMIN', 'FACULTY'] },
  { name: 'My Assignments', path: '/assignments', icon: '▤', roles: ['STUDENT'] },
  { name: 'AI Advisor', path: '/ai-performance', icon: '✦', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
  { name: 'Audit Logs', path: '/audit-logs', icon: '☷', roles: ['ADMIN'] },
  { name: 'Settings', path: '/settings', icon: '⚙', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
];

export default function UniversityShell({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const role = getRole() || 'STUDENT';
  const email = getEmail() || 'user@university.com';
  const name = roleName[role] || 'User';

  const visibleItems = useMemo(() => navItems.filter((item) => item.roles.includes(role)), [role]);

  const logout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="figma-shell">
      <div className="figma-orb figma-orb-one" />
      <div className="figma-orb figma-orb-two" />
      <aside className="figma-sidebar">
        <button type="button" className="figma-brand" onClick={() => navigate('/dashboard')}>
          <span className="figma-brand-icon">✦</span>
          <span>
            <strong>Smart Uni</strong>
            <small>Management System</small>
          </span>
        </button>

        <nav className="figma-nav">
          {visibleItems.map((item) => {
            const active = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
            return (
              <button
                type="button"
                key={item.name}
                className={`figma-nav-item ${active ? 'active' : ''}`}
                onClick={() => navigate(item.path)}
              >
                <span className="figma-nav-icon">{item.icon}</span>
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="figma-sidebar-footer">
          <button type="button" className="figma-logout-side" onClick={logout}>
            <span>⎋</span>
            <b>Logout</b>
          </button>
        </div>
      </aside>

      <section className="figma-main">
        <header className="figma-topbar">
          <div className="figma-search">
            <span>⌕</span>
            <input placeholder="Search..." />
          </div>
          <div className="figma-user-group">
            <button type="button" className="figma-bell" aria-label="Notifications">●</button>
            <div className="figma-user-meta">
              <strong>{name}</strong>
              <div>
                <span>{roleLabel[role] || role}</span>
                <small>{email}</small>
              </div>
            </div>
            <div className="figma-avatar">{role === 'ADMIN' ? 'A' : role === 'FACULTY' ? 'F' : 'S'}</div>
          </div>
        </header>

        <main className="figma-content">
          {children}
        </main>
      </section>
    </div>
  );
}
