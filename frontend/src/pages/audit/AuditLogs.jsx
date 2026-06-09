import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuditLogs } from '../../api/audit';

const AuditLogs = () => {
    const navigate = useNavigate();
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const res = await getAuditLogs();
                setLogs(res.data || []);
            } catch (err) {
                console.error(err);
                setError('Unable to load audit logs. Admin access is required.');
            }
        };
        load();
    }, []);

    const filteredLogs = useMemo(() => {
        const value = search.trim().toLowerCase();
        if (!value) return logs;
        return logs.filter((log) => [
            log.action,
            log.entityName,
            log.details,
            log.actorEmail,
            log.actorRole,
            String(log.entityId || '')
        ].some((field) => String(field || '').toLowerCase().includes(value)));
    }, [logs, search]);

    const stats = useMemo(() => {
        const actions = new Set(logs.map((log) => log.action));
        const actors = new Set(logs.map((log) => log.actorEmail).filter(Boolean));
        const entities = new Set(logs.map((log) => log.entityName).filter(Boolean));
        return { actions: actions.size, actors: actors.size, entities: entities.size, total: logs.length };
    }, [logs]);

    return (
        <div className="container page-enter module-detail-page mt-4 mb-5">
            <div className="module-detail-header">
                <div>
                    <span className="module-detail-kicker">Admin security module</span>
                    <h3>Audit Logs</h3>
                    <p>Track important system actions such as account creation, enrollments, attendance, grades, assignments, and submissions.</p>
                </div>
                <button className="btn btn-light" onClick={() => navigate('/dashboard')}>← Dashboard</button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <section className="module-stat-grid">
                <div className="module-stat-card highlight"><span>🧾</span><small>Total logs</small><strong>{stats.total}</strong></div>
                <div className="module-stat-card"><span>⚙️</span><small>Action types</small><strong>{stats.actions}</strong></div>
                <div className="module-stat-card"><span>📦</span><small>Entities</small><strong>{stats.entities}</strong></div>
                <div className="module-stat-card"><span>👤</span><small>Actors</small><strong>{stats.actors}</strong></div>
            </section>

            <div className="clean-work-card">
                <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mb-3">
                    <div>
                        <h5 className="mb-1">Recent Activity</h5>
                        <small className="text-muted">Latest 100 audit records are shown first.</small>
                    </div>
                    <input
                        className="form-control compact-search"
                        placeholder="Search action, entity, actor..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="table-responsive-clean">
                    <table className="table table-hover align-middle">
                        <thead>
                        <tr>
                            <th>Time</th>
                            <th>Action</th>
                            <th>Entity</th>
                            <th>Actor</th>
                            <th>Details</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filteredLogs.map((log) => (
                            <tr key={log.id}>
                                <td>{log.timestamp ? new Date(log.timestamp).toLocaleString() : '-'}</td>
                                <td><span className="badge bg-dark">{log.action}</span></td>
                                <td>{log.entityName} {log.entityId ? `#${log.entityId}` : ''}</td>
                                <td>
                                    <div>{log.actorEmail || 'system'}</div>
                                    <small className="text-muted">{log.actorRole}</small>
                                </td>
                                <td>{log.details}</td>
                            </tr>
                        ))}
                        {filteredLogs.length === 0 && (
                            <tr><td colSpan="5" className="text-center py-4 text-muted">No audit logs found</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AuditLogs;
