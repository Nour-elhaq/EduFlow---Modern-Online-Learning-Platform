const prisma = require('../utils/db');
const bcrypt = require('bcryptjs');

// @desc    Get all users
// @route   GET /api/admin/users
const getUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true } });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Bulk Create Users (CSV format expected or JSON list)
// @route   POST /api/admin/users/bulk
const bulkCreateUsers = async (req, res) => {
    const { users } = req.body; // Array of { name, email, password }
    console.log('Bulk Create Request:', users);

    if (!users || !Array.isArray(users)) {
        console.log('Invalid data format for bulk create');
        return res.status(400).json({ message: 'Invalid data format' });
    }

    try {
        let successCount = 0;
        let errors = [];

        // Process sequentially or parallel. For SQLite/locking, sequential might be safer but parallel is usually fine.
        // We'll use a loop to handle each individually.
        for (const u of users) {
            try {
                // Check if exists
                const existing = await prisma.user.findUnique({ where: { email: u.email } });
                if (existing) continue;

                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(u.password || 'password123', salt);

                await prisma.user.create({
                    data: {
                        name: u.name,
                        email: u.email,
                        password: hashedPassword,
                        role: 'student'
                    }
                });
                successCount++;
            } catch (err) {
                console.error(`Failed to create user ${u.email}:`, err.message);
                errors.push(u.email);
            }
        }

        res.json({ message: `${successCount} users added successfully.${errors.length > 0 ? ` Failed: ${errors.length}` : ''}` });
    } catch (error) {
        console.error('Bulk Create Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Reset User Password
// @route   POST /api/admin/users/:id/reset-password
const resetPassword = async (req, res) => {
    const { password } = req.body; // New password
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password || 'password123', salt);

        await prisma.user.update({
            where: { id: req.params.id },
            data: { password: hashedPassword }
        });
        res.json({ message: 'Password reset successful' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
    try {
        await prisma.user.delete({ where: { id: req.params.id } });
        res.json({ message: 'User removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { getUsers, bulkCreateUsers, resetPassword, deleteUser };
