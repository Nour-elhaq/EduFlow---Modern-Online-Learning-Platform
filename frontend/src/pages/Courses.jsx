import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Courses = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const { data } = await axios.get('/api/courses');
                setCourses(data);
            } catch (error) {
                console.error('Error fetching courses', error);
            } finally {
                setLoading(false);
            }
        };
        fetchCourses();
    }, []);

    if (loading) return (
        <div className="container" style={{ marginTop: '2rem', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem' }}>Loading courses...</div>
        </div>
    );

    return (
        <div style={{ backgroundColor: 'var(--bg-primary)', minHeight: '80vh' }}>
            {/* Header */}
            <section style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '3rem 1rem',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Explore Our Courses</h1>
                    <p style={{ opacity: 0.9, fontSize: '1.1rem' }}>
                        {courses.length} courses available • Learn at your own pace
                    </p>
                </div>
            </section>

            {/* Courses Grid */}
            <div className="container" style={{ padding: '3rem 1rem' }}>
                {courses.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📚</div>
                        <h2>No courses available yet</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Check back soon for new content!</p>
                    </div>
                ) : (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                        gap: '2rem'
                    }}>
                        {courses.map(course => (
                            <div key={course._id} className="card" style={{
                                padding: 0,
                                overflow: 'hidden',
                                display: 'flex',
                                flexDirection: 'column',
                                transition: 'transform 0.3s, box-shadow 0.3s',
                                cursor: 'pointer'
                            }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.transform = 'translateY(-8px)';
                                    e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '';
                                }}
                            >
                                {/* Thumbnail */}
                                <div style={{ position: 'relative' }}>
                                    <img
                                        src={course.thumbnailUrl || 'https://via.placeholder.com/400x200'}
                                        alt={course.title}
                                        style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                                    />
                                    {course.price === 0 && (
                                        <span style={{
                                            position: 'absolute',
                                            top: '12px',
                                            right: '12px',
                                            backgroundColor: '#10b981',
                                            color: 'white',
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '20px',
                                            fontSize: '0.8rem',
                                            fontWeight: 'bold'
                                        }}>FREE</span>
                                    )}
                                </div>

                                {/* Content */}
                                <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <span style={{
                                        display: 'inline-block',
                                        backgroundColor: 'var(--primary-color)',
                                        color: 'white',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        marginBottom: '0.75rem',
                                        alignSelf: 'flex-start'
                                    }}>
                                        {course.category}
                                    </span>

                                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                                        {course.title}
                                    </h3>

                                    <p style={{
                                        color: 'var(--text-secondary)',
                                        fontSize: '0.9rem',
                                        marginBottom: '1rem',
                                        flex: 1,
                                        lineHeight: 1.5
                                    }}>
                                        {course.description?.replace(/<[^>]*>/g, '').substring(0, 80)}...
                                    </p>

                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        borderTop: '1px solid var(--border-color)',
                                        paddingTop: '1rem',
                                        marginTop: 'auto'
                                    }}>
                                        <span style={{
                                            fontWeight: 'bold',
                                            fontSize: '1.25rem',
                                            color: course.price === 0 ? '#10b981' : 'var(--primary-color)'
                                        }}>
                                            {course.price === 0 ? 'Free' : `$${course.price}`}
                                        </span>
                                        <Link
                                            to={`/course/${course._id}`}
                                            className="btn btn-primary"
                                            style={{ padding: '0.5rem 1.25rem' }}
                                        >
                                            View Course
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Courses;
