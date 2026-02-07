import React, { useState } from 'react';
import axios from 'axios';

const QuizCreator = ({ lessonId, onSave, onCancel }) => {
    const [title, setTitle] = useState('');
    const [passingScore, setPassingScore] = useState(70);
    const [isRequired, setIsRequired] = useState(false);
    const [questions, setQuestions] = useState([
        { question: '', options: ['', '', '', ''], correctIndex: 0 }
    ]);

    const addQuestion = () => {
        setQuestions([...questions, { question: '', options: ['', '', '', ''], correctIndex: 0 }]);
    };

    const removeQuestion = (index) => {
        if (questions.length > 1) {
            setQuestions(questions.filter((_, i) => i !== index));
        }
    };

    const updateQuestion = (index, field, value) => {
        const updated = [...questions];
        updated[index][field] = value;
        setQuestions(updated);
    };

    const updateOption = (qIndex, oIndex, value) => {
        const updated = [...questions];
        updated[qIndex].options[oIndex] = value;
        setQuestions(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/quizzes', {
                lessonId,
                title,
                passingScore,
                isRequired,
                questions
            }, { headers: { Authorization: `Bearer ${token}` } });

            if (onSave) onSave();
        } catch (error) {
            alert('Failed to create quiz: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Create Quiz</h3>
            <form onSubmit={handleSubmit}>
                <div className="input-group">
                    <label>Quiz Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Module 1 Quiz"
                        required
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div className="input-group">
                        <label>Passing Score (%)</label>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            value={passingScore}
                            onChange={(e) => setPassingScore(parseInt(e.target.value))}
                        />
                    </div>
                    <div className="input-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                            type="checkbox"
                            checked={isRequired}
                            onChange={(e) => setIsRequired(e.target.checked)}
                            id="isRequired"
                        />
                        <label htmlFor="isRequired" style={{ marginBottom: 0 }}>Required to proceed</label>
                    </div>
                </div>

                <h4 style={{ marginBottom: '1rem' }}>Questions</h4>
                {questions.map((q, qIndex) => (
                    <div key={qIndex} style={{
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        padding: '1rem',
                        marginBottom: '1rem'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <strong>Question {qIndex + 1}</strong>
                            {questions.length > 1 && (
                                <button type="button" onClick={() => removeQuestion(qIndex)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>
                                    Remove
                                </button>
                            )}
                        </div>
                        <div className="input-group">
                            <input
                                type="text"
                                value={q.question}
                                onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                                placeholder="Enter question"
                                required
                            />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                            {q.options.map((opt, oIndex) => (
                                <div key={oIndex} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <input
                                        type="radio"
                                        name={`correct-${qIndex}`}
                                        checked={q.correctIndex === oIndex}
                                        onChange={() => updateQuestion(qIndex, 'correctIndex', oIndex)}
                                    />
                                    <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                                        placeholder={`Option ${oIndex + 1}`}
                                        style={{ flex: 1 }}
                                        required
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                <button type="button" onClick={addQuestion} className="btn btn-outline" style={{ marginBottom: '1.5rem' }}>
                    + Add Question
                </button>

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                        Save Quiz
                    </button>
                    {onCancel && (
                        <button type="button" onClick={onCancel} className="btn btn-outline" style={{ flex: 1 }}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
};

export default QuizCreator;
