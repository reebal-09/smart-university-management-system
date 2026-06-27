import { useEffect, useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllFaculty, getMyFacultyProfile, deleteFaculty } from '../../api/faculty';
import { isAdmin, isFaculty } from '../../utils/auth';

const FacultyList = () => {
  const [faculty, setFaculty] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const fetchFaculty = useCallback(async () => {
    try {
      if (isFaculty()) {
        const res = await getMyFacultyProfile();
        setFaculty([res.data]);
      } else {
        const res = await getAllFaculty();
        setFaculty(res.data);
      }
    } catch {
      setError('Unable to fetch faculty data');
    }
  }, []);

  useEffect(() => {
    fetchFaculty();
  }, [fetchFaculty]);

  const filteredFaculty = useMemo(() => {
    const key = search.trim().toLowerCase();
    if (!key) return faculty;
    return faculty.filter((item) => [
      item.facultyId,
      item.firstName,
      item.lastName,
      item.email,
      item.department,
      item.designation,
    ].join(' ').toLowerCase().includes(key));
  }, [faculty, search]);

  const handleDelete = async (id) => {
    if (window.confirm('Delete this faculty member?')) {
      await deleteFaculty(id);
      fetchFaculty();
    }
  };

  return (
    <div className="figma-page">
      <div className="figma-page-head">
        <div>
          <h2>{isFaculty() ? 'My Faculty Profile' : 'Faculty Management'}</h2>
          <p>{isFaculty() ? 'View your faculty profile' : 'View and manage university faculty members'}</p>
        </div>
        {isAdmin() && (
          <button className="figma-primary-btn" onClick={() => navigate('/faculty/add')}>
            ＋ Add Faculty
          </button>
        )}
      </div>

      {error && <div className="figma-alert danger">{error}</div>}
      {isFaculty() && <div className="figma-alert info">Faculty access is limited to your own profile.</div>}

      <section className="figma-panel">
        <div className="figma-table-tools">
          <div className="table-search">
            <span>⌕</span>
            <input
              placeholder="Search faculty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="table-chip">{filteredFaculty.length} record(s)</span>
        </div>

        <div className="figma-table-wrap">
          <table className="figma-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Faculty ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Designation</th>
                {isAdmin() && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredFaculty.map((f) => {
                const initials = `${f.firstName?.[0] || 'F'}${f.lastName?.[0] || ''}`.toUpperCase();
                return (
                  <tr key={f.id}>
                    <td>{f.id}</td>
                    <td><b>{f.facultyId}</b></td>
                    <td>
                      <div className="person-cell">
                        <span>{initials}</span>
                        <div>
                          <strong>{f.firstName} {f.lastName}</strong>
                          <small>{f.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>{f.email}</td>
                    <td>{f.department}</td>
                    <td>{f.designation}</td>
                    {isAdmin() && (
                      <td className="action-cell">
                        <button title="Edit faculty" onClick={() => navigate(`/faculty/edit/${f.id}`)}>✎</button>
                        <button className="danger-action" title="Delete faculty" onClick={() => handleDelete(f.id)}>🗑</button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {filteredFaculty.length === 0 && (
                <tr>
                  <td colSpan={isAdmin() ? 7 : 6} className="empty-cell">No faculty found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default FacultyList;
