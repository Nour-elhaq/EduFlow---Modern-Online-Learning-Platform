const jwt = require('jsonwebtoken');
const prisma = require('../utils/db');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.query.token) {
        token = req.query.token;
    }

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Find user by id (uuid string now)
            req.user = await prisma.user.findUnique({
                where: { id: decoded.id },
            });

            // Exclude password if needed, though Prisma object doesn't have it unless selected. 
            // In findUnique by default it returns scalar fields. 
            // We can delete it from the object to be safe.
            if (req.user) {
                delete req.user.password;
                next();
            } else {
                res.status(401).json({ message: 'Not authorized, user not found' });
            }

        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const admin = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.isAdmin)) {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as an admin' });
    }
};

module.exports = { protect, admin };
