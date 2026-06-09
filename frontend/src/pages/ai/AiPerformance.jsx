import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAiPerformanceReports } from '../../api/ai';
import { BarChartCard } from '../../components/DashboardCharts';
import { getEmail, getRole } from '../../utils/auth';

const RiskBadge = ({ level }) => {
    const normalized = (level || 'LOW').toUpperCase();
    const className = normalized === 'HIGH' ? 'danger' : normalized === 'MEDIUM' ? 'warning text-dark' : 'success';
    return <span className={`badge bg-${className}`}>{normalized}</span>;
};

const AiPerformance = () => {
    const navigate = useNavigate();
    const role = getRole();
    const email = getEmail();
    const [summary, setSummary] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        getAiPerformanceReports()
            .then((res) => setSummary(res.data))
            .catch((err) => {
                console.error(err);
                setError('AI performance reports could not be loaded. Check backend and login token.');
            });
    }, []);

    const reports = useMemo(() => summary?.reports || [], [summary]);

    return (
        <div className="container mt-4 mb-5 page-enter dashboard-page">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h2>🤖 AI Student Performance Advisor</h2>
                    <p className="mb-0 text-light opacity-75">Logged in as <strong>{role}</strong> · {email}</p>
                </div>
                <button className="btn btn-outline-light btn-sm" onClick={() => navigate('/dashboard')}>← Back to Dashboard</button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {!summary && !error && <div className="alert alert-info">Loading AI analysis...</div>}

            {summary && (
                <>
                    <div className="card shadow mb-4 dashboard-glow-card">
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                                <div>
                                    <h4 className="mb-1">AI Risk Overview</h4>
                                    <p className="mb-0 text-muted">Rule-based predictive analysis using attendance, marks, pending assignments, and late submissions.</p>
                                </div>
                                <span className="badge bg-dark">{summary.role}</span>
                            </div>

                            <div className="row g-3 kpi-row">
                                <div className="col-md-3"><div className="border rounded p-3 stat-card"><div className="fs-3">📄</div><div className="text-muted small">Reports</div><div className="fs-4 fw-bold">{summary.totalReports}</div></div></div>
                                <div className="col-md-3"><div className="border rounded p-3 stat-card"><div className="fs-3">🟢</div><div className="text-muted small">Low Risk</div><div className="fs-4 fw-bold">{summary.lowRiskCount}</div></div></div>
                                <div className="col-md-3"><div className="border rounded p-3 stat-card"><div className="fs-3">🟡</div><div className="text-muted small">Medium Risk</div><div className="fs-4 fw-bold">{summary.mediumRiskCount}</div></div></div>
                                <div className="col-md-3"><div className="border rounded p-3 stat-card"><div className="fs-3">🔴</div><div className="text-muted small">High Risk</div><div className="fs-4 fw-bold">{summary.highRiskCount}</div></div></div>
                            </div>

                            <div className="dashboard-chart-grid mt-4">
                                <BarChartCard
                                    title="Risk distribution"
                                    description="Low, medium, and high risk report count."
                                    data={summary.riskDistribution}
                                />
                                <BarChartCard
                                    title="Top risk students"
                                    description="Highest risk score per student."
                                    data={summary.topRiskStudents}
                                    suffix="%"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="card shadow dashboard-glow-card">
                        <div className="card-body">
                            <h4 className="mb-3">Performance Reports</h4>
                            {reports.length === 0 ? (
                                <div className="alert alert-warning mb-0">No AI reports yet. Enroll students in courses, mark attendance, add grades, and create assignments to generate useful analysis.</div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle">
                                        <thead>
                                            <tr>
                                                <th>Student</th>
                                                <th>Course</th>
                                                <th>Attendance</th>
                                                <th>Marks</th>
                                                <th>Pending</th>
                                                <th>Risk</th>
                                                <th>Recommendation</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {reports.map((report) => (
                                                <tr key={`${report.studentId}-${report.courseId}`}>
                                                    <td>
                                                        <strong>{report.studentName}</strong><br />
                                                        <span className="text-muted small">{report.studentEmail}</span>
                                                    </td>
                                                    <td>
                                                        <strong>{report.courseName}</strong><br />
                                                        <span className="text-muted small">{report.courseCode}</span>
                                                    </td>
                                                    <td>{report.attendancePercentage}% <span className="text-muted small">({report.attendanceRecords})</span></td>
                                                    <td>{report.averageMarks} <span className="text-muted small">({report.gradeRecords})</span></td>
                                                    <td>{report.pendingAssignments}</td>
                                                    <td>
                                                        <RiskBadge level={report.riskLevel} />
                                                        <div className="small text-muted mt-1">Score: {report.riskScore}</div>
                                                    </td>
                                                    <td style={{ minWidth: 260 }}>
                                                        <div>{report.recommendation}</div>
                                                        {report.reasons?.length > 0 && (
                                                            <ul className="small text-muted mb-0 mt-1 ps-3">
                                                                {report.reasons.slice(0, 2).map((reason, index) => <li key={index}>{reason}</li>)}
                                                            </ul>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default AiPerformance;
