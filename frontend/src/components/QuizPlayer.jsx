import React, { useState } from 'react';
import axios from 'axios';

const QuizPlayer = ({ quiz, onComplete, onClose }) => {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState(Array(quiz.questions.length).fill(null));
    const [submitted, setSubmitted] = useState(false);
    const [result, setResult] = useState(null);

    const handleSelectAnswer = (optionIndex) => {
        if (submitted) return;
        const newAnswers = [...answers];
        newAnswers[currentQuestion] = optionIndex;
        setAnswers(newAnswers);
    };

    const handleSubmit = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`/api/quizzes/${quiz.id}/submit`,
                { answers },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setResult(res.data);
            setSubmitted(true);
            if (onComplete) onComplete(res.data);
        } catch (error) {
            alert('Failed to submit quiz');
        }
    };

    const question = quiz.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
        }}>
            <div className="card" style={{ width: '600px', maxWidth: '90%', padding: '2rem' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3>{quiz.title}</h3>
                    <button onClick={onClose} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem' }}>✕</button>
                </div>

                {/* Progress Bar */}
                <div style={{ backgroundColor: 'var(--border-color)', borderRadius: '4px', height: '8px', marginBottom: '1.5rem' }}>
                    <div style={{
                        width: `${progress}%`,
                        height: '100%',
                        backgroundColor: 'var(--primary-color)',
                        borderRadius: '4px',
                        transition: 'width 0.3s'
                    }}></div>
                </div>

                {!submitted ? (
                    <>
                        {/* Question */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                Question {currentQuestion + 1} of {quiz.questions.length}
                            </div>
                            <h4 style={{ fontSize: '1.2rem' }}>{question.question}</h4>
                        </div>

                        {/* Options */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            {question.options.map((option, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSelectAnswer(idx)}
                                    style={{
                                        padding: '1rem',
                                        border: answers[currentQuestion] === idx
                                            ? '2px solid var(--primary-color)'
                                            : '2px solid var(--border-color)',
                                        borderRadius: '8px',
                                        backgroundColor: answers[currentQuestion] === idx
                                            ? 'var(--primary-color)'
                                            : 'transparent',
                                        color: answers[currentQuestion] === idx ? 'white' : 'inherit',
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>

                        {/* Navigation */}
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <button
                                onClick={() => setCurrentQuestion(prev => prev - 1)}
                                disabled={currentQuestion === 0}
                                className="btn btn-outline"
                            >
                                Previous
                            </button>
                            {currentQuestion < quiz.questions.length - 1 ? (
                                <button
                                    onClick={() => setCurrentQuestion(prev => prev + 1)}
                                    disabled={answers[currentQuestion] === null}
                                    className="btn btn-primary"
                                >
                                    Next
                                </button>
                            ) : (
                                <button
                                    onClick={handleSubmit}
                                    disabled={answers.includes(null)}
                                    className="btn btn-primary"
                                >
                                    Submit Quiz
                                </button>
                            )}
                        </div>
                    </>
                ) : (
                    /* Results */
                    <div style={{ textAlign: 'center' }}>
                        <div style={{
                            fontSize: '4rem',
                            marginBottom: '1rem'
                        }}>
                            {result.passed ? '🎉' : '😞'}
                        </div>
                        <h2 style={{ marginBottom: '0.5rem' }}>
                            {result.passed ? 'Congratulations!' : 'Try Again'}
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                            You scored {result.score}% ({result.correctAnswers}/{result.totalQuestions} correct)
                        </p>
                        <div style={{
                            padding: '1rem',
                            borderRadius: '8px',
                            backgroundColor: result.passed ? '#10b98120' : '#ef444420',
                            color: result.passed ? '#10b981' : '#ef4444',
                            marginBottom: '1.5rem'
                        }}>
                            {result.passed
                                ? 'You passed! You can continue to the next lesson.'
                                : `You need ${result.passingScore}% to pass. Try again!`}
                        </div>
                        <button onClick={onClose} className="btn btn-primary">
                            {result.passed ? 'Continue' : 'Close'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuizPlayer;
