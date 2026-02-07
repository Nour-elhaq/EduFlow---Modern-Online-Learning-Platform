import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CourseDetails = () => {
    const { id } = useParams();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    // In a real app, check enrollment status here
    const [isEnrolled, setIsEnrolled] = useState(false);

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const { data } = await axios.get(`/api/courses/${id}`);
                setCourse(data);

                // Check enrollment status
                if (user) {
                    // Admin always has access
                    if (user.role === 'admin' || user.isAdmin) {
                        setIsEnrolled(true);
                    }
                    // Free courses are accessible to all logged-in users
                    else if (data.price === 0) {
                        setIsEnrolled(true);
                    }
                    // Check if user has been granted access
                    else {
                        try {
                            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                            const token = userInfo?.token;
                            const accessRes = await axios.get(`/api/admin/access/check/${id}`, {
                                headers: { Authorization: `Bearer ${token}` }
                            });
                            setIsEnrolled(accessRes.data.hasAccess);
                        } catch (err) {
                            // If access check fails, default to no access
                            setIsEnrolled(false);
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching course', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCourse();
    }, [id, user]);

    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading...</div>;
    if (!course) return <div className="container" style={{ marginTop: '2rem' }}>Course not found</div>;

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            {course.customCss && (
                <style>
                    {course.customCss}
                </style>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) 1fr', gap: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1rem' }}>{course.title}</h1>

                    {/* Introduction Video */}
                    {course.introVideoUrl && course.introVideoUrl.trim() !== '' && (
                        <div style={{ marginBottom: '2rem' }}>
                            <h2 style={{ fontSize: '1.2rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
                                🎥 Course Introduction
                            </h2>
                            <video
                                controls
                                style={{
                                    width: '100%',
                                    borderRadius: 'var(--radius)',
                                    backgroundColor: '#000'
                                }}
                            >
                                <source src={course.introVideoUrl} type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    )}

                    <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>About this course</h2>
                    <div
                        dangerouslySetInnerHTML={{ __html: course.description }}
                        style={{ lineHeight: '1.6', color: 'var(--text-secondary)', marginBottom: '2rem' }}
                    />

                    <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Course Content</h2>
                    <div className="card" style={{ padding: '0' }}>
                        {course.lessons && course.lessons.length > 0 ? (
                            course.lessons.sort((a, b) => a.order - b.order).map((lesson, index) => (
                                <div key={lesson._id} style={{
                                    padding: '1rem 1.5rem',
                                    borderBottom: '1px solid var(--border-color)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <span style={{
                                            backgroundColor: 'var(--bg-color)',
                                            width: '30px',
                                            height: '30px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            borderRadius: '50%',
                                            fontWeight: 'bold',
                                            color: 'var(--text-secondary)'
                                        }}>{index + 1}</span>
                                        <span style={{ fontWeight: '500' }}>{lesson.title}</span>
                                    </div>
                                    {lesson.isFree || isEnrolled ? (
                                        <Link to={`/course/${course._id}/lesson/${lesson._id}`} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}>
                                            Play
                                        </Link>
                                    ) : (
                                        <span style={{ fontSize: '1.2rem' }}>🔒</span>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div style={{ padding: '1.5rem', color: 'var(--text-secondary)' }}>No lessons uploaded yet.</div>
                        )}
                    </div>
                </div>

                <div>
                    <div className="card" style={{ position: 'sticky', top: '100px' }}>
                        <img
                            src={course.thumbnailUrl || 'https://via.placeholder.com/300x200'}
                            alt={course.title}
                            style={{ width: '100%', borderRadius: 'var(--radius)', marginBottom: '1.5rem' }}
                        />
                        <div style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '1rem' }}>
                            {course.price === 0 ? 'Free' : `$${course.price}`}
                        </div>
                        {isEnrolled ? (
                            <Link to={`/course/${course._id}/lesson/${course.lessons?.[0]?._id}`} className="btn btn-primary" style={{ width: '100%' }}>
                                Continue Learning
                            </Link>
                        ) : (
                            <Link to={`/course/${course._id}/buy`} className="btn btn-primary" style={{ width: '100%' }}>
                                Buy Now
                            </Link>
                        )}
                        <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                            30-Day Money-Back Guarantee
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseDetails;
