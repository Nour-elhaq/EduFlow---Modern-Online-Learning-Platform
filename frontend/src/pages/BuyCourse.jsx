import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BuyCourse = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [step, setStep] = useState(1); // 1: bank details, 2: submit payment
    const [formData, setFormData] = useState({
        transactionId: '',
        notes: ''
    });
    const [proofImage, setProofImage] = useState(null);
    const [proofPreview, setProofPreview] = useState(null);
    const [existingRequest, setExistingRequest] = useState(null);

    // Bank details - can be moved to settings later
    const bankDetails = {
        bankName: 'EduFlow Bank',
        accountName: 'EduFlow Learning Platform',
        accountNumber: '1234567890',
        routingNumber: '987654321',
        iban: 'US12 3456 7890 1234 5678 90',
        swift: 'EDUFLOWXX'
    };

    useEffect(() => {
        fetchCourse();
        if (user) checkExistingRequest();
    }, [courseId, user]);

    const fetchCourse = async () => {
        try {
            const { data } = await axios.get(`/api/courses/${courseId}`);
            setCourse(data);
        } catch (error) {
            console.error('Failed to fetch course:', error);
        } finally {
            setLoading(false);
        }
    };

    const checkExistingRequest = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
            const { data } = await axios.get('/api/payments/my-requests', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const pending = data.find(r => r.courseId === courseId && r.status === 'PENDING');
            if (pending) setExistingRequest(pending);
        } catch (error) {
            console.error('Failed to check existing request:', error);
        }
    };

    const handleProofChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProofImage(file);
            setProofPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }

        if (!proofImage) {
            alert('Please upload a screenshot of your payment receipt');
            return;
        }

        setSubmitting(true);
        try {
            const token = JSON.parse(localStorage.getItem('userInfo'))?.token;

            // Upload proof image first
            let proofUrl = null;
            const formDataUpload = new FormData();
            formDataUpload.append('image', proofImage);
            const uploadRes = await axios.post('/api/upload', formDataUpload, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            proofUrl = uploadRes.data.image;

            // Submit payment request with proof URL
            await axios.post('/api/payments/request', {
                courseId,
                amount: course.price,
                transactionId: formData.transactionId,
                notes: formData.notes,
                proofUrl
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStep(3); // Success
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to submit payment request');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="container" style={{ marginTop: '2rem' }}>Loading...</div>;
    if (!course) return <div className="container" style={{ marginTop: '2rem' }}>Course not found</div>;

    return (
        <div style={{
            minHeight: 'calc(100vh - 65px)',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '2rem'
        }}>
            <div className="container" style={{ maxWidth: '800px' }}>
                {/* Header Card */}
                <div className="card" style={{
                    marginBottom: '1.5rem',
                    overflow: 'hidden'
                }}>
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <img
                            src={course.thumbnailUrl}
                            alt={course.title}
                            style={{ width: '200px', height: '150px', objectFit: 'cover', borderRadius: '8px' }}
                        />
                        <div style={{ flex: 1 }}>
                            <span style={{
                                display: 'inline-block',
                                backgroundColor: 'var(--primary-color)',
                                color: 'white',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                marginBottom: '0.5rem'
                            }}>
                                {course.category}
                            </span>
                            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{course.title}</h2>
                            <p style={{
                                color: 'var(--text-secondary)',
                                fontSize: '0.9rem',
                                marginBottom: '1rem',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                            }}>
                                {course.description?.replace(/<[^>]*>/g, '').substring(0, 100)}...
                            </p>
                            <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary-color)' }}>
                                ${course.price}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Existing Request Notice */}
                {existingRequest && (
                    <div className="card" style={{
                        backgroundColor: '#fef3c7',
                        border: '2px solid #f59e0b',
                        marginBottom: '1.5rem'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ fontSize: '2rem' }}>⏳</span>
                            <div>
                                <h3 style={{ marginBottom: '0.25rem' }}>Payment Under Review</h3>
                                <p style={{ color: '#92400e', margin: 0 }}>
                                    Your payment request is being reviewed. You'll get access once approved.
                                    <br />
                                    <small>Transaction ID: {existingRequest.transactionId || 'Not provided'}</small>
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Success Message */}
                {step === 3 && (
                    <div className="card" style={{
                        backgroundColor: '#d1fae5',
                        border: '2px solid #10b981',
                        textAlign: 'center',
                        padding: '3rem'
                    }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                        <h2 style={{ marginBottom: '0.5rem' }}>Payment Request Submitted!</h2>
                        <p style={{ color: '#047857', marginBottom: '1.5rem' }}>
                            Thank you for your payment. We'll review it and grant you access within 24 hours.
                        </p>
                        <Link to="/dashboard" className="btn btn-primary">
                            Go to Dashboard
                        </Link>
                    </div>
                )}

                {/* Payment Flow */}
                {!existingRequest && step !== 3 && (
                    <>
                        {/* Progress Steps */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'center',
                            marginBottom: '2rem',
                            gap: '1rem'
                        }}>
                            {[1, 2].map(s => (
                                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        backgroundColor: step >= s ? 'white' : 'rgba(255,255,255,0.3)',
                                        color: step >= s ? 'var(--primary-color)' : 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 'bold'
                                    }}>
                                        {s}
                                    </div>
                                    <span style={{ color: 'white', fontWeight: step === s ? 'bold' : 'normal' }}>
                                        {s === 1 ? 'Bank Details' : 'Confirm Payment'}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Step 1: Bank Details */}
                        {step === 1 && (
                            <div className="card">
                                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ fontSize: '1.5rem' }}>🏦</span> Bank Transfer Details
                                </h3>

                                <div style={{
                                    backgroundColor: '#f0f9ff',
                                    border: '1px solid #0ea5e9',
                                    borderRadius: '12px',
                                    padding: '1.5rem',
                                    marginBottom: '1.5rem'
                                }}>
                                    <div style={{ display: 'grid', gap: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Bank Name</span>
                                            <strong>{bankDetails.bankName}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Account Name</span>
                                            <strong>{bankDetails.accountName}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>Account Number</span>
                                            <strong style={{ fontFamily: 'monospace', letterSpacing: '1px' }}>{bankDetails.accountNumber}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>IBAN</span>
                                            <strong style={{ fontFamily: 'monospace', letterSpacing: '1px' }}>{bankDetails.iban}</strong>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>SWIFT/BIC</span>
                                            <strong style={{ fontFamily: 'monospace' }}>{bankDetails.swift}</strong>
                                        </div>
                                    </div>
                                </div>

                                <div style={{
                                    backgroundColor: '#fef3c7',
                                    borderRadius: '8px',
                                    padding: '1rem',
                                    marginBottom: '1.5rem'
                                }}>
                                    <strong style={{ color: '#92400e' }}>💡 Important:</strong>
                                    <ul style={{ margin: '0.5rem 0 0 1.5rem', color: '#92400e' }}>
                                        <li>Transfer exactly <strong>${course.price}</strong></li>
                                        <li>Include your email in the transfer reference</li>
                                        <li>Keep the transaction receipt</li>
                                    </ul>
                                </div>

                                <button
                                    className="btn btn-primary"
                                    style={{ width: '100%', padding: '1rem' }}
                                    onClick={() => setStep(2)}
                                >
                                    I've Made the Payment →
                                </button>
                            </div>
                        )}

                        {/* Step 2: Confirm Payment */}
                        {step === 2 && (
                            <div className="card">
                                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ fontSize: '1.5rem' }}>📝</span> Confirm Your Payment
                                </h3>

                                <form onSubmit={handleSubmit}>
                                    <div className="input-group">
                                        <label>Transaction/Reference Number *</label>
                                        <input
                                            type="text"
                                            value={formData.transactionId}
                                            onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                                            placeholder="e.g., TXN123456789"
                                            required
                                            style={{ fontSize: '1.1rem', padding: '1rem' }}
                                        />
                                        <small style={{ color: 'var(--text-secondary)' }}>
                                            This is the reference number from your bank transfer receipt
                                        </small>
                                    </div>

                                    <div className="input-group">
                                        <label>Additional Notes (Optional)</label>
                                        <textarea
                                            value={formData.notes}
                                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                            placeholder="Any additional information you'd like to share..."
                                            rows="3"
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label>📷 Payment Receipt Screenshot *</label>
                                        <div style={{
                                            border: '2px dashed var(--border-color)',
                                            borderRadius: '12px',
                                            padding: '2rem',
                                            textAlign: 'center',
                                            backgroundColor: proofPreview ? 'transparent' : 'var(--bg-color)',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s'
                                        }}
                                            onClick={() => document.getElementById('proofUpload').click()}
                                        >
                                            <input
                                                id="proofUpload"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleProofChange}
                                                style={{ display: 'none' }}
                                            />
                                            {proofPreview ? (
                                                <div>
                                                    <img
                                                        src={proofPreview}
                                                        alt="Payment proof"
                                                        style={{
                                                            maxWidth: '100%',
                                                            maxHeight: '200px',
                                                            borderRadius: '8px',
                                                            marginBottom: '0.5rem'
                                                        }}
                                                    />
                                                    <p style={{ color: 'var(--success-color)', margin: 0 }}>
                                                        ✓ Receipt uploaded - Click to change
                                                    </p>
                                                </div>
                                            ) : (
                                                <div>
                                                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📤</div>
                                                    <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                                                        Click to upload your payment receipt
                                                    </p>
                                                    <small style={{ color: 'var(--text-secondary)' }}>
                                                        Supported: JPG, PNG, GIF (Max 5MB)
                                                    </small>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div style={{
                                        backgroundColor: '#f0fdf4',
                                        borderRadius: '8px',
                                        padding: '1rem',
                                        marginBottom: '1.5rem',
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <span style={{ color: '#166534' }}>Amount Paid:</span>
                                        <strong style={{ fontSize: '1.5rem', color: '#166534' }}>${course.price}</strong>
                                    </div>

                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <button
                                            type="button"
                                            className="btn btn-outline"
                                            style={{ flex: 1 }}
                                            onClick={() => setStep(1)}
                                        >
                                            ← Back
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            style={{ flex: 2, padding: '1rem' }}
                                            disabled={submitting}
                                        >
                                            {submitting ? 'Submitting...' : '✓ Submit Payment Request'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default BuyCourse;
