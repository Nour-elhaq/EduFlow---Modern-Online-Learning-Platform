const prisma = require('../utils/db');

// @desc    Fetch all courses
// @route   GET /api/courses
const getCourses = async (req, res) => {
    try {
        const courses = await prisma.course.findMany({
            // where: { isPublished: true }, // Uncomment if you want to filter
            orderBy: { createdAt: 'desc' },
            include: { lessons: true } // Include lessons if needed for count, etc.
        });
        // Map _id for frontend compatibility if needed, or just rely on id
        const mappedCourses = courses.map(c => ({ ...c, _id: c.id }));
        res.json(mappedCourses);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Fetch single course
// @route   GET /api/courses/:id
const getCourseById = async (req, res) => {
    try {
        const course = await prisma.course.findUnique({
            where: { id: req.params.id },
            include: { lessons: true }
        });

        if (course) {
            // Map IDs for lessons as well
            course._id = course.id;
            course.lessons = course.lessons.map(l => ({ ...l, _id: l.id }));
            res.json(course);
        } else {
            res.status(404).json({ message: 'Course not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a course
// @route   POST /api/courses
const createCourse = async (req, res) => {
    const { title, description, customCss, category, price, thumbnailUrl, introVideoUrl } = req.body;

    try {
        const course = await prisma.course.create({
            data: {
                title,
                description,
                customCss,
                category,
                price: Number(price),
                thumbnailUrl,
                introVideoUrl,
                userId: req.user.id,
                isPublished: true
            }
        });
        res.status(201).json({ ...course, _id: course.id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Course creation failed' });
    }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
const updateCourse = async (req, res) => {
    const { title, description, customCss, category, price, thumbnailUrl, introVideoUrl, isPublished } = req.body;

    try {
        const course = await prisma.course.update({
            where: { id: req.params.id },
            data: {
                ...(title && { title }),
                ...(description !== undefined && { description }),
                ...(customCss !== undefined && { customCss }),
                ...(category && { category }),
                ...(price !== undefined && { price: Number(price) }),
                ...(thumbnailUrl && { thumbnailUrl }),
                ...(introVideoUrl !== undefined && { introVideoUrl }),
                ...(isPublished !== undefined && { isPublished })
            }
        });
        res.json({ ...course, _id: course.id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Course update failed' });
    }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
const deleteCourse = async (req, res) => {
    try {
        await prisma.course.delete({ where: { id: req.params.id } });
        res.json({ message: 'Course removed' });
    } catch (error) {
        console.error(error);
        res.status(404).json({ message: 'Course not found' });
    }
};

// @desc    Create new lesson
// @route   POST /api/courses/:id/lessons
const createLesson = async (req, res) => {
    const { title, videoUrl, order, isFree } = req.body;

    try {
        const lesson = await prisma.lesson.create({
            data: {
                title,
                videoUrl,
                order: Number(order || 0),
                isFree: Boolean(isFree),
                courseId: req.params.id
            }
        });
        res.status(201).json({ ...lesson, _id: lesson.id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Lesson creation failed' });
    }
};

module.exports = {
    getCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse,
    createLesson
};
