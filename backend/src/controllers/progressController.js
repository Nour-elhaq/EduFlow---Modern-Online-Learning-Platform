const prisma = require('../utils/db');

// @desc    Update progress for a lesson
// @route   POST /api/progress/:lessonId
const updateProgress = async (req, res) => {
    const { isCompleted, lastPosition } = req.body;
    const lessonId = req.params.lessonId;
    const userId = req.user.id;

    try {
        const progress = await prisma.progress.upsert({
            where: {
                userId_lessonId: {
                    userId,
                    lessonId
                }
            },
            update: {
                isCompleted: isCompleted,
                lastPosition: lastPosition,
                updatedAt: new Date()
            },
            create: {
                userId,
                lessonId,
                isCompleted: isCompleted || false,
                lastPosition: lastPosition || 0
            }
        });
        res.json(progress);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get progress for a course (all lessons)
// @route   GET /api/progress/course/:courseId
const getCourseProgress = async (req, res) => {
    const courseId = req.params.courseId;
    const userId = req.user.id;

    try {
        // Find all lessons for this course to match IDs
        const lessons = await prisma.lesson.findMany({ where: { courseId } });
        const lessonIds = lessons.map(l => l.id);

        const progress = await prisma.progress.findMany({
            where: {
                userId,
                lessonId: { in: lessonIds }
            }
        });
        res.json(progress);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { updateProgress, getCourseProgress };
