import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, Link } from 'react-router-dom';

const EditCourse = () => {
    const navigate = useNavigate();
    const { courseId } = useParams();
    const [loading, setLoading] = useState(true);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [customCss, setCustomCss] = useState('');
    const [showPreview, setShowPreview] = useState(false);
    const [category, setCategory] = useState('');
    const [price, setPrice] = useState(0);
    const [thumbnailUrl, setThumbnailUrl] = useState('');
    const [introVideoUrl, setIntroVideoUrl] = useState('');
    const [newThumbnail, setNewThumbnail] = useState(null);
    const [newIntroVideo, setNewIntroVideo] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState('');

    useEffect(() => {
        fetchCourse();
    }, [courseId]);

    const fetchCourse = async () => {
        try {
            const { data } = await axios.get(`/api/courses/${courseId}`);
            setTitle(data.title);
            setDescription(data.description || '');
            setCustomCss(data.customCss || '');
            setCategory(data.category);
            setPrice(data.price);
            setThumbnailUrl(data.thumbnailUrl);
            setIntroVideoUrl(data.introVideoUrl || '');
        } catch (error) {
            console.error('Failed to fetch course:', error);
            alert('Course not found');
            navigate('/admin/courses');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setIsUploading(true);
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;

            let updatedThumbnailUrl = thumbnailUrl;
            let updatedIntroVideoUrl = introVideoUrl;

            // Upload new thumbnail if selected
            if (newThumbnail) {
                setUploadStatus('Uploading thumbnail...');
                const formData = new FormData();
                formData.append('image', newThumbnail);
                const res = await axios.post('/api/upload', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${token}`
                    }
                });
                updatedThumbnailUrl = res.data.image;
            }

            // Upload new intro video if selected
            if (newIntroVideo) {
                setUploadStatus('Uploading intro video...');
                const formData = new FormData();
                formData.append('video', newIntroVideo);
                const res = await axios.post('/api/upload', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${token}`
                    }
                });
                updatedIntroVideoUrl = res.data.video;
            }

            // Update course
            setUploadStatus('Saving course...');
            await axios.put(`/api/courses/${courseId}`, {
                title,
                description,
                customCss,
                category,
                price,
                thumbnailUrl: updatedThumbnailUrl,
                introVideoUrl: updatedIntroVideoUrl
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            navigate('/admin/courses');
        } catch (error) {
            console.error('Update failed:', error);
            alert('Failed to update course');
        } finally {
            setIsUploading(false);
            setUploadStatus('');
        }
    };

    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading...</div>;

    return (
        <div className="container" style={{ maxWidth: '700px', marginTop: '2rem' }}>
            <Link to="/admin/courses" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                ← Back to Courses
            </Link>
            <h1 className="heading" style={{ marginTop: '0.5rem' }}>Edit Course</h1>

            <div className="card">
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label>Title</label>
                        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>

                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <label style={{ marginBottom: 0 }}>Description (HTML Supported)</label>
                            <button
                                type="button"
                                onClick={() => setShowPreview(!showPreview)}
                                style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: '0.9rem' }}
                            >
                                {showPreview ? 'Edit Source' : 'Show Preview'}
                            </button>
                        </div>
                        {showPreview ? (
                            <div
                                style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', minHeight: '150px', background: 'white' }}
                                dangerouslySetInnerHTML={{ __html: description }}
                            />
                        ) : (
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows="8"
                                style={{ fontFamily: 'monospace' }}
                            />
                        )}
                    </div>

                    <div className="input-group">
                        <label>Custom CSS</label>
                        <textarea
                            value={customCss}
                            onChange={(e) => setCustomCss(e.target.value)}
                            rows="4"
                            style={{ fontFamily: 'monospace', backgroundColor: '#f8fafc' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="input-group">
                            <label>Category</label>
                            <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} required />
                        </div>
                        <div className="input-group">
                            <label>Price</label>
                            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
                        </div>
                    </div>

                    {/* Current Thumbnail */}
                    <div className="input-group">
                        <label>Current Thumbnail</label>
                        {thumbnailUrl && (
                            <img src={thumbnailUrl} alt="Thumbnail" style={{ width: '200px', borderRadius: '8px', marginBottom: '0.5rem' }} />
                        )}
                        <label style={{ marginTop: '0.5rem' }}>Replace Thumbnail (optional)</label>
                        <input type="file" accept="image/*" onChange={(e) => setNewThumbnail(e.target.files[0])} />
                    </div>

                    {/* Current Intro Video */}
                    <div className="input-group">
                        <label>🎥 Introduction Video</label>
                        {introVideoUrl && introVideoUrl.trim() !== '' ? (
                            <div style={{ marginBottom: '0.5rem' }}>
                                <video controls style={{ width: '100%', maxWidth: '400px', borderRadius: '8px' }}>
                                    <source src={introVideoUrl} type="video/mp4" />
                                </video>
                            </div>
                        ) : (
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>No intro video uploaded</p>
                        )}
                        <label style={{ marginTop: '0.5rem' }}>{introVideoUrl ? 'Replace Intro Video' : 'Add Intro Video'} (optional)</label>
                        <input type="file" accept="video/*" onChange={(e) => setNewIntroVideo(e.target.files[0])} />
                    </div>

                    {isUploading && (
                        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#eff6ff', borderRadius: '8px' }}>
                            <p style={{ color: 'var(--primary-color)', margin: 0 }}>{uploadStatus}</p>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button type="submit" className="btn btn-primary" disabled={isUploading} style={{ flex: 1 }}>
                            {isUploading ? 'Saving...' : 'Save Changes'}
                        </button>
                        <Link to="/admin/courses" className="btn btn-outline" style={{ flex: 1, textAlign: 'center' }}>
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditCourse;
