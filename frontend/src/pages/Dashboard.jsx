import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    const [enrolledCourses, setEnrolledCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = JSON.parse(localStorage.getItem('userInfo')).token;
                const config = { headers: { Authorization: `Bearer ${token}` } };

                // Fetch all courses
                const { data: courses } = await axios.get('/api/courses', config);

                // Filter courses based on access
                let accessibleCourses = [];

                if (user.role === 'admin' || user.isAdmin) {
                    // Admin has access to all courses
                    accessibleCourses = courses;
                } else {
                    // For regular users, check access for each course
                    for (const course of courses) {
                        // Free courses are accessible
                        if (course.price === 0) {
                            accessibleCourses.push(course);
                        } else {
                            // Check if user has been granted access
                            try {
                                const accessRes = await axios.get(`/api/admin/access/check/${course.id || course._id}`, config);
                                if (accessRes.data.hasAccess) {
                                    accessibleCourses.push(course);
                                }
                            } catch (err) {
                                // No access
                            }
                        }
                    }
                }

                // Fetch stats for each accessible course
                const coursesWithStats = await Promise.all(accessibleCourses.map(async (course) => {
                    const { data: progress } = await axios.get(`/api/progress/course/${course.id}`, config);
                    const completedCount = progress.filter(p => p.isCompleted).length;
                    const totalLessons = course.lessons ? course.lessons.length : 0;
                    const percent = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

                    // Find last watched lesson to resume
                    const lastWatched = progress.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))[0];

                    return {
                        ...course,
                        percent,
                        completedCount,
                        totalLessons,
                        lastLessonId: lastWatched ? lastWatched.lessonId : (course.lessons?.[0]?.id)
                    };
                }));

                setEnrolledCourses(coursesWithStats);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchData();
    }, [user]);

    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading...</div>;

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <h1 className="heading">My Dashboard</h1>
            <p style={{ marginBottom: '2rem' }}>Welcome back, {user.name}!</p>

            <div className="card">
                <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>My Learning</h2>
                {enrolledCourses.length > 0 ? (
                    <div className="grid-3">
                        {enrolledCourses.map(course => (
                            <div key={course.id} className="card" style={{ padding: '0', overflow: 'hidden' }}>
                                <img
                                    src={course.thumbnailUrl || 'https://via.placeholder.com/300x200'}
                                    alt={course.title}
                                    style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                                />
                                <div style={{ padding: '1.5rem' }}>
                                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{course.title}</h3>

                                    <div style={{ marginBottom: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                                            <span>{course.percent}% Complete</span>
                                            <span>{course.completedCount}/{course.totalLessons} Lessons</span>
                                        </div>
                                        <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{ width: `${course.percent}%`, height: '100%', backgroundColor: 'var(--success-color)', transition: 'width 0.3s' }}></div>
                                        </div>
                                    </div>

                                    <Link to={`/course/${course.id}/lesson/${course.lastLessonId}`} className="btn btn-primary" style={{ width: '100%' }}>
                                        {course.percent > 0 ? 'Continue Learning' : 'Start Course'}
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                        <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>You haven't enrolled in any courses yet.</p>
                        <Link to="/courses" className="btn btn-primary">Browse Courses</Link>
                    </div>
                )}
            </div>

            {user.role === 'admin' && (
                <div style={{ marginTop: '2rem' }}>
                    <div className="card" style={{ border: '1px solid var(--primary-color)' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Admin Access</h2>
                        <p style={{ marginBottom: '1rem' }}>Manage courses, users, and site content.</p>
                        <Link to="/admin" className="btn btn-outline">Go to Admin Panel</Link>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
