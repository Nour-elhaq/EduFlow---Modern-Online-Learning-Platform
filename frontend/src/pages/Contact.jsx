import React from 'react';

const Contact = () => {
    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            {/* --- EDIT THIS PAGE CONTENT --- */}
            <h1 className="heading">Contact Us</h1>
            <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                Have questions? We'd love to hear from you!
            </p>

            <div className="card" style={{ maxWidth: '500px' }}>
                <div className="input-group">
                    <label>Your Name</label>
                    <input type="text" placeholder="John Doe" />
                </div>
                <div className="input-group">
                    <label>Email</label>
                    <input type="email" placeholder="john@example.com" />
                </div>
                <div className="input-group">
                    <label>Message</label>
                    <textarea rows="4" placeholder="Your message..."></textarea>
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }}>Send Message</button>
            </div>
            {/* --- END EDIT --- */}
        </div>
    );
};

export default Contact;
