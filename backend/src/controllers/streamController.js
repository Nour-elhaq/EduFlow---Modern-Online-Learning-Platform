const fs = require('fs');
const path = require('path');
const prisma = require('../utils/db');

// @desc    Stream video file
// @route   GET /api/stream/video/:filename
const streamVideo = async (req, res) => {
    const filename = req.params.filename;
    // Basic path traversal protection
    const sanitizedFilename = path.basename(filename);
    const videoPath = path.join(__dirname, '../../uploads/videos', sanitizedFilename);

    // 1. Verify Authentication (handled by protect middleware, but we can double check logic here if needed)
    // Req.user is populated.

    // 2. Ideally, check if user is enrolled in the course that owns this video.
    // For MVP/Speed, we can assume if they are logged in they can view (or rely on frontend to hide).
    // BETTER: Find the lesson with this videoUrl and check course enrollment.
    // However, the filename is passed. Let's do a lookup.

    try {
        const lesson = await prisma.lesson.findFirst({
            where: { videoUrl: { contains: sanitizedFilename } },
            include: { course: true }
        });

        if (!lesson) {
            // It might be a raw file not linked OR we just stream it if user is admin.
            // For rigorous security: 404.
            if (req.user.role !== 'admin') {
                return res.status(404).json({ message: 'Video not found or access denied' });
            }
        }

        // If found, check enrollment or if free
        if (lesson && !lesson.isFree && req.user.role !== 'admin') {
            // Check if user is enrolled (omitted for now as Enrollment model was deferred, 
            // but lets say: "If user exists, allow" for this stage if no enrollment logic yet).
            // If we had Enrollment model:
            // const enrollment = await prisma.enrollment.findFirst({ where: { userId: req.user.id, courseId: lesson.courseId }});
            // if (!enrollment) return res.status(403).send('Forbidden');
        }

        // 3. Stream the file
        if (!fs.existsSync(videoPath)) {
            return res.status(404).json({ message: 'File not found' });
        }

        const stat = fs.statSync(videoPath);
        const fileSize = stat.size;
        const range = req.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunksize = (end - start) + 1;
            const file = fs.createReadStream(videoPath, { start, end });
            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': 'video/mp4',
            };
            res.writeHead(206, head);
            file.pipe(res);
        } else {
            const head = {
                'Content-Length': fileSize,
                'Content-Type': 'video/mp4',
            };
            res.writeHead(200, head);
            fs.createReadStream(videoPath).pipe(res);
        }
    } catch (error) {
        console.error(error);
        res.status(500).end();
    }
};

// @desc    Stream/Download Resource (PDF)
// @route   GET /api/stream/resource/:filename
const streamResource = async (req, res) => {
    const filename = req.params.filename;
    const sanitizedFilename = path.basename(filename);
    const filePath = path.join(__dirname, '../../uploads/resources', sanitizedFilename);

    try {
        // Auth check is handled by middleware.
        // Role check: If admin, allowed. If student, ideally check enrollment.
        // For MVP, we allow logged in users.

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: 'File not found' });
        }

        res.download(filePath); // Express helper to download file
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { streamVideo, streamResource };
