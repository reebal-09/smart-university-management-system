import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardStats } from '../api/dashboard';
import { getRole, getEmail, clearAuth, isAdmin, isFaculty, isStudent } from '../utils/auth';

const value = (input, fallback = 0) => input ?? fallback;

const Dashboard = () => {
    const navigate = useNavigate();
    const role = getRole();
    const email = getEmail();
    const [stats, setStats] = useState(null);
    const [statsError, setStatsError] = useState('');
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    useEffect(() => {
        getDashboardStats()
            .then((res) => setStats(res.data))
            .catch((err) => {
                console.error(err);
                setStatsError('Dashboard stats could not be loaded. Check backend and login token.');
            });
    }, []);

    const handleLogout = () => {
        clearAuth();
        navigate('/login');
    };

    const roleInfo = useMemo(() => {
        if (isAdmin()) {
            return {
                label: 'ADMIN',
                title: 'Admin Dashboard',
                welcome: 'Control center',
                subtitle: 'Manage students, faculty, courses, enrollments, analytics, security logs, and university operations.',
                avatarName: 'Admin User',
                roleIcon: '🛡️',
                accent: 'admin'
            };
        }
        if (isFaculty()) {
            return {
                label: 'FACULTY',
                title: 'Faculty Dashboard',
                welcome: 'Welcome back,',
                subtitle: 'Track your assigned courses, mark attendance, grade students, review submissions, and monitor progress.',
                avatarName: 'Faculty Member',
                roleIcon: '👨‍🏫',
                accent: 'faculty'
            };
        }
        return {
            label: 'STUDENT',
            title: 'Student Dashboard',
            welcome: 'Welcome back,',
            subtitle: 'Track your academics, stay on top of your goals, and get AI-powered guidance.',
            avatarName: 'Student One',
            roleIcon: '🎓',
            accent: 'student'
        };
    }, []);

    const sidebarItems = useMemo(() => {
        if (isAdmin()) {
            return [
                { icon: '⌂', label: 'Dashboard', path: '/dashboard', show: true, active: true },
                { icon: '👨‍🎓', label: 'Students', path: '/students', show: true },
                { icon: '👨‍🏫', label: 'Faculty', path: '/faculty', show: true },
                { icon: '📖', label: 'Courses', path: '/courses', show: true },
                { icon: '🎓', label: 'Enrollments', path: '/enrollments', show: true },
                { icon: '☑', label: 'Attendance', path: '/attendance', show: true },
                { icon: '▥', label: 'Grades', path: '/grades', show: true },
                { icon: '▤', label: 'Assignments', path: '/assignments', show: true },
                { icon: '🤖', label: 'AI Advisor', path: '/ai-performance', show: true },
                { icon: '🧾', label: 'Audit Logs', path: '/audit-logs', show: true }
            ];
        }

        return [
            { icon: '⌂', label: 'Dashboard', path: '/dashboard', show: true, active: true },
            { icon: '👤', label: isFaculty() ? 'My Profile' : 'My Profile', path: isFaculty() ? '/faculty' : '/students', show: true },
            { icon: '📖', label: 'Courses', path: '/courses', show: true },
            { icon: '🎓', label: 'Enrollments', path: '/enrollments', show: true },
            { icon: '☑', label: 'Attendance', path: '/attendance', show: true },
            { icon: '▥', label: 'Grades', path: '/grades', show: true },
            { icon: '▤', label: 'Assignments', path: '/assignments', show: true },
            { icon: '🤖', label: 'AI Advisor', path: '/ai-performance', show: true }
        ];
    }, []);

    const topStats = useMemo(() => {
        if (!stats) return [];
        if (isAdmin()) {
            return [
                { icon: '👨‍🎓', label: 'Students', value: value(stats.totalStudents), hint: 'Registered records', tone: 'purple' },
                { icon: '👨‍🏫', label: 'Faculty', value: value(stats.totalFaculty), hint: 'Active faculty', tone: 'green' },
                { icon: '📚', label: 'Courses', value: value(stats.totalCourses), hint: 'Available courses', tone: 'blue' },
                { icon: '⚠️', label: 'High Risk', value: value(stats.highRiskStudents), hint: 'AI flagged students', tone: 'orange' }
            ];
        }
        if (isFaculty()) {
            return [
                { icon: '📚', label: 'My Courses', value: value(stats.myCourses || stats.totalCourses), hint: 'Assigned courses', tone: 'purple' },
                { icon: '☑', label: 'Attendance', value: `${value(stats.averageAttendancePercentage)}%`, hint: 'Visible role data', tone: 'green' },
                { icon: '▥', label: 'Average Marks', value: value(stats.averageMarks), hint: 'Course average', tone: 'blue' },
                { icon: '⏳', label: 'Pending Grading', value: value(stats.pendingSubmissions), hint: 'Needs review', tone: 'orange' }
            ];
        }
        return [
            { icon: '📚', label: 'My Courses', value: value(stats.myEnrollments || stats.totalCourses), hint: 'Active courses', tone: 'purple' },
            { icon: '☑', label: 'Attendance', value: `${value(stats.averageAttendancePercentage)}%`, hint: 'This semester', tone: 'green' },
            { icon: '▥', label: 'Average Marks', value: value(stats.averageMarks), hint: 'Overall average', tone: 'blue' },
            { icon: '⏳', label: 'Pending Work', value: value(stats.pendingAssignments), hint: 'Due soon', tone: 'orange' }
        ];
    }, [stats]);

    const quickActions = useMemo(() => {
        const common = [
            {
                icon: '📚',
                title: isStudent() ? 'My Courses' : 'Courses',
                description: isAdmin() ? 'Create and assign courses.' : 'View courses and details.',
                button: isAdmin() ? 'Manage Courses' : 'View Courses',
                path: '/courses',
                tone: 'purple'
            },
            {
                icon: '☑',
                title: 'Attendance',
                description: isStudent() ? 'Check your attendance and history.' : 'Mark and review attendance.',
                button: isStudent() ? 'View Attendance' : 'Open Attendance',
                path: '/attendance',
                tone: 'green'
            },
            {
                icon: '▥',
                title: 'Grades',
                description: isStudent() ? 'Explore your grades and performance.' : 'Add and review grades.',
                button: isStudent() ? 'View Grades' : 'Open Grades',
                path: '/grades',
                tone: 'blue'
            },
            {
                icon: '▤',
                title: 'Assignments',
                description: isStudent() ? 'View assignments and submission status.' : 'Create assignments and check submissions.',
                button: isStudent() ? 'View Assignments' : 'Open Assignments',
                path: '/assignments',
                tone: 'orange'
            }
        ];

        if (isAdmin()) {
            return [
                { icon: '👨‍🎓', title: 'Students', description: 'Create, edit, and manage student records.', button: 'Manage Students', path: '/students', tone: 'purple' },
                { icon: '👨‍🏫', title: 'Faculty', description: 'Manage faculty profiles and accounts.', button: 'Manage Faculty', path: '/faculty', tone: 'green' },
                common[0],
                { icon: '🎓', title: 'Enrollments', description: 'Assign students to courses and manage enrollment status.', button: 'Manage Enrollments', path: '/enrollments', tone: 'orange' },
                { icon: '☑', title: 'Attendance', description: 'Review attendance across courses.', button: 'Open Attendance', path: '/attendance', tone: 'green' },
                { icon: '🧾', title: 'Audit Logs', description: 'Review system activity and security events.', button: 'View Logs', path: '/audit-logs', tone: 'blue' }
            ];
        }
        return common;
    }, []);

    const miniItems = useMemo(() => {
        if (!stats) return [];
        return [
            { label: 'Enrollments', value: value(stats.totalEnrollments || stats.myEnrollments), path: '/enrollments' },
            { label: 'Assignments', value: value(stats.totalAssignments), path: '/assignments' },
            { label: 'Submissions', value: value(stats.totalSubmissions), path: '/assignments' },
            { label: 'AI risk', value: stats.highRiskStudents ? `${stats.highRiskStudents} flagged` : 'Normal', path: '/ai-performance' }
        ];
    }, [stats]);

    return (
        <main className={`cosmic-shell cosmic-${roleInfo.accent} ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <aside className="cosmic-sidebar" aria-label="University navigation">
                <button
                    type="button"
                    className="cosmic-menu-btn"
                    onClick={() => setSidebarCollapsed((current) => !current)}
                    aria-label="Toggle sidebar"
                >
                    <span />
                    <span />
                    <span />
                </button>

                <div className="cosmic-brand" onClick={() => navigate('/dashboard')} role="button" tabIndex={0}>
                    <div className="cosmic-logo">📘</div>
                    <div className="cosmic-brand-text">
                        <strong>UniVerse</strong>
                        <small>Management System</small>
                    </div>
                </div>

                <nav className="cosmic-nav">
                    {sidebarItems.filter((item) => item.show).map((item) => (
                        <button
                            type="button"
                            key={item.label}
                            className={`cosmic-nav-item ${item.active ? 'active' : ''}`}
                            onClick={() => navigate(item.path)}
                            title={item.label}
                        >
                            <span className="cosmic-nav-icon">{item.icon}</span>
                            <span className="cosmic-nav-label">{item.label}</span>
                        </button>
                    ))}
                </nav>

                <button type="button" className="cosmic-profile-mini" onClick={() => navigate(isFaculty() ? '/faculty' : '/students')}>
                    <span className="cosmic-avatar">{roleInfo.roleIcon}</span>
                    <span className="cosmic-profile-text">
                        <strong>{roleInfo.avatarName}</strong>
                        <small>{email}</small>
                    </span>
                    <b>›</b>
                </button>
            </aside>

            <section className="cosmic-content page-enter">
                <header className="cosmic-hero-panel">
                    <div className="cosmic-hero-copy">
                        <span className="cosmic-role-badge">{roleInfo.roleIcon} {roleInfo.label}</span>
                        <p className="cosmic-welcome">{roleInfo.welcome}</p>
                        <h1>{roleInfo.title}</h1>
                        <p className="cosmic-subtitle">{roleInfo.subtitle}</p>
                    </div>
                    <div className="cosmic-account-card">
                        <span className="cosmic-mail">✉</span>
                        <strong>{email}</strong>
                        <button type="button" className="cosmic-logout" onClick={handleLogout}>Logout</button>
                    </div>
                </header>

                {statsError && <div className="alert alert-danger clean-alert mt-3">{statsError}</div>}
                {!stats && !statsError && <div className="cosmic-loading-card">Loading dashboard stats...</div>}

                {stats && (
                    <>
                        <section className="cosmic-stat-grid" aria-label="Important stats">
                            {topStats.map((item) => (
                                <article className={`cosmic-stat-card tone-${item.tone}`} key={item.label}>
                                    <span className="cosmic-stat-icon">{item.icon}</span>
                                    <div>
                                        <small>{item.label}</small>
                                        <strong>{item.value}</strong>
                                        <p>{item.hint}</p>
                                    </div>
                                </article>
                            ))}
                        </section>

                        <section className="cosmic-section-heading">
                            <div>
                                <h2>Quick Actions</h2>
                                <p>Access your most important academic tools.</p>
                            </div>
                        </section>

                        <section className="cosmic-action-grid">
                            {quickActions.map((action) => (
                                <article className={`cosmic-action-card tone-${action.tone}`} key={action.title}>
                                    <span className="cosmic-action-icon">{action.icon}</span>
                                    <h3>{action.title}</h3>
                                    <p>{action.description}</p>
                                    <button type="button" onClick={() => navigate(action.path)}>
                                        {action.button}
                                        <span>→</span>
                                    </button>
                                </article>
                            ))}
                        </section>

                        <section className="cosmic-bottom-row">
                            <article className="cosmic-deadline-panel">
                                <div className="cosmic-panel-title">
                                    <span>📅</span>
                                    <div>
                                        <h3>{isAdmin() ? 'System Snapshot' : isFaculty() ? 'Teaching Snapshot' : 'Upcoming Deadlines'}</h3>
                                        <p>{isStudent() ? 'Stay ahead of your schedule.' : 'Keep your workspace under control.'}</p>
                                    </div>
                                    <button type="button" onClick={() => navigate('/assignments')}>View all ›</button>
                                </div>
                                <div className="cosmic-deadline-item">
                                    <span className="cosmic-dot" />
                                    <strong>{isStudent() ? 'Pending assignment work' : 'Assignments and submissions'}</strong>
                                    <small>{value(stats.pendingAssignments ?? stats.pendingSubmissions)} pending</small>
                                    <em>{stats.highRiskStudents ? `${stats.highRiskStudents} risk flags` : 'Normal'}</em>
                                </div>
                            </article>

                            <article className="cosmic-mini-panel">
                                <h3>Module Overview</h3>
                                <div className="cosmic-mini-grid">
                                    {miniItems.map((item) => (
                                        <button type="button" key={item.label} onClick={() => navigate(item.path)}>
                                            <small>{item.label}</small>
                                            <strong>{item.value}</strong>
                                        </button>
                                    ))}
                                </div>
                            </article>
                        </section>
                    </>
                )}
            </section>
        </main>
    );
};

export default Dashboard;
