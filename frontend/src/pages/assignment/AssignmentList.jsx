import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllCourses, getMyFacultyCourses } from '../../api/course';
import {
    createAssignment,
    getAssignments,
    getVisibleSubmissions,
    gradeSubmission,
    submitAssignment
} from '../../api/assignment';
import { isAdmin, isFaculty, isStudent } from '../../utils/auth';

const API_ROOT = 'http://localhost:8080';

const AssignmentList = () => {
    const navigate = useNavigate();
    const [assignments, setAssignments] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [courses, setCourses] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ courseId: '', title: '', description: '', dueDate: '', file: null });
    const [submissionFiles, setSubmissionFiles] = useState({});
    const [gradeForms, setGradeForms] = useState({});

    const loadData = async () => {
        try {
            setLoading(true);
            setError('');
            const assignmentRes = await getAssignments();
            setAssignments(assignmentRes.data);

            const submissionRes = await getVisibleSubmissions();
            setSubmissions(submissionRes.data);

            if (isAdmin() || isFaculty()) {
                const courseRes = isFaculty() ? await getMyFacultyCourses() : await getAllCourses();
                setCourses(courseRes.data);
            }
        } catch (err) {
            console.error(err);
            setError(err?.response?.data?.error || 'Unable to load assignment data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const data = new FormData();
            data.append('courseId', form.courseId);
            data.append('title', form.title);
            data.append('description', form.description || '');
            if (form.dueDate) data.append('dueDate', form.dueDate);
            if (form.file) data.append('file', form.file);
            await createAssignment(data);
            alert('Assignment created successfully!');
            setForm({ courseId: '', title: '', description: '', dueDate: '', file: null });
            await loadData();
        } catch (err) {
            console.error(err);
            alert(err?.response?.data?.error || 'Could not create assignment');
        }
    };

    const handleSubmitAssignment = async (assignmentId) => {
        try {
            const file = submissionFiles[assignmentId];
            if (!file) {
                alert('Please choose a file first.');
                return;
            }
            const data = new FormData();
            data.append('file', file);
            await submitAssignment(assignmentId, data);
            alert('Assignment submitted successfully!');
            setSubmissionFiles({ ...submissionFiles, [assignmentId]: null });
            await loadData();
        } catch (err) {
            console.error(err);
            alert(err?.response?.data?.error || 'Could not submit assignment');
        }
    };

    const handleGrade = async (submissionId) => {
        try {
            const gradeForm = gradeForms[submissionId] || {};
            if (gradeForm.marks === undefined || gradeForm.marks === '') {
                alert('Enter marks first.');
                return;
            }
            await gradeSubmission(submissionId, gradeForm.marks, gradeForm.feedback || '');
            alert('Submission graded successfully!');
            await loadData();
        } catch (err) {
            console.error(err);
            alert(err?.response?.data?.error || 'Could not grade submission');
        }
    };

    const fileLink = (fileUrl, label = 'Download') => {
        if (!fileUrl) return <span className="text-muted">No file</span>;
        return <a href={`${API_ROOT}${fileUrl}`} target="_blank" rel="noreferrer">{label}</a>;
    };

    return (
        <div className="container page-enter mt-4 mb-5">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>📝 Assignments</h3>
                <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>← Back</button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {loading && <div className="alert alert-info">Loading assignments...</div>}
            {isStudent() && <div className="alert alert-info">Student access is limited to assignments from your enrolled courses and your own submissions.</div>}
            {isFaculty() && <div className="alert alert-info">Faculty can create assignments and grade submissions only for assigned courses.</div>}

            {(isAdmin() || isFaculty()) && (
                <div className="card shadow mb-4">
                    <div className="card-body">
                        <h5>Create Assignment</h5>
                        <form onSubmit={handleCreate}>
                            <div className="row g-3">
                                <div className="col-md-3">
                                    <label className="form-label">Course</label>
                                    <select className="form-select" value={form.courseId}
                                            onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                                            required>
                                        <option value="">Select Course</option>
                                        {courses.map((c) => (
                                            <option key={c.id} value={c.id}>{c.courseName}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-3">
                                    <label className="form-label">Title</label>
                                    <input className="form-control" value={form.title}
                                           onChange={(e) => setForm({ ...form, title: e.target.value })}
                                           required />
                                </div>
                                <div className="col-md-2">
                                    <label className="form-label">Due Date</label>
                                    <input type="date" className="form-control" value={form.dueDate}
                                           onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label">Attachment (optional)</label>
                                    <input type="file" className="form-control"
                                           onChange={(e) => setForm({ ...form, file: e.target.files[0] })} />
                                </div>
                                <div className="col-md-10">
                                    <label className="form-label">Description</label>
                                    <textarea className="form-control" rows="2" value={form.description}
                                              onChange={(e) => setForm({ ...form, description: e.target.value })} />
                                </div>
                                <div className="col-md-2 d-flex align-items-end">
                                    <button className="btn btn-primary w-100" type="submit">Create</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="card shadow mb-4">
                <div className="card-body">
                    <h5>{isStudent() ? 'My Course Assignments' : 'Assignment List'}</h5>
                    <table className="table table-bordered table-hover align-middle">
                        <thead className="table-dark">
                        <tr>
                            <th>Title</th>
                            <th>Course</th>
                            <th>Due Date</th>
                            <th>Attachment</th>
                            {isStudent() && <th>Submit</th>}
                        </tr>
                        </thead>
                        <tbody>
                        {assignments.map((a) => (
                            <tr key={a.id}>
                                <td>
                                    <strong>{a.title}</strong>
                                    {a.description && <div className="small text-muted">{a.description}</div>}
                                    {isStudent() && a.submittedByCurrentStudent && (
                                        <span className="badge bg-success mt-1">Submitted: {a.mySubmissionStatus}</span>
                                    )}
                                </td>
                                <td>{a.courseName}</td>
                                <td>{a.dueDate || 'No due date'}</td>
                                <td>{fileLink(a.fileUrl, a.originalFileName || 'Assignment File')}</td>
                                {isStudent() && (
                                    <td style={{ minWidth: '260px' }}>
                                        <input type="file" className="form-control form-control-sm mb-2"
                                               onChange={(e) => setSubmissionFiles({ ...submissionFiles, [a.id]: e.target.files[0] })} />
                                        <button className="btn btn-sm btn-success"
                                                onClick={() => handleSubmitAssignment(a.id)}>
                                            {a.submittedByCurrentStudent ? 'Resubmit' : 'Submit'}
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {assignments.length === 0 && (
                            <tr><td colSpan={isStudent() ? 5 : 4} className="text-center">No assignments found</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="card shadow">
                <div className="card-body">
                    <h5>{isStudent() ? 'My Submissions' : 'Submissions / Grading'}</h5>
                    <table className="table table-bordered table-hover align-middle">
                        <thead className="table-dark">
                        <tr>
                            <th>Assignment</th>
                            <th>Student</th>
                            <th>Submitted At</th>
                            <th>Status</th>
                            <th>File</th>
                            <th>Marks</th>
                            {(isAdmin() || isFaculty()) && <th>Grade</th>}
                        </tr>
                        </thead>
                        <tbody>
                        {submissions.map((s) => (
                            <tr key={s.id}>
                                <td>
                                    <strong>{s.assignmentTitle}</strong>
                                    <div className="small text-muted">{s.courseName}</div>
                                </td>
                                <td>{s.studentName}</td>
                                <td>{s.submittedAt ? String(s.submittedAt).replace('T', ' ') : '-'}</td>
                                <td>
                                    <span className={`badge ${s.status === 'GRADED' ? 'bg-success' : s.status === 'LATE' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                                        {s.status}
                                    </span>
                                </td>
                                <td>{fileLink(s.fileUrl, s.originalFileName || 'Submission')}</td>
                                <td>
                                    {s.marks ?? 'Not graded'}
                                    {s.feedback && <div className="small text-muted">{s.feedback}</div>}
                                </td>
                                {(isAdmin() || isFaculty()) && (
                                    <td style={{ minWidth: '240px' }}>
                                        <div className="input-group input-group-sm mb-2">
                                            <input type="number" min="0" max="100" className="form-control" placeholder="Marks"
                                                   value={gradeForms[s.id]?.marks || ''}
                                                   onChange={(e) => setGradeForms({
                                                       ...gradeForms,
                                                       [s.id]: { ...(gradeForms[s.id] || {}), marks: e.target.value }
                                                   })} />
                                            <button className="btn btn-outline-primary" onClick={() => handleGrade(s.id)}>Save</button>
                                        </div>
                                        <input className="form-control form-control-sm" placeholder="Feedback"
                                               value={gradeForms[s.id]?.feedback || ''}
                                               onChange={(e) => setGradeForms({
                                                   ...gradeForms,
                                                   [s.id]: { ...(gradeForms[s.id] || {}), feedback: e.target.value }
                                               })} />
                                    </td>
                                )}
                            </tr>
                        ))}
                        {submissions.length === 0 && (
                            <tr><td colSpan={(isAdmin() || isFaculty()) ? 7 : 6} className="text-center">No submissions found</td></tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AssignmentList;
