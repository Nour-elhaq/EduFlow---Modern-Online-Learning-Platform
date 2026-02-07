import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

const EditPage = () => {
    const { id } = useParams(); // If present, editing. Else creating.
    const navigate = useNavigate();

    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [content, setContent] = useState('');
    const [customCss, setCustomCss] = useState(''); // [NEW]
    const [isPublic, setIsPublic] = useState(true);
    const [isPublished, setIsPublished] = useState(false);

    useEffect(() => {
        if (id) {
            const fetchPage = async () => {
                const token = JSON.parse(localStorage.getItem('userInfo')).token;
                try {
                    const { data } = await axios.get(`/api/pages/edit/${id}`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setTitle(data.title);
                    setSlug(data.slug);
                    setContent(data.content);
                    setCustomCss(data.customCss || '');
                    setIsPublic(data.isPublic);
                    setIsPublished(data.isPublished);
                } catch (error) {
                    console.error('Failed to fetch page', error);
                }
            };
            fetchPage();
        }
    }, [id]);

    const submitHandler = async (e) => {
        e.preventDefault();
        const token = JSON.parse(localStorage.getItem('userInfo')).token;
        const body = { title, slug, content, customCss, isPublic, isPublished };

        try {
            if (id) {
                await axios.put(`/api/pages/${id}`, body, { headers: { Authorization: `Bearer ${token}` } });
            } else {
                await axios.post('/api/pages', body, { headers: { Authorization: `Bearer ${token}` } });
            }
            navigate('/admin/pages');
        } catch (error) {
            alert('Error saving page');
        }
    };

    return (
        <div className="container" style={{ marginTop: '2rem', maxWidth: '800px' }}>
            <h1 className="heading">{id ? 'Edit Page' : 'Create Custom Page'}</h1>
            <div className="card">
                <form onSubmit={submitHandler}>
                    <div className="input-group">
                        <label>Page Title</label>
                        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>

                    <div className="input-group">
                        <label>Slug (URL Path)</label>
                        <input type="text" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="e.g. about-us" required />
                    </div>

                    <div className="input-group">
                        <label>HTML Content</label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            rows="15"
                            style={{ fontFamily: 'monospace', fontSize: '14px' }}
                            placeholder="<h1>Title</h1><p>Content...</p>"
                            required
                        />
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Write raw HTML here. You can use Bootstrap classes or inline styles.</p>
                    </div>

                    <div className="input-group">
                        <label>Custom CSS (Recommended for styling)</label>
                        <textarea
                            value={customCss}
                            onChange={(e) => setCustomCss(e.target.value)}
                            rows="10"
                            style={{ fontFamily: 'monospace', fontSize: '14px', backgroundColor: '#f8fafc' }}
                            placeholder=".my-class { color: blue; }"
                        />
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>CSS rules here will be injected into the page.</p>
                    </div>

                    <div style={{ marginBottom: '1rem', display: 'flex', gap: '2rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                            Published
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
                            Publicly Visible
                        </label>
                    </div>

                    <button type="submit" className="btn btn-primary">Save Page</button>
                </form>
            </div>
        </div>
    );
};

export default EditPage;
