import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const CustomPage = () => {
    const { slug } = useParams();
    const [page, setPage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchPage = async () => {
            try {
                // Determine if we need token (if page is private, backend might require it)
                // For now, endpoint is public but might return 404 if not published
                const { data } = await axios.get(`/api/pages/${slug}`);
                setPage(data);
            } catch (err) {
                console.error(err);
                setError('Page not found');
            } finally {
                setLoading(false);
            }
        };

        fetchPage();
    }, [slug]);

    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading...</div>;
    if (error) return <div className="container" style={{ marginTop: '2rem' }}>{error}</div>;

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            {page.customCss && (
                <style>
                    {page.customCss}
                </style>
            )}
            {/* Render Raw HTML content */}
            <div dangerouslySetInnerHTML={{ __html: page.content }} />
        </div>
    );
};

export default CustomPage;
