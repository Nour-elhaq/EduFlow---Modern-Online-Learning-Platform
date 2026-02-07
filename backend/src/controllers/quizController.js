const prisma = require('../utils/db');

// Create a quiz for a lesson
const createQuiz = async (req, res) => {
    try {
        const { lessonId, title, passingScore, isRequired, questions } = req.body;

        const quiz = await prisma.quiz.create({
            data: {
                lessonId,
                title,
                passingScore: passingScore || 70,
                isRequired: isRequired || false,
                questions: {
                    create: questions.map((q, index) => ({
                        question: q.question,
                        options: JSON.stringify(q.options),
                        correctIndex: q.correctIndex,
                        order: index
                    }))
                }
            },
            include: { questions: true }
        });

        res.status(201).json(quiz);
    } catch (error) {
        console.error('Create quiz error:', error);
        res.status(500).json({ message: 'Failed to create quiz', error: error.message });
    }
};

// Get quiz by ID
const getQuiz = async (req, res) => {
    try {
        const { id } = req.params;

        const quiz = await prisma.quiz.findUnique({
            where: { id },
            include: {
                questions: { orderBy: { order: 'asc' } },
                lesson: { select: { title: true, courseId: true } }
            }
        });

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        // Parse options JSON for each question
        const quizWithParsedOptions = {
            ...quiz,
            questions: quiz.questions.map(q => ({
                ...q,
                options: JSON.parse(q.options)
            }))
        };

        res.json(quizWithParsedOptions);
    } catch (error) {
        console.error('Get quiz error:', error);
        res.status(500).json({ message: 'Failed to fetch quiz', error: error.message });
    }
};

// Get quizzes for a lesson
const getQuizzesByLesson = async (req, res) => {
    try {
        const { lessonId } = req.params;

        const quizzes = await prisma.quiz.findMany({
            where: { lessonId },
            include: {
                questions: { orderBy: { order: 'asc' } },
                _count: { select: { attempts: true } }
            }
        });

        res.json(quizzes.map(q => ({
            ...q,
            questions: q.questions.map(ques => ({
                ...ques,
                options: JSON.parse(ques.options)
            }))
        })));
    } catch (error) {
        console.error('Get quizzes by lesson error:', error);
        res.status(500).json({ message: 'Failed to fetch quizzes', error: error.message });
    }
};

// Update quiz
const updateQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, passingScore, isRequired, questions } = req.body;

        // Delete existing questions and recreate
        if (questions) {
            await prisma.quizQuestion.deleteMany({ where: { quizId: id } });
        }

        const quiz = await prisma.quiz.update({
            where: { id },
            data: {
                ...(title && { title }),
                ...(passingScore !== undefined && { passingScore }),
                ...(isRequired !== undefined && { isRequired }),
                ...(questions && {
                    questions: {
                        create: questions.map((q, index) => ({
                            question: q.question,
                            options: JSON.stringify(q.options),
                            correctIndex: q.correctIndex,
                            order: index
                        }))
                    }
                })
            },
            include: { questions: true }
        });

        res.json(quiz);
    } catch (error) {
        console.error('Update quiz error:', error);
        res.status(500).json({ message: 'Failed to update quiz', error: error.message });
    }
};

// Delete quiz
const deleteQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.quiz.delete({ where: { id } });
        res.json({ message: 'Quiz deleted' });
    } catch (error) {
        console.error('Delete quiz error:', error);
        res.status(500).json({ message: 'Failed to delete quiz', error: error.message });
    }
};

// Submit quiz attempt
const submitQuizAttempt = async (req, res) => {
    try {
        const { id } = req.params; // quiz ID
        const userId = req.user.id;
        const { answers } = req.body; // array of selected indices

        const quiz = await prisma.quiz.findUnique({
            where: { id },
            include: { questions: { orderBy: { order: 'asc' } } }
        });

        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        // Calculate score
        let correct = 0;
        quiz.questions.forEach((q, i) => {
            if (answers[i] === q.correctIndex) {
                correct++;
            }
        });

        const score = Math.round((correct / quiz.questions.length) * 100);
        const passed = score >= quiz.passingScore;

        // Save attempt
        const attempt = await prisma.quizAttempt.create({
            data: {
                userId,
                quizId: id,
                score,
                passed,
                answers: JSON.stringify(answers)
            }
        });

        res.json({
            attempt,
            score,
            passed,
            correctAnswers: correct,
            totalQuestions: quiz.questions.length,
            passingScore: quiz.passingScore
        });
    } catch (error) {
        console.error('Submit quiz attempt error:', error);
        res.status(500).json({ message: 'Failed to submit quiz', error: error.message });
    }
};

// Get user's quiz results for a lesson
const getUserQuizResults = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const userId = req.user.id;

        const quizzes = await prisma.quiz.findMany({
            where: { lessonId },
            include: {
                attempts: {
                    where: { userId },
                    orderBy: { attemptedAt: 'desc' },
                    take: 1
                }
            }
        });

        const results = quizzes.map(quiz => ({
            quizId: quiz.id,
            title: quiz.title,
            isRequired: quiz.isRequired,
            passingScore: quiz.passingScore,
            lastAttempt: quiz.attempts[0] || null,
            passed: quiz.attempts[0]?.passed || false
        }));

        res.json(results);
    } catch (error) {
        console.error('Get user quiz results error:', error);
        res.status(500).json({ message: 'Failed to fetch results', error: error.message });
    }
};

// Check if user can proceed to next lesson (all required quizzes passed)
const checkLessonUnlock = async (req, res) => {
    try {
        const { lessonId } = req.params;
        const userId = req.user.id;

        const requiredQuizzes = await prisma.quiz.findMany({
            where: { lessonId, isRequired: true },
            include: {
                attempts: {
                    where: { userId, passed: true },
                    take: 1
                }
            }
        });

        const allPassed = requiredQuizzes.every(q => q.attempts.length > 0);

        res.json({
            canProceed: allPassed,
            requiredQuizzes: requiredQuizzes.length,
            passedQuizzes: requiredQuizzes.filter(q => q.attempts.length > 0).length
        });
    } catch (error) {
        console.error('Check lesson unlock error:', error);
        res.status(500).json({ message: 'Failed to check unlock', error: error.message });
    }
};

module.exports = {
    createQuiz,
    getQuiz,
    getQuizzesByLesson,
    updateQuiz,
    deleteQuiz,
    submitQuizAttempt,
    getUserQuizResults,
    checkLessonUnlock
};
