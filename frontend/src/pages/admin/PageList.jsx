import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const PageList = () => {
    const [pages, setPages] = useState([]);

    useEffect(() => {
        const fetchPages = async () => {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const { data } = await axios.get('/api/pages', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPages(data);
        };
        fetchPages();
    }, []);

    const deletePage = async (id) => {
        if (window.confirm('Are you sure?')) {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            await axios.delete(`/api/pages/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPages(pages.filter(p => p.id !== id));
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="heading" style={{ marginBottom: 0 }}>Custom Pages</h1>
                <Link to="/admin/pages/new" className="btn btn-primary">Create New Page</Link>
            </div>

            <div className="card" style={{ padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', backgroundColor: 'var(--bg-color)' }}>
                            <th style={{ padding: '1rem' }}>Title</th>
                            <th style={{ padding: '1rem' }}>Slug</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pages.map(page => (
                            <tr key={page.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '1rem', fontWeight: 500 }}>{page.title}</td>
                                <td style={{ padding: '1rem' }}>/{page.slug}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '4px',
                                        backgroundColor: page.isPublished ? '#dcfce7' : '#f1f5f9',
                                        color: page.isPublished ? '#166534' : '#64748b',
                                        fontSize: '0.85rem'
                                    }}>
                                        {page.isPublished ? 'Published' : 'Draft'}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <Link to={`/admin/pages/${page.id}`} style={{ marginRight: '1rem', color: 'var(--primary-color)' }}>Edit</Link>
                                    <button onClick={() => deletePage(page.id)} style={{ color: 'var(--danger-color)', background: 'none', border: 'none' }}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PageList;
