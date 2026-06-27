import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardStats } from '../api/dashboard';
import { getEmail, getRole, isAdmin, isFaculty, isStudent } from '../utils/auth';

const safe = (value, fallback = 0) => value ?? fallback;

const monthPoints = [
  { month: 'Jan', value: 4000, faculty: 3100 },
  { month: 'Feb', value: 3000, faculty: 2400 },
  { month: 'Mar', value: 2000, faculty: 9800 },
  { month: 'Apr', value: 2780, faculty: 3900 },
  { month: 'May', value: 1890, faculty: 4800 },
  { month: 'Jun', value: 2390, faculty: 3800 },
  { month: 'Jul', value: 3490, faculty: 4300 },
];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [hoverPoint, setHoverPoint] = useState(null);
  const role = getRole();
  const email = getEmail();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardStats()
      .then((res) => setStats(res.data))
      .catch(() => setError('Dashboard stats could not be loaded. Check backend and login token.'));
  }, []);

  const name = useMemo(() => {
    if (isAdmin()) return 'Alex Admin';
    if (isFaculty()) return 'Faculty Member';
    return 'Student User';
  }, []);

  const cards = useMemo(() => {
    if (!stats) return [];
    if (isAdmin()) {
      return [
        { title: 'Total Students', value: safe(stats.totalStudents), icon: '◉', trend: '+4.5% from last month' },
        { title: 'Total Faculty', value: safe(stats.totalFaculty), icon: '◇', trend: '+1.2% from last month' },
        { title: 'Total Courses', value: safe(stats.totalCourses), icon: '▣', trend: '0% from last month' },
        { title: 'Active Enrollments', value: safe(stats.totalEnrollments), icon: '◎', trend: '+8.4% from last month' },
      ];
    }
    if (isFaculty()) {
      return [
        { title: 'Active Courses', value: safe(stats.myCourses || stats.totalCourses), icon: '▣', trend: 'Assigned to you' },
        { title: 'Students Visible', value: safe(stats.totalStudents), icon: '◉', trend: 'Course based' },
        { title: 'Average Attendance', value: `${safe(stats.averageAttendancePercentage)}%`, icon: '✓', trend: 'Current scope' },
        { title: 'Pending Reviews', value: safe(stats.pendingSubmissions), icon: '▤', trend: 'Assignments' },
      ];
    }
    return [
      { title: 'My Courses', value: safe(stats.myEnrollments || stats.totalCourses), icon: '▣', trend: 'Enrolled courses' },
      { title: 'Attendance', value: `${safe(stats.averageAttendancePercentage)}%`, icon: '✓', trend: 'Current semester' },
      { title: 'Average Marks', value: safe(stats.averageMarks), icon: '★', trend: 'Grade records' },
      { title: 'Pending Work', value: safe(stats.pendingAssignments), icon: '▤', trend: 'Assignments due' },
    ];
  }, [stats]);

  const activity = [
    'New student enrollment completed',
    'Course material updated',
    'Grades posted for a course',
    'Attendance record updated',
    'AI advisor refreshed risk reports',
  ];

  return (
    <div className="figma-dashboard">
      <section className="welcome-banner">
        <h1>{getGreeting()}, <span>{name}</span></h1>
        <p>Welcome to your {role} dashboard. Here's what's happening today.</p>
        {email && <small>Signed in as {email}</small>}
      </section>

      {error && <div className="figma-alert danger">{error}</div>}
      {!stats && !error && <div className="figma-panel">Loading dashboard stats...</div>}

      {stats && (
        <>
          <section className="figma-stats-grid">
            {cards.map((card) => (
              <article className="figma-stat-card" key={card.title}>
                <span className="stat-watermark">{card.icon}</span>
                <p>{card.title}</p>
                <strong>{card.value}</strong>
                <small>{card.trend}</small>
              </article>
            ))}
          </section>

          <section className="figma-dashboard-grid">
            <article className="figma-panel growth-card">
              <h3>⌁ University Growth Activity</h3>
              <div className="fake-chart" role="img" aria-label="University growth chart" onMouseLeave={() => setHoverPoint(null)}>
                <svg viewBox="0 0 760 320">
                  <defs>
                    <linearGradient id="figmaArea" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0" stopColor="#7c3aed" stopOpacity="0.55" />
                      <stop offset="1" stopColor="#7c3aed" stopOpacity="0.03" />
                    </linearGradient>
                  </defs>
                  {[0, 2500, 5000, 7500, 10000].map((tick, idx) => {
                    const y = 290 - idx * 62;
                    return (
                      <g key={tick}>
                        <line x1="70" x2="720" y1={y} y2={y} className="chart-grid" />
                        <text x="52" y={y + 5} className="chart-label" textAnchor="end">{tick}</text>
                      </g>
                    );
                  })}
                  <polygon className="chart-area" points="70,165 165,195 260,230 355,205 450,235 555,218 720,178 720,290 70,290" />
                  <polyline className="chart-line" points="70,165 165,195 260,230 355,205 450,235 555,218 720,178" />
                  {monthPoints.map((item, index) => {
                    const x = 70 + index * 108;
                    const y = 165 + [0, 30, 65, 40, 70, 53, 13][index];
                    return (
                      <g key={item.month} onMouseEnter={() => setHoverPoint({ ...item, x, y })}>
                        <line x1={x} x2={x} y1="70" y2="290" className="chart-hover-line" />
                        <circle cx={x} cy={y} r="7" className="chart-dot" />
                        <circle cx={x} cy={y} r="22" className="chart-hit-area" />
                        <text x={x} y="310" className="chart-label" textAnchor="middle">{item.month}</text>
                      </g>
                    );
                  })}
                  {hoverPoint && (
                    <g className="chart-tooltip">
                      <rect x={Math.min(hoverPoint.x + 14, 598)} y={Math.max(hoverPoint.y - 80, 24)} width="148" height="76" rx="10" />
                      <text x={Math.min(hoverPoint.x + 30, 614)} y={Math.max(hoverPoint.y - 50, 54)} className="tooltip-title">{hoverPoint.month}</text>
                      <text x={Math.min(hoverPoint.x + 30, 614)} y={Math.max(hoverPoint.y - 28, 76)}>students : {hoverPoint.value}</text>
                      <text x={Math.min(hoverPoint.x + 30, 614)} y={Math.max(hoverPoint.y - 8, 96)}>faculty : {hoverPoint.faculty}</text>
                    </g>
                  )}
                </svg>
              </div>
            </article>

            <aside className="figma-panel activity-card">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                {activity.map((item, index) => (
                  <div className="activity-item" key={item}>
                    <span />
                    <div>
                      <p>{item}</p>
                      <small>{index === 0 ? '10 mins ago' : `${index} hour${index > 1 ? 's' : ''} ago`}</small>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </section>

          <section className="figma-module-grid">
            {[
              ['Students', '/students', '◉'],
              ['Faculty', '/faculty', '◇'],
              ['Courses', '/courses', '▣'],
              ['Attendance', '/attendance', '✓'],
              ['Grades', '/grades', '★'],
              ['Assignments', '/assignments', '▤'],
              ['AI Advisor', '/ai-performance', '✦'],
            ].filter(([label]) => !(isStudent() && label === 'Faculty')).map(([label, path, icon]) => (
              <button type="button" className="module-card" key={label} onClick={() => navigate(path)}>
                <span>{icon}</span>
                <b>{label}</b>
                <small>Open module</small>
              </button>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
