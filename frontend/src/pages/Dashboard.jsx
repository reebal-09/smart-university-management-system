import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardStats } from '../api/dashboard';
import { getRole, getEmail, clearAuth, isAdmin, isFaculty, isStudent } from '../utils/auth';

const formatValue = (value) => value ?? 0;

const Dashboard = () => {
    const navigate = useNavigate();
    const role = getRole();
    const email = getEmail();
    const [stats, setStats] = useState(null);
    const [statsError, setStatsError] = useState('');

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
                title: 'Admin Dashboard',
                subtitle: 'Manage the university system from one clean workspace.',
                accent: 'admin',
                icon: '🛡️'
            };
        }
        if (isFaculty()) {
            return {
                title: 'Faculty Dashboard',
                subtitle: 'Handle courses, attendance, grades, assignments, and student progress.',
                accent: 'faculty',
                icon: '👨‍🏫'
            };
        }
        return {
            title: 'Student Dashboard',
            subtitle: 'Check your courses, attendance, grades, assignments, and AI guidance.',
            accent: 'student',
            icon: '🎓'
        };
    }, []);

    const cards = useMemo(() => [
        {
            icon: '👨‍🎓',
            title: isStudent() ? 'My Profile' : 'Students',
            text: isAdmin() ? 'Manage student records' : isFaculty() ? 'View students in assigned courses' : 'View your profile',
            path: '/students',
            color: 'primary',
            show: true,
            stat: stats ? (isStudent() ? 'Personal' : `${formatValue(stats.totalStudents)} records`) : 'Open'
        },
        {
            icon: '👨‍🏫',
            title: isFaculty() ? 'My Profile' : 'Faculty',
            text: isAdmin() ? 'Manage faculty accounts' : 'View your faculty profile',
            path: '/faculty',
            color: 'success',
            show: isAdmin() || isFaculty(),
            stat: stats ? (isFaculty() ? 'Personal' : `${formatValue(stats.totalFaculty)} records`) : 'Open'
        },
        {
            icon: '📚',
            title: 'Courses',
            text: isAdmin() ? 'Create and assign courses' : 'View your course list',
            path: '/courses',
            color: 'warning',
            show: true,
            stat: stats ? `${formatValue(isStudent() ? stats.myEnrollments || stats.totalCourses : isFaculty() ? stats.myCourses || stats.totalCourses : stats.totalCourses)} courses` : 'Open'
        },
        {
            icon: '✅',
            title: 'Attendance',
            text: isStudent() ? 'Open detailed attendance stats' : 'Mark and review attendance',
            path: '/attendance',
            color: 'info',
            show: true,
            stat: stats ? `${formatValue(stats.averageAttendancePercentage)}%` : 'Stats'
        },
        {
            icon: '📊',
            title: 'Grades',
            text: isStudent() ? 'Open detailed grade stats' : 'Add and review grades',
            path: '/grades',
            color: 'secondary',
            show: true,
            stat: stats ? `${formatValue(stats.averageMarks)} avg` : 'Stats'
        },
        {
            icon: '📝',
            title: 'Assignments',
            text: isStudent() ? 'View and submit work' : 'Create and check submissions',
            path: '/assignments',
            color: 'primary',
            show: true,
            stat: stats ? `${formatValue(stats.pendingAssignments ?? stats.pendingSubmissions ?? 0)} pending` : 'Open'
        },
        {
            icon: '🤖',
            title: 'AI Advisor',
            text: isStudent() ? 'View your recommendation' : 'Review academic risk reports',
            path: '/ai-performance',
            color: 'success',
            show: true,
            stat: stats ? (stats.highRiskStudents ? `${stats.highRiskStudents} high risk` : 'Normal') : 'Open'
        },
        {
            icon: '🧾',
            title: 'Audit Logs',
            text: 'Review system activity and security history',
            path: '/audit-logs',
            color: 'dark',
            show: isAdmin(),
            stat: 'Bonus'
        },
        {
            icon: '📋',
            title: 'Enrollments',
            text: isAdmin() ? 'Manage course enrollments' : isFaculty() ? 'View course-wise enrollments' : 'View enrolled courses',
            path: '/enrollments',
            color: 'dark',
            show: true,
            stat: stats ? `${formatValue(stats.totalEnrollments || stats.myEnrollments)} entries` : 'Open'
        }
    ], [stats]);

    const focusStats = useMemo(() => {
        if (!stats) return [];
        if (isAdmin()) {
            return [
                ['Students', stats.totalStudents, '👨‍🎓'],
                ['Faculty', stats.totalFaculty, '👨‍🏫'],
                ['Courses', stats.totalCourses, '📚'],
                ['High Risk', stats.highRiskStudents, '⚠️']
            ];
        }
        if (isFaculty()) {
            return [
                ['My Courses', stats.myCourses || stats.totalCourses, '📚'],
                ['Enrollments', stats.totalEnrollments, '📋'],
                ['Attendance', `${stats.averageAttendancePercentage}%`, '✅'],
                ['Pending Grading', stats.pendingSubmissions, '⏳']
            ];
        }
        return [
            ['My Courses', stats.myEnrollments || stats.totalCourses, '📚'],
            ['Attendance', `${stats.averageAttendancePercentage}%`, '✅'],
            ['Average Marks', stats.averageMarks, '📊'],
            ['Pending Work', stats.pendingAssignments, '⏳']
        ];
    }, [stats]);

    return (
        <div className={`container mt-4 mb-5 page-enter dashboard-page focused-dashboard focused-dashboard-${roleInfo.accent}`}>
            <section className="focused-hero">
                <div>
                    <span className="focused-eyebrow">{roleInfo.icon} {role}</span>
                    <h1>{roleInfo.title}</h1>
                    <p>{roleInfo.subtitle}</p>
                </div>
                <div className="focused-user-box">
                    <strong>{email}</strong>
                    <button className="btn btn-danger btn-sm" onClick={handleLogout}>Logout</button>
                </div>
            </section>

            {statsError && <div className="alert alert-danger clean-alert mt-3">{statsError}</div>}
            {!stats && !statsError && <div className="alert alert-info clean-alert mt-3">Loading dashboard stats...</div>}

            {stats && (
                <>
                    <section className="focused-stat-row" aria-label="Important stats">
                        {focusStats.map(([label, value, icon]) => (
                            <div className="focused-stat-card" key={label}>
                                <span>{icon}</span>
                                <div>
                                    <small>{label}</small>
                                    <strong>{formatValue(value)}</strong>
                                </div>
                            </div>
                        ))}
                    </section>

                    <section className="focused-section-title">
                        <div>
                            <h2>Modules</h2>
                            <p>Click a module to open its records and detailed stats.</p>
                        </div>
                    </section>

                    <section className="focused-module-grid">
                        {cards.filter((card) => card.show).map((card) => (
                            <div
                                className={`focused-module-card module-card-${card.color}`}
                                key={card.title}
                                role="button"
                                tabIndex={0}
                                onClick={() => navigate(card.path)}
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter' || event.key === ' ') {
                                        event.preventDefault();
                                        navigate(card.path);
                                    }
                                }}
                            >
                                <div className="focused-module-icon">{card.icon}</div>
                                <div className="focused-module-copy">
                                    <h3>{card.title}</h3>
                                    <p>{card.text}</p>
                                    <span>{card.stat}</span>
                                </div>
                                <b>→</b>
                            </div>
                        ))}
                    </section>
                </>
            )}
        </div>
    );
};

export default Dashboard;
