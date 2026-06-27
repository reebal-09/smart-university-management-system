import { useEffect, useMemo, useState } from 'react';
import { getAiPerformanceReports } from '../../api/ai';
import { getEmail, getRole } from '../../utils/auth';

const AiPerformance = () => {
  const role = getRole();
  const email = getEmail();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getAiPerformanceReports()
      .then((res) => setSummary(res.data))
      .catch(() => setError('AI performance reports could not be loaded. Check backend and login token.'));
  }, []);

  const reports = useMemo(() => summary?.reports || [], [summary]);
  const highRiskReports = reports.filter((report) => (report.riskLevel || '').toUpperCase() === 'HIGH');

  return (
    <div className="figma-page ai-page">
      <div className="ai-head">
        <h2>✦ AI Performance Advisor</h2>
        <p>Advanced predictive analytics for student academic success.</p>
        <small>Logged in as {role} · {email}</small>
      </div>

      <div className="advisor-note">ⓘ This advisor uses attendance, grades, and assignment activity to calculate academic risk. The model updates based on continuous assessment data.</div>

      {error && <div className="figma-alert danger">{error}</div>}
      {!summary && !error && <div className="figma-panel">Loading AI analysis...</div>}

      {summary && (
        <>
          <section className="risk-grid">
            <article className="risk-card low">
              <span>♢</span>
              <p>Low Risk Students</p>
              <strong>{summary.lowRiskCount}</strong>
              <div><i style={{ width: '82%' }} /></div>
              <small>Stable performance records</small>
            </article>
            <article className="risk-card medium">
              <span>⚠</span>
              <p>Medium Risk Students</p>
              <strong>{summary.mediumRiskCount}</strong>
              <div><i style={{ width: '28%' }} /></div>
              <small>Need academic attention</small>
            </article>
            <article className="risk-card high">
              <span>△</span>
              <p>High Risk Students</p>
              <strong>{summary.highRiskCount}</strong>
              <div><i style={{ width: '10%' }} /></div>
              <small>Immediate support required</small>
            </article>
          </section>

          <section className="figma-panel high-risk-panel">
            <h3>High Risk Alert - Immediate Action Recommended</h3>
            {highRiskReports.length === 0 ? (
              <div className="empty-cell">No high risk students detected.</div>
            ) : (
              <div className="high-risk-list">
                {highRiskReports.slice(0, 6).map((report) => (
                  <div className="high-risk-item" key={`${report.studentId}-${report.courseId}`}>
                    <span>{report.studentName?.[0] || 'S'}</span>
                    <div>
                      <strong>{report.studentName}</strong>
                      <small>{report.reasons?.[0] || report.recommendation}</small>
                    </div>
                    <div className="risk-gpa">
                      <small>Risk Score</small>
                      <b>{report.riskScore}</b>
                    </div>
                    <button type="button">Intervene</button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="figma-panel">
            <h3>Performance Reports</h3>
            <div className="figma-table-wrap mt-3">
              <table className="figma-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Attendance</th>
                    <th>Marks</th>
                    <th>Risk</th>
                    <th>Recommendation</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={`${report.studentId}-${report.courseId}`}>
                      <td><strong>{report.studentName}</strong><small>{report.studentEmail}</small></td>
                      <td><strong>{report.courseName}</strong><small>{report.courseCode}</small></td>
                      <td>{report.attendancePercentage}%</td>
                      <td>{report.averageMarks}</td>
                      <td><span className={`status-pill ${(report.riskLevel || 'LOW').toLowerCase()}`}>{report.riskLevel}</span></td>
                      <td>{report.recommendation}</td>
                    </tr>
                  ))}
                  {reports.length === 0 && <tr><td colSpan="6" className="empty-cell">No AI reports yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default AiPerformance;
