const prisma = require('../utils/db');

// Student: Submit payment request
const createPaymentRequest = async (req, res) => {
    try {
        const { courseId, amount, transactionId, notes, proofUrl } = req.body;
        const userId = req.user.id;

        // Check if already has pending request
        const existing = await prisma.paymentRequest.findFirst({
            where: {
                userId,
                courseId,
                status: 'PENDING'
            }
        });

        if (existing) {
            return res.status(400).json({ message: 'You already have a pending payment request for this course' });
        }

        // Check if already has access
        const access = await prisma.courseAccess.findUnique({
            where: { userId_courseId: { userId, courseId } }
        });

        if (access && access.status === 'ACTIVE') {
            return res.status(400).json({ message: 'You already have access to this course' });
        }

        const paymentRequest = await prisma.paymentRequest.create({
            data: {
                userId,
                courseId,
                amount: Number(amount),
                transactionId,
                notes,
                proofUrl
            },
            include: {
                course: { select: { title: true } }
            }
        });

        res.status(201).json({
            message: 'Payment request submitted successfully. Please wait for admin approval.',
            paymentRequest
        });
    } catch (error) {
        console.error('Create payment request error:', error);
        res.status(500).json({ message: 'Failed to submit payment request' });
    }
};

// Student: Get my payment requests
const getMyPaymentRequests = async (req, res) => {
    try {
        const userId = req.user.id;

        const requests = await prisma.paymentRequest.findMany({
            where: { userId },
            include: {
                course: { select: { id: true, title: true, thumbnailUrl: true, price: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(requests);
    } catch (error) {
        console.error('Get my payment requests error:', error);
        res.status(500).json({ message: 'Failed to fetch payment requests' });
    }
};

// Admin: Get all payment requests
const getAllPaymentRequests = async (req, res) => {
    try {
        const { status } = req.query;

        const where = status ? { status } : {};

        const requests = await prisma.paymentRequest.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, email: true } },
                course: { select: { id: true, title: true, price: true } },
                reviewer: { select: { name: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(requests);
    } catch (error) {
        console.error('Get all payment requests error:', error);
        res.status(500).json({ message: 'Failed to fetch payment requests' });
    }
};

// Admin: Approve payment request
const approvePaymentRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { reviewNotes, expiresAt } = req.body;
        const reviewerId = req.user.id;

        const paymentRequest = await prisma.paymentRequest.findUnique({
            where: { id }
        });

        if (!paymentRequest) {
            return res.status(404).json({ message: 'Payment request not found' });
        }

        if (paymentRequest.status !== 'PENDING') {
            return res.status(400).json({ message: 'Payment request already processed' });
        }

        // Update payment request status
        await prisma.paymentRequest.update({
            where: { id },
            data: {
                status: 'APPROVED',
                reviewedById: reviewerId,
                reviewedAt: new Date(),
                reviewNotes
            }
        });

        // Grant course access
        await prisma.courseAccess.upsert({
            where: {
                userId_courseId: {
                    userId: paymentRequest.userId,
                    courseId: paymentRequest.courseId
                }
            },
            update: {
                status: 'ACTIVE',
                expiresAt: expiresAt ? new Date(expiresAt) : null,
                grantedById: reviewerId
            },
            create: {
                userId: paymentRequest.userId,
                courseId: paymentRequest.courseId,
                status: 'ACTIVE',
                expiresAt: expiresAt ? new Date(expiresAt) : null,
                grantedById: reviewerId
            }
        });

        res.json({ message: 'Payment approved and access granted' });
    } catch (error) {
        console.error('Approve payment request error:', error);
        res.status(500).json({ message: 'Failed to approve payment' });
    }
};

// Admin: Reject payment request
const rejectPaymentRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { reviewNotes } = req.body;
        const reviewerId = req.user.id;

        const paymentRequest = await prisma.paymentRequest.update({
            where: { id },
            data: {
                status: 'REJECTED',
                reviewedById: reviewerId,
                reviewedAt: new Date(),
                reviewNotes
            }
        });

        res.json({ message: 'Payment request rejected', paymentRequest });
    } catch (error) {
        console.error('Reject payment request error:', error);
        res.status(500).json({ message: 'Failed to reject payment' });
    }
};

// Get payment stats (admin)
const getPaymentStats = async (req, res) => {
    try {
        const [pending, approved, rejected, total] = await Promise.all([
            prisma.paymentRequest.count({ where: { status: 'PENDING' } }),
            prisma.paymentRequest.count({ where: { status: 'APPROVED' } }),
            prisma.paymentRequest.count({ where: { status: 'REJECTED' } }),
            prisma.paymentRequest.aggregate({ _sum: { amount: true }, where: { status: 'APPROVED' } })
        ]);

        res.json({
            pending,
            approved,
            rejected,
            totalRevenue: total._sum.amount || 0
        });
    } catch (error) {
        console.error('Get payment stats error:', error);
        res.status(500).json({ message: 'Failed to fetch stats' });
    }
};

module.exports = {
    createPaymentRequest,
    getMyPaymentRequests,
    getAllPaymentRequests,
    approvePaymentRequest,
    rejectPaymentRequest,
    getPaymentStats
};
