import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LessonPlayer = () => {
    const { id, lessonId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [currentLesson, setCurrentLesson] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lastPosition, setLastPosition] = useState(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const [videoRef, setVideoRef] = useState(null);
    const [hasAccess, setHasAccess] = useState(false);
    const { user } = useAuth();


    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const { data } = await axios.get(`/api/courses/${id}`);
                setCourse(data);
                const lesson = data.lessons.find(l => l._id === lessonId);
                setCurrentLesson(lesson);

                // Check access
                if (!user) {
                    setLoading(false);
                    return;
                }

                const token = JSON.parse(localStorage.getItem('userInfo'))?.token;

                // Admin has full access
                if (user.role === 'admin' || user.isAdmin) {
                    setHasAccess(true);
                }
                // Free courses are accessible
                else if (data.price === 0) {
                    setHasAccess(true);
                }
                // Free preview lessons are accessible
                else if (lesson?.isFree) {
                    setHasAccess(true);
                }
                // Check granted access
                else {
                    try {
                        const accessRes = await axios.get(`/api/admin/access/check/${id}`, {
                            headers: { Authorization: `Bearer ${token}` }
                        });
                        setHasAccess(accessRes.data.hasAccess);
                    } catch (err) {
                        setHasAccess(false);
                    }
                }

                // Fetch Progress if has access
                if (user) {
                    try {
                        const progRes = await axios.get(`/api/progress/course/${id}`, {
                            headers: { Authorization: `Bearer ${token}` }
                        });
                        const prog = progRes.data.find(p => p.lessonId === lessonId);
                        if (prog) {
                            setLastPosition(prog.lastPosition);
                            setIsCompleted(prog.isCompleted);
                        }
                    } catch (err) {
                        console.error('Failed to fetch progress');
                    }
                }
            } catch (error) {
                console.error('Error fetching course', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCourse();
    }, [id, lessonId, user]);

    // Handle Video Time Update to Resume (Only once when video ready)
    useEffect(() => {
        if (videoRef && lastPosition > 0) {
            videoRef.currentTime = lastPosition;
        }
    }, [videoRef]);

    const handleProgressUpdate = async (time, completed) => {
        try {
            await axios.post(`/api/progress/${lessonId}`, {
                lastPosition: Math.floor(time),
                isCompleted: completed
            }, {
                headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` }
            });
        } catch (err) {
            console.error('Failed to save progress', err);
        }
    };

    const onVideoPause = (e) => {
        handleProgressUpdate(e.target.currentTime, isCompleted);
    };

    const onVideoEnded = (e) => {
        setIsCompleted(true);
        handleProgressUpdate(e.target.currentTime, true);
    };


    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading...</div>;
    if (!course || !currentLesson) return <div className="container" style={{ marginTop: '2rem' }}>Lesson not found</div>;

    // Access denied view
    if (!hasAccess && !user) {
        return (
            <div className="container" style={{ marginTop: '2rem', textAlign: 'center' }}>
                <h2>🔒 Login Required</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Please login to access this lesson.</p>
                <Link to="/login" className="btn btn-primary">Login</Link>
            </div>
        );
    }

    if (!hasAccess) {
        return (
            <div className="container" style={{ marginTop: '2rem', textAlign: 'center' }}>
                <h2>🔒 Access Required</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>You don't have access to this lesson. Please purchase the course or contact the administrator.</p>
                <Link to={`/course/${id}`} className="btn btn-primary">View Course</Link>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', height: 'calc(100vh - 65px)' }}>
            {/* Sidebar List */}
            <div style={{ width: '350px', backgroundColor: 'var(--card-bg)', borderRight: '1px solid var(--border-color)', overflowY: 'auto' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 'bold' }}>{course.title}</h3>
                </div>
                <div>
                    {course.lessons.sort((a, b) => a.order - b.order).map((lesson, index) => (
                        <Link
                            key={lesson._id}
                            to={`/course/${course._id}/lesson/${lesson._id}`}
                            style={{
                                display: 'block',
                                padding: '1rem 1.5rem',
                                textDecoration: 'none',
                                borderBottom: '1px solid var(--border-color)',
                                backgroundColor: lesson._id === lessonId ? 'var(--primary-color)' : 'transparent',
                                color: lesson._id === lessonId ? 'white' : 'inherit'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: lesson._id === lessonId ? 'bold' : '400' }}>
                                    {index + 1}. {lesson.title}
                                </span>
                                {lesson._id === lessonId && <span>▶</span>}
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {/* Video Player */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' }}>
                    {currentLesson.videoUrl ? (
                        <video
                            ref={(el) => setVideoRef(el)}
                            controls
                            style={{ maxWidth: '100%', maxHeight: '100%' }}
                            onPause={onVideoPause}
                            onEnded={onVideoEnded}
                        >
                            <source src={`/api/stream/${lessonId}`} type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                    ) : (
                        <div style={{ color: 'white', padding: '2rem' }}>No video available for this lesson.</div>
                    )}
                </div>

                {/* Lesson Info */}
                <div style={{ padding: '1.5rem', backgroundColor: 'var(--card-bg)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h2 style={{ marginBottom: '0.5rem' }}>{currentLesson.title}</h2>
                            {isCompleted && <span style={{ color: 'var(--success-color)', fontWeight: 'bold' }}>✓ Completed</span>}
                        </div>
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setIsCompleted(true);
                                handleProgressUpdate(videoRef?.duration || 0, true);
                            }}
                            disabled={isCompleted}
                        >
                            {isCompleted ? 'Completed' : 'Mark as Complete'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LessonPlayer;
