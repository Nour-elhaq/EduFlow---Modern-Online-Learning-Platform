const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
// const connectDB = require('./utils/db'); // Not needed for Prisma as it connects lazily

dotenv.config();

// Connect to Database
// connectDB(); // Removed Mongoose Connection logic

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Static folder for uploads
app.use('/uploads/thumbnails', express.static(path.join(__dirname, '../uploads/thumbnails')));
app.use('/uploads/videos', express.static(path.join(__dirname, '../uploads/videos')));

// Routes Placeholder
app.get('/', (req, res) => {
    res.send('API is running...');
});
// Trigger restart

// Import Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/stream', require('./routes/streamRoutes'));
app.use('/api/progress', require('./routes/progressRoutes'));
app.use('/api/pages', require('./routes/pageRoutes'));
app.use('/api/admin/users', require('./routes/userRoutes'));
app.use('/api/admin/access', require('./routes/accessRoutes'));
app.use('/api/admin/analytics', require('./routes/analyticsRoutes'));
app.use('/api/quizzes', require('./routes/quizRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
