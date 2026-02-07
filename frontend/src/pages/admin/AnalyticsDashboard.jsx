import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const AnalyticsDashboard = () => {
    const [stats, setStats] = useState(null);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, active, moderate, inactive
    const [selectedStudent, setSelectedStudent] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            const [statsRes, studentsRes] = await Promise.all([
                axios.get('/api/admin/analytics/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/admin/analytics/students', { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setStats(statsRes.data);
            setStudents(studentsRes.data);
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudentDetails = async (studentId) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            const res = await axios.get(`/api/admin/analytics/student/${studentId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSelectedStudent(res.data);
        } catch (error) {
            console.error('Failed to fetch student details:', error);
        }
    };

    const getActivityBadge = (level) => {
        const colors = {
            active: '#10b981',
            moderate: '#f59e0b',
            inactive: '#ef4444',
            never: '#6b7280'
        };
        return (
            <span style={{
                backgroundColor: colors[level] || '#6b7280',
                color: 'white',
                padding: '0.2rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.7rem',
                fontWeight: 'bold',
                textTransform: 'uppercase'
            }}>
                {level}
            </span>
        );
    };

    const filteredStudents = students.filter(s => {
        if (filter === 'all') return true;
        return s.activityLevel === filter;
    });

    if (loading) return <div>Loading analytics...</div>;

    return (
        <div>
            <h2 style={{ marginBottom: '1.5rem' }}>📊 Student Analytics</h2>

            {/* Stats Cards */}
            {stats && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{stats.totalStudents}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Total Students</div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{stats.activeStudents}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Active (7 days)</div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>{stats.inactiveStudents}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Inactive</div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{stats.totalCourses}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Courses</div>
                    </div>
                </div>
            )}

            {/* Filter Buttons */}
            <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
                {['all', 'active', 'moderate', 'inactive', 'never'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`btn ${filter === f ? 'btn-primary' : 'btn-outline'}`}
                        style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', textTransform: 'capitalize' }}
                    >
                        {f === 'all' ? 'All' : f}
                    </button>
                ))}
            </div>

            {/* Students Table */}
            <div className="card" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Student</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Activity</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Last Login</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Last Lesson</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Progress</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredStudents.length === 0 ? (
                            <tr>
                                <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    No students found
                                </td>
                            </tr>
                        ) : (
                            filteredStudents.map(student => (
                                <tr key={student.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: 500 }}>{student.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{student.email}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{getActivityBadge(student.activityLevel)}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {student.lastLoginAt
                                            ? new Date(student.lastLoginAt).toLocaleDateString()
                                            : 'Never'}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {student.lastLesson
                                            ? <span title={student.lastLesson.course?.title}>{student.lastLesson.title}</span>
                                            : '-'}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {student.lessonsCompleted} lessons
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <button
                                            onClick={() => fetchStudentDetails(student.id)}
                                            className="btn btn-outline"
                                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                                        >
                                            Details
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Student Details Modal */}
            {selectedStudent && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '600px', maxHeight: '80vh', overflow: 'auto', padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3>{selectedStudent.name}</h3>
                            <button onClick={() => setSelectedStudent(null)} className="btn btn-outline">✕</button>
                        </div>

                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>{selectedStudent.email}</p>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <strong>Last Login:</strong> {selectedStudent.lastLoginAt ? new Date(selectedStudent.lastLoginAt).toLocaleString() : 'Never'}
                        </div>

                        <h4 style={{ marginBottom: '1rem' }}>Course Progress</h4>
                        {Object.entries(selectedStudent.courseProgress || {}).map(([courseId, data]) => (
                            <div key={courseId} className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <strong>{data.courseName}</strong>
                                    <span>{data.percentage}%</span>
                                </div>
                                <div style={{ backgroundColor: 'var(--border-color)', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                                    <div style={{
                                        width: `${data.percentage}%`,
                                        height: '100%',
                                        backgroundColor: data.percentage === 100 ? '#10b981' : 'var(--primary-color)',
                                        transition: 'width 0.3s'
                                    }}></div>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                    {data.completedLessons} / {data.totalLessons} lessons
                                </div>
                            </div>
                        ))}

                        {selectedStudent.quizAttempts?.length > 0 && (
                            <>
                                <h4 style={{ marginBottom: '1rem', marginTop: '1.5rem' }}>Quiz Attempts</h4>
                                {selectedStudent.quizAttempts.slice(0, 5).map(attempt => (
                                    <div key={attempt.id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        padding: '0.5rem 0',
                                        borderBottom: '1px solid var(--border-color)'
                                    }}>
                                        <span>{attempt.quiz.title}</span>
                                        <span style={{ color: attempt.passed ? '#10b981' : '#ef4444' }}>
                                            {attempt.score}% {attempt.passed ? '✓' : '✗'}
                                        </span>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnalyticsDashboard;
