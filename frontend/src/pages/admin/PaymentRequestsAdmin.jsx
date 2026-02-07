import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const PaymentRequestsAdmin = () => {
    const [requests, setRequests] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('PENDING');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [reviewNotes, setReviewNotes] = useState('');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchData();
    }, [filter]);

    const fetchData = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const [requestsRes, statsRes] = await Promise.all([
                axios.get(`/api/payments/all?status=${filter}`, config),
                axios.get('/api/payments/stats', config)
            ]);

            setRequests(requestsRes.data);
            setStats(statsRes.data);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        setProcessing(true);
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            await axios.post(`/api/payments/${id}/approve`, { reviewNotes }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSelectedRequest(null);
            setReviewNotes('');
            fetchData();
        } catch (error) {
            alert('Failed to approve: ' + (error.response?.data?.message || error.message));
        } finally {
            setProcessing(false);
        }
    };

    const handleReject = async (id) => {
        if (!reviewNotes.trim()) {
            alert('Please provide a reason for rejection');
            return;
        }
        setProcessing(true);
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            await axios.post(`/api/payments/${id}/reject`, { reviewNotes }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSelectedRequest(null);
            setReviewNotes('');
            fetchData();
        } catch (error) {
            alert('Failed to reject: ' + (error.response?.data?.message || error.message));
        } finally {
            setProcessing(false);
        }
    };

    const getStatusBadge = (status) => {
        const colors = {
            PENDING: { bg: '#fef3c7', text: '#92400e', icon: '⏳' },
            APPROVED: { bg: '#d1fae5', text: '#065f46', icon: '✅' },
            REJECTED: { bg: '#fee2e2', text: '#991b1b', icon: '❌' }
        };
        const style = colors[status] || colors.PENDING;
        return (
            <span style={{
                backgroundColor: style.bg,
                color: style.text,
                padding: '0.25rem 0.75rem',
                borderRadius: '20px',
                fontSize: '0.8rem',
                fontWeight: 'bold'
            }}>
                {style.icon} {status}
            </span>
        );
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    💳 Payment Requests
                </h2>
            </div>

            {/* Stats Cards */}
            {stats && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                    <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{stats.pending}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Pending</div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{stats.approved}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Approved</div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: '1.5rem' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>{stats.rejected}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Rejected</div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: '1.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>${stats.totalRevenue.toFixed(2)}</div>
                        <div style={{ opacity: 0.9 }}>Total Revenue</div>
                    </div>
                </div>
            )}

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {['PENDING', 'APPROVED', 'REJECTED', ''].map(status => (
                    <button
                        key={status || 'all'}
                        className={`btn ${filter === status ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setFilter(status)}
                        style={{ padding: '0.5rem 1rem' }}
                    >
                        {status || 'All'}
                    </button>
                ))}
            </div>

            {/* Requests Table */}
            <div className="card" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Student</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Course</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Amount</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Transaction ID</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Status</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Date</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requests.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                                    No payment requests found
                                </td>
                            </tr>
                        ) : (
                            requests.map(request => (
                                <tr key={request.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: 500 }}>{request.user.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{request.user.email}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{request.course.title}</td>
                                    <td style={{ padding: '1rem', fontWeight: 'bold', color: '#10b981' }}>${request.amount}</td>
                                    <td style={{ padding: '1rem', fontFamily: 'monospace' }}>{request.transactionId || '-'}</td>
                                    <td style={{ padding: '1rem' }}>{getStatusBadge(request.status)}</td>
                                    <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                        {new Date(request.createdAt).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {request.status === 'PENDING' ? (
                                            <button
                                                className="btn btn-primary"
                                                style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem' }}
                                                onClick={() => setSelectedRequest(request)}
                                            >
                                                Review
                                            </button>
                                        ) : (
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                                {request.reviewer?.name || '-'}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Review Modal */}
            {selectedRequest && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '500px', padding: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Review Payment Request</h3>

                        <div style={{
                            backgroundColor: 'var(--bg-color)',
                            borderRadius: '8px',
                            padding: '1rem',
                            marginBottom: '1.5rem'
                        }}>
                            <div style={{ display: 'grid', gap: '0.75rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Student:</span>
                                    <strong>{selectedRequest.user.name}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Course:</span>
                                    <strong>{selectedRequest.course.title}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Amount:</span>
                                    <strong style={{ color: '#10b981', fontSize: '1.2rem' }}>${selectedRequest.amount}</strong>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Transaction ID:</span>
                                    <strong style={{ fontFamily: 'monospace' }}>{selectedRequest.transactionId || 'Not provided'}</strong>
                                </div>
                                {selectedRequest.notes && (
                                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Student Notes:</span>
                                        <p style={{ margin: '0.25rem 0 0', fontStyle: 'italic' }}>{selectedRequest.notes}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Payment Proof Image */}
                        {selectedRequest.proofUrl && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                                    📷 Payment Receipt
                                </label>
                                <div style={{
                                    border: '2px solid var(--border-color)',
                                    borderRadius: '12px',
                                    padding: '0.5rem',
                                    textAlign: 'center',
                                    backgroundColor: 'var(--bg-color)'
                                }}>
                                    <a href={selectedRequest.proofUrl} target="_blank" rel="noopener noreferrer">
                                        <img
                                            src={selectedRequest.proofUrl}
                                            alt="Payment proof"
                                            style={{
                                                maxWidth: '100%',
                                                maxHeight: '300px',
                                                borderRadius: '8px',
                                                cursor: 'pointer'
                                            }}
                                        />
                                    </a>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', margin: '0.5rem 0 0' }}>
                                        Click image to open full size
                                    </p>
                                </div>
                            </div>
                        )}

                        <div className="input-group">
                            <label>Review Notes</label>
                            <textarea
                                value={reviewNotes}
                                onChange={(e) => setReviewNotes(e.target.value)}
                                placeholder="Add notes (required for rejection)..."
                                rows="3"
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                            <button
                                className="btn"
                                style={{ flex: 1, backgroundColor: '#ef4444', color: 'white' }}
                                onClick={() => handleReject(selectedRequest.id)}
                                disabled={processing}
                            >
                                ❌ Reject
                            </button>
                            <button
                                className="btn btn-primary"
                                style={{ flex: 1, backgroundColor: '#10b981' }}
                                onClick={() => handleApprove(selectedRequest.id)}
                                disabled={processing}
                            >
                                ✅ Approve & Grant Access
                            </button>
                        </div>

                        <button
                            className="btn btn-outline"
                            style={{ width: '100%', marginTop: '1rem' }}
                            onClick={() => { setSelectedRequest(null); setReviewNotes(''); }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentRequestsAdmin;
