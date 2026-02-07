import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="home">
            {/* Hero Section */}
            <section style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '5rem 1rem',
                minHeight: '70vh',
                display: 'flex',
                alignItems: 'center'
            }}>
                <div className="container" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '3rem',
                    alignItems: 'center'
                }}>
                    <div>
                        <h1 style={{
                            fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                            marginBottom: '1.5rem',
                            lineHeight: 1.1
                        }}>
                            Unlock Your<br />
                            <span style={{ color: '#fbbf24' }}>Full Potential</span>
                        </h1>
                        <p style={{ fontSize: '1.25rem', opacity: 0.9, marginBottom: '2rem', maxWidth: '500px' }}>
                            Join over 50,000+ learners worldwide. Master new skills with expert-led courses and hands-on projects.
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            <Link to="/courses" className="btn" style={{
                                backgroundColor: '#fbbf24',
                                color: '#1e293b',
                                padding: '1rem 2rem',
                                fontSize: '1.1rem',
                                fontWeight: 'bold',
                                borderRadius: '8px'
                            }}>
                                Browse Courses
                            </Link>
                            <Link to="/register" className="btn" style={{
                                backgroundColor: 'transparent',
                                color: 'white',
                                padding: '1rem 2rem',
                                fontSize: '1.1rem',
                                border: '2px solid white',
                                borderRadius: '8px'
                            }}>
                                Start Free Trial
                            </Link>
                        </div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <img
                            src="/images/hero.png"
                            alt="Students learning"
                            style={{ maxWidth: '100%', height: 'auto', borderRadius: '20px' }}
                        />
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section style={{
                backgroundColor: 'var(--card-bg)',
                padding: '3rem 1rem',
                borderBottom: '1px solid var(--border-color)'
            }}>
                <div className="container" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '2rem',
                    textAlign: 'center'
                }}>
                    {[
                        { num: '50K+', label: 'Students' },
                        { num: '200+', label: 'Courses' },
                        { num: '100+', label: 'Instructors' },
                        { num: '4.9★', label: 'Rating' }
                    ].map((stat, i) => (
                        <div key={i}>
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{stat.num}</div>
                            <div style={{ color: 'var(--text-secondary)' }}>{stat.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features Section */}
            <section style={{ padding: '5rem 1rem' }}>
                <div className="container">
                    <h2 className="heading" style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        Why Choose Us?
                    </h2>
                    <div className="grid-3">
                        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                            <img src="/images/expert.png" alt="Expert" style={{ width: '80px', marginBottom: '1rem' }} />
                            <h3>Expert Instructors</h3>
                            <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                                Learn from industry leaders with years of real-world experience.
                            </p>
                        </div>
                        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎬</div>
                            <h3>HD Video Lessons</h3>
                            <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                                Crystal clear videos with lifetime access on any device.
                            </p>
                        </div>
                        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                            <img src="/images/certificate.png" alt="Certificate" style={{ width: '80px', marginBottom: '1rem' }} />
                            <h3>Certificates</h3>
                            <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                                Earn verified certificates to boost your career profile.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{
                background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                color: 'white',
                padding: '5rem 1rem',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Ready to Start Learning?</h2>
                    <p style={{ fontSize: '1.2rem', opacity: 0.8, marginBottom: '2rem' }}>
                        Join thousands of learners upgrading their skills today.
                    </p>
                    <Link to="/register" className="btn" style={{
                        backgroundColor: '#fbbf24',
                        color: '#1e293b',
                        padding: '1rem 3rem',
                        fontSize: '1.2rem',
                        fontWeight: 'bold',
                        borderRadius: '8px'
                    }}>
                        Get Started for Free
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Home;
