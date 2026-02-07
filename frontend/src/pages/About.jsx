import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
    const team = [
        { name: 'Sarah Johnson', role: 'CEO & Founder', emoji: '👩‍💼' },
        { name: 'Michael Chen', role: 'Head of Training', emoji: '👨‍🏫' },
        { name: 'Emily Davis', role: 'Lead Developer', emoji: '👩‍💻' },
        { name: 'James Wilson', role: 'Content Director', emoji: '🎬' }
    ];

    return (
        <div className="about">
            {/* Hero Section */}
            <section style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '5rem 1rem',
                textAlign: 'center'
            }}>
                <div className="container">
                    <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', marginBottom: '1rem' }}>
                        About <span style={{ color: '#fbbf24' }}>EduFlow</span>
                    </h1>
                    <p style={{ fontSize: '1.25rem', opacity: 0.9, maxWidth: '600px', margin: '0 auto' }}>
                        Empowering learners worldwide with high-quality education accessible to everyone.
                    </p>
                </div>
            </section>

            {/* Mission Section */}
            <section style={{ padding: '5rem 1rem' }}>
                <div className="container" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '3rem',
                    alignItems: 'center'
                }}>
                    <div>
                        <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', color: 'var(--primary-color)' }}>
                            🎯 Our Mission
                        </h2>
                        <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            We believe education should be accessible to everyone, regardless of location or background.
                            Our platform connects passionate instructors with eager learners to create transformative learning experiences.
                        </p>
                        <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text-secondary)' }}>
                            Since 2020, we've helped over 50,000 students achieve their goals through our carefully curated courses
                            and supportive learning community.
                        </p>
                    </div>
                    <div style={{
                        background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
                        borderRadius: '20px',
                        padding: '3rem',
                        textAlign: 'center'
                    }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🌍</div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Global Community</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>Learners from 120+ countries</p>
                    </div>
                </div>
            </section>

            {/* Values Section */}
            <section style={{
                backgroundColor: 'var(--card-bg)',
                padding: '5rem 1rem',
                borderTop: '1px solid var(--border-color)',
                borderBottom: '1px solid var(--border-color)'
            }}>
                <div className="container">
                    <h2 className="heading" style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        Our Core Values
                    </h2>
                    <div className="grid-3">
                        {[
                            { icon: '💡', title: 'Innovation', desc: 'Constantly improving our platform with cutting-edge technology.' },
                            { icon: '🤝', title: 'Community', desc: 'Building a supportive network of learners and instructors.' },
                            { icon: '⭐', title: 'Excellence', desc: 'Delivering only the highest quality educational content.' }
                        ].map((value, i) => (
                            <div key={i} className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{value.icon}</div>
                                <h3>{value.title}</h3>
                                <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>{value.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team Section */}
            <section style={{ padding: '5rem 1rem' }}>
                <div className="container">
                    <h2 className="heading" style={{ textAlign: 'center', marginBottom: '3rem' }}>
                        Meet Our Team
                    </h2>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '2rem'
                    }}>
                        {team.map((member, i) => (
                            <div key={i} className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                                <div style={{
                                    fontSize: '4rem',
                                    marginBottom: '1rem',
                                    width: '80px',
                                    height: '80px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto 1rem'
                                }}>
                                    {member.emoji}
                                </div>
                                <h3 style={{ fontSize: '1.1rem' }}>{member.name}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{member.role}</p>
                            </div>
                        ))}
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
                    <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Join Our Learning Community</h2>
                    <p style={{ opacity: 0.8, marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
                        Start your journey today and unlock your potential with our expert-led courses.
                    </p>
                    <Link to="/register" className="btn" style={{
                        backgroundColor: '#fbbf24',
                        color: '#1e293b',
                        padding: '1rem 3rem',
                        fontSize: '1.1rem',
                        fontWeight: 'bold',
                        borderRadius: '8px'
                    }}>
                        Get Started Free
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default About;
