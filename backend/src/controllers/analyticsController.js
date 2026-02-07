const prisma = require('../utils/db');

// Get all students with activity data
const getAllStudentActivity = async (req, res) => {
    try {
        const students = await prisma.user.findMany({
            where: { role: 'student' },
            select: {
                id: true,
                name: true,
                email: true,
                lastLoginAt: true,
                createdAt: true,
                progress: {
                    include: {
                        lesson: {
                            select: {
                                id: true,
                                title: true,
                                course: { select: { id: true, title: true } }
                            }
                        }
                    },
                    orderBy: { updatedAt: 'desc' },
                    take: 1
                },
                courseAccess: {
                    select: {
                        courseId: true,
                        status: true,
                        course: { select: { title: true } }
                    }
                },
                _count: {
                    select: { progress: true }
                }
            },
            orderBy: { lastLoginAt: 'desc' }
        });

        // Calculate activity level for each student
        const studentsWithActivity = students.map(student => {
            const lastActivity = student.progress[0]?.updatedAt || student.lastLoginAt;
            const daysSinceActivity = lastActivity
                ? Math.floor((Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24))
                : null;

            let activityLevel = 'inactive';
            if (daysSinceActivity === null) activityLevel = 'never';
            else if (daysSinceActivity <= 7) activityLevel = 'active';
            else if (daysSinceActivity <= 30) activityLevel = 'moderate';
            else activityLevel = 'inactive';

            return {
                ...student,
                lastActivityAt: lastActivity,
                daysSinceActivity,
                activityLevel,
                lessonsCompleted: student._count.progress,
                lastLesson: student.progress[0]?.lesson || null
            };
        });

        res.json(studentsWithActivity);
    } catch (error) {
        console.error('Get student activity error:', error);
        res.status(500).json({ message: 'Failed to fetch activity', error: error.message });
    }
};

// Get inactive students (no activity in X days)
const getInactiveStudents = async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 30;
        const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

        const inactiveStudents = await prisma.user.findMany({
            where: {
                role: 'student',
                OR: [
                    { lastLoginAt: null },
                    { lastLoginAt: { lt: cutoffDate } }
                ]
            },
            select: {
                id: true,
                name: true,
                email: true,
                lastLoginAt: true,
                createdAt: true,
                courseAccess: {
                    where: { status: 'ACTIVE' },
                    select: { course: { select: { title: true } } }
                }
            },
            orderBy: { lastLoginAt: 'asc' }
        });

        res.json(inactiveStudents);
    } catch (error) {
        console.error('Get inactive students error:', error);
        res.status(500).json({ message: 'Failed to fetch inactive students', error: error.message });
    }
};

// Get individual student analytics
const getStudentAnalytics = async (req, res) => {
    try {
        const { id } = req.params;

        const student = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
                lastLoginAt: true,
                createdAt: true,
                progress: {
                    include: {
                        lesson: {
                            select: {
                                id: true,
                                title: true,
                                order: true,
                                course: { select: { id: true, title: true } }
                            }
                        }
                    },
                    orderBy: { updatedAt: 'desc' }
                },
                courseAccess: {
                    include: {
                        course: {
                            select: {
                                id: true,
                                title: true,
                                _count: { select: { lessons: true } }
                            }
                        }
                    }
                },
                quizAttempts: {
                    include: {
                        quiz: { select: { title: true, passingScore: true } }
                    },
                    orderBy: { attemptedAt: 'desc' }
                }
            }
        });

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        // Calculate course progress percentages
        const courseProgress = {};
        student.courseAccess.forEach(access => {
            const courseId = access.course.id;
            const totalLessons = access.course._count.lessons;
            const completedLessons = student.progress.filter(
                p => p.lesson.course.id === courseId && p.isCompleted
            ).length;
            courseProgress[courseId] = {
                courseName: access.course.title,
                totalLessons,
                completedLessons,
                percentage: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
                status: access.status
            };
        });

        res.json({
            ...student,
            courseProgress
        });
    } catch (error) {
        console.error('Get student analytics error:', error);
        res.status(500).json({ message: 'Failed to fetch analytics', error: error.message });
    }
};

// Update last login (call this on login)
const updateLastLogin = async (userId) => {
    try {
        await prisma.user.update({
            where: { id: userId },
            data: { lastLoginAt: new Date() }
        });
    } catch (error) {
        console.error('Update last login error:', error);
    }
};

// Get dashboard stats
const getDashboardStats = async (req, res) => {
    try {
        const [totalStudents, activeStudents, totalCourses, totalLessons] = await Promise.all([
            prisma.user.count({ where: { role: 'student' } }),
            prisma.user.count({
                where: {
                    role: 'student',
                    lastLoginAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
                }
            }),
            prisma.course.count(),
            prisma.lesson.count()
        ]);

        res.json({
            totalStudents,
            activeStudents,
            inactiveStudents: totalStudents - activeStudents,
            totalCourses,
            totalLessons
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
    }
};

module.exports = {
    getAllStudentActivity,
    getInactiveStudents,
    getStudentAnalytics,
    updateLastLogin,
    getDashboardStats
};
