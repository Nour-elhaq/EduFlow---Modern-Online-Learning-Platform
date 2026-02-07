import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const LessonManager = () => {
    const { courseId } = useParams();
    const [course, setCourse] = useState(null);
    const [lessons, setLessons] = useState([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [lessonTitle, setLessonTitle] = useState('');
    const [videoFile, setVideoFile] = useState(null);
    const [isFree, setIsFree] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    useEffect(() => {
        fetchCourse();
    }, [courseId]);

    const fetchCourse = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            const res = await axios.get(`/api/courses/${courseId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCourse(res.data);
            setLessons(res.data.lessons || []);
        } catch (error) {
            console.error('Failed to fetch course:', error);
        }
    };

    const handleAddLesson = async (e) => {
        e.preventDefault();
        if (!videoFile) {
            alert('Please select a video file');
            return;
        }

        try {
            setIsUploading(true);
            setUploadProgress(0);
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;

            // 1. Upload video
            const formData = new FormData();
            formData.append('video', videoFile);

            const uploadRes = await axios.post('/api/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                },
                onUploadProgress: (progressEvent) => {
                    const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(percent);
                }
            });

            // 2. Create lesson
            await axios.post(`/api/courses/${courseId}/lessons`, {
                title: lessonTitle,
                videoUrl: uploadRes.data.video,
                order: lessons.length + 1,
                isFree
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Reset form
            setLessonTitle('');
            setVideoFile(null);
            setIsFree(false);
            setShowAddForm(false);
            fetchCourse();

        } catch (error) {
            console.error('Failed to add lesson:', error);
            alert('Failed to upload lesson');
        } finally {
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    const handleDeleteLesson = async (lessonId) => {
        if (!window.confirm('Are you sure you want to delete this lesson?')) return;
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            await axios.delete(`/api/courses/${courseId}/lessons/${lessonId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchCourse();
        } catch (error) {
            alert('Failed to delete lesson');
        }
    };

    if (!course) return <div className="container" style={{ marginTop: '2rem' }}>Loading...</div>;

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                    <Link to="/admin/courses" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        ← Back to Courses
                    </Link>
                    <h1 className="heading" style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                        {course.title}
                    </h1>
                </div>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="btn btn-primary"
                >
                    {showAddForm ? 'Cancel' : '+ Add Lesson'}
                </button>
            </div>

            {/* Add Lesson Form */}
            {showAddForm && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Add New Lesson</h3>
                    <form onSubmit={handleAddLesson}>
                        <div className="input-group">
                            <label>Lesson Title</label>
                            <input
                                type="text"
                                value={lessonTitle}
                                onChange={(e) => setLessonTitle(e.target.value)}
                                placeholder="e.g., Introduction to React"
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label>Video File</label>
                            <input
                                type="file"
                                accept="video/*"
                                onChange={(e) => setVideoFile(e.target.files[0])}
                                required
                            />
                            {videoFile && (
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                    Selected: {videoFile.name} ({(videoFile.size / 1024 / 1024).toFixed(2)} MB)
                                </p>
                            )}
                        </div>

                        <div className="input-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                                type="checkbox"
                                id="isFree"
                                checked={isFree}
                                onChange={(e) => setIsFree(e.target.checked)}
                            />
                            <label htmlFor="isFree" style={{ marginBottom: 0 }}>
                                Free Preview (accessible without enrollment)
                            </label>
                        </div>

                        {isUploading && (
                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{
                                    backgroundColor: 'var(--border-color)',
                                    borderRadius: '4px',
                                    height: '8px',
                                    overflow: 'hidden'
                                }}>
                                    <div style={{
                                        width: `${uploadProgress}%`,
                                        height: '100%',
                                        backgroundColor: 'var(--primary-color)',
                                        transition: 'width 0.3s'
                                    }}></div>
                                </div>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                    Uploading... {uploadProgress}%
                                </p>
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary" disabled={isUploading}>
                            {isUploading ? 'Uploading...' : 'Add Lesson'}
                        </button>
                    </form>
                </div>
            )}

            {/* Lessons List */}
            <div className="card">
                <h3 style={{ marginBottom: '1rem' }}>Lessons ({lessons.length})</h3>
                {lessons.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No lessons yet. Add your first lesson above.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {lessons.sort((a, b) => a.order - b.order).map((lesson, index) => (
                            <div key={lesson.id || lesson._id} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '1rem',
                                backgroundColor: 'var(--bg-color)',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <span style={{
                                        backgroundColor: 'var(--primary-color)',
                                        color: 'white',
                                        width: '30px',
                                        height: '30px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 'bold'
                                    }}>
                                        {index + 1}
                                    </span>
                                    <div>
                                        <div style={{ fontWeight: 500 }}>{lesson.title}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                            {lesson.isFree && <span style={{ color: '#10b981' }}>FREE • </span>}
                                            {lesson.videoUrl ? '🎥 Video' : 'No video'}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDeleteLesson(lesson.id || lesson._id)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#ef4444',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem'
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LessonManager;
