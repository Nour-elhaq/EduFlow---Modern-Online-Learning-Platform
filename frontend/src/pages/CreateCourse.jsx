import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateCourse = () => {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [customCss, setCustomCss] = useState('');
    const [showPreview, setShowPreview] = useState(false);
    const [category, setCategory] = useState('');
    const [price, setPrice] = useState(0);
    const [thumbnail, setThumbnail] = useState(null);
    const [introVideo, setIntroVideo] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadStatus, setUploadStatus] = useState('');

    const submitHandler = async (e) => {
        e.preventDefault();

        try {
            setIsUploading(true);
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            };

            // 1. Upload Thumbnail
            setUploadStatus('Uploading thumbnail...');
            const thumbFormData = new FormData();
            thumbFormData.append('image', thumbnail);
            const thumbRes = await axios.post('/api/upload', thumbFormData, config);
            const thumbnailUrl = thumbRes.data.image;

            // 2. Upload Intro Video (if provided)
            let introVideoUrl = null;
            if (introVideo) {
                setUploadStatus('Uploading intro video...');
                const videoFormData = new FormData();
                videoFormData.append('video', introVideo);
                const videoRes = await axios.post('/api/upload', videoFormData, {
                    ...config,
                    onUploadProgress: (progressEvent) => {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setUploadProgress(percent);
                    }
                });
                introVideoUrl = videoRes.data.video;
            }

            // 3. Create Course
            setUploadStatus('Creating course...');
            const courseData = {
                title,
                description,
                customCss,
                category,
                price,
                thumbnailUrl,
                introVideoUrl
            };

            await axios.post('/api/courses', courseData, {
                headers: { Authorization: `Bearer ${token}` }
            });

            navigate('/admin/courses');

        } catch (error) {
            console.error(error);
            alert('Error creating course');
        } finally {
            setIsUploading(false);
            setUploadStatus('');
            setUploadProgress(0);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '600px', marginTop: '2rem' }}>
            <h1 className="heading">Create Course</h1>
            <div className="card">
                <form onSubmit={submitHandler}>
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
                                rows="10"
                                placeholder="<h1>Course Title</h1><p>Course details...</p>"
                                style={{ fontFamily: 'monospace' }}
                                required
                            />
                        )}
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            You can use HTML tags for rich text formatting.
                        </p>
                    </div>

                    <div className="input-group">
                        <label>Custom CSS (Advanced)</label>
                        <textarea
                            value={customCss}
                            onChange={(e) => setCustomCss(e.target.value)}
                            rows="5"
                            placeholder=".my-class { color: red; }"
                            style={{ fontFamily: 'monospace', backgroundColor: '#f8fafc' }}
                        />
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            Styles applied to this course page. Use specific classes to avoid affecting global layout.
                        </p>
                    </div>

                    <div className="input-group">
                        <label>Category</label>
                        <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} required />
                    </div>

                    <div className="input-group">
                        <label>Price</label>
                        <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
                    </div>

                    <div className="input-group">
                        <label>Thumbnail Image *</label>
                        <input type="file" onChange={(e) => setThumbnail(e.target.files[0])} accept="image/*" required />
                    </div>

                    <div className="input-group">
                        <label>🎥 Introduction Video (Optional)</label>
                        <input type="file" onChange={(e) => setIntroVideo(e.target.files[0])} accept="video/*" />
                        {introVideo && (
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                Selected: {introVideo.name} ({(introVideo.size / 1024 / 1024).toFixed(2)} MB)
                            </p>
                        )}
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            This video will appear on the course page as a preview/introduction.
                        </p>
                    </div>

                    {isUploading && (
                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{
                                backgroundColor: 'var(--border-color)',
                                borderRadius: '4px',
                                height: '8px',
                                overflow: 'hidden',
                                marginBottom: '0.5rem'
                            }}>
                                <div style={{
                                    width: `${uploadProgress}%`,
                                    height: '100%',
                                    backgroundColor: 'var(--primary-color)',
                                    transition: 'width 0.3s'
                                }}></div>
                            </div>
                            <p style={{ fontSize: '0.9rem', color: 'var(--primary-color)' }}>
                                {uploadStatus} {uploadProgress > 0 && `${uploadProgress}%`}
                            </p>
                        </div>
                    )}

                    <div style={{ backgroundColor: '#eff6ff', padding: '1rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem', fontSize: '0.9rem', color: '#1e40af' }}>
                        <strong>Note:</strong> You will be able to upload <strong>Video Lessons</strong> and organize content after creating the course.
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={isUploading}>
                        {isUploading ? 'Uploading...' : 'Create Course'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateCourse;
