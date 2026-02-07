const prisma = require('../utils/db');

// Grant access to a course for a student
const grantAccess = async (req, res) => {
    try {
        const { userId, courseId, expiresAt } = req.body;
        const adminId = req.user.id;

        // Check if access already exists
        const existing = await prisma.courseAccess.findUnique({
            where: { userId_courseId: { userId, courseId } }
        });

        if (existing) {
            // Update existing access
            const updated = await prisma.courseAccess.update({
                where: { id: existing.id },
                data: {
                    status: 'ACTIVE',
                    expiresAt: expiresAt ? new Date(expiresAt) : null,
                    grantedById: adminId
                },
                include: { user: { select: { name: true, email: true } }, course: { select: { title: true } } }
            });
            return res.json({ message: 'Access updated', access: updated });
        }

        // Create new access
        const access = await prisma.courseAccess.create({
            data: {
                userId,
                courseId,
                expiresAt: expiresAt ? new Date(expiresAt) : null,
                grantedById: adminId,
                status: 'ACTIVE'
            },
            include: { user: { select: { name: true, email: true } }, course: { select: { title: true } } }
        });

        res.status(201).json({ message: 'Access granted', access });
    } catch (error) {
        console.error('Grant access error:', error);
        res.status(500).json({ message: 'Failed to grant access', error: error.message });
    }
};

// Update access status (lock, unlock, pause)
const updateAccess = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, expiresAt } = req.body;

        const validStatuses = ['ACTIVE', 'PAUSED', 'LOCKED', 'EXPIRED'];
        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const access = await prisma.courseAccess.update({
            where: { id },
            data: {
                ...(status && { status }),
                ...(expiresAt !== undefined && { expiresAt: expiresAt ? new Date(expiresAt) : null })
            },
            include: { user: { select: { name: true, email: true } }, course: { select: { title: true } } }
        });

        res.json({ message: 'Access updated', access });
    } catch (error) {
        console.error('Update access error:', error);
        res.status(500).json({ message: 'Failed to update access', error: error.message });
    }
};

// Revoke access (delete)
const revokeAccess = async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.courseAccess.delete({ where: { id } });

        res.json({ message: 'Access revoked' });
    } catch (error) {
        console.error('Revoke access error:', error);
        res.status(500).json({ message: 'Failed to revoke access', error: error.message });
    }
};

// Get all access records for a course
const getAccessByCourse = async (req, res) => {
    try {
        const { courseId } = req.params;

        const accessList = await prisma.courseAccess.findMany({
            where: { courseId },
            include: {
                user: { select: { id: true, name: true, email: true, lastLoginAt: true } }
            },
            orderBy: { grantedAt: 'desc' }
        });

        res.json(accessList);
    } catch (error) {
        console.error('Get access by course error:', error);
        res.status(500).json({ message: 'Failed to fetch access list', error: error.message });
    }
};

// Get all access records for a user
const getAccessByUser = async (req, res) => {
    try {
        const { userId } = req.params;

        const accessList = await prisma.courseAccess.findMany({
            where: { userId },
            include: {
                course: { select: { id: true, title: true, thumbnailUrl: true } }
            },
            orderBy: { grantedAt: 'desc' }
        });

        res.json(accessList);
    } catch (error) {
        console.error('Get access by user error:', error);
        res.status(500).json({ message: 'Failed to fetch access list', error: error.message });
    }
};

// Get all access records (admin overview)
const getAllAccess = async (req, res) => {
    try {
        const accessList = await prisma.courseAccess.findMany({
            include: {
                user: { select: { id: true, name: true, email: true } },
                course: { select: { id: true, title: true } }
            },
            orderBy: { grantedAt: 'desc' }
        });

        res.json(accessList);
    } catch (error) {
        console.error('Get all access error:', error);
        res.status(500).json({ message: 'Failed to fetch access list', error: error.message });
    }
};

// Check if user has valid access to a course
const checkAccess = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user.id;

        const access = await prisma.courseAccess.findUnique({
            where: { userId_courseId: { userId, courseId } }
        });

        if (!access) {
            return res.json({ hasAccess: false, reason: 'NO_ACCESS' });
        }

        // Check expiration
        if (access.expiresAt && new Date(access.expiresAt) < new Date()) {
            // Auto-update to expired
            await prisma.courseAccess.update({
                where: { id: access.id },
                data: { status: 'EXPIRED' }
            });
            return res.json({ hasAccess: false, reason: 'EXPIRED' });
        }

        if (access.status !== 'ACTIVE') {
            return res.json({ hasAccess: false, reason: access.status });
        }

        res.json({ hasAccess: true, access });
    } catch (error) {
        console.error('Check access error:', error);
        res.status(500).json({ message: 'Failed to check access', error: error.message });
    }
};

module.exports = {
    grantAccess,
    updateAccess,
    revokeAccess,
    getAccessByCourse,
    getAccessByUser,
    getAllAccess,
    checkAccess
};
