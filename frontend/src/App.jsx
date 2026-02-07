import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import LessonPlayer from './pages/LessonPlayer';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import CreateCourse from './pages/CreateCourse';
import CustomPage from './pages/CustomPage';
import About from './pages/About';
import Contact from './pages/Contact';
import PageList from './pages/admin/PageList';
import EditPage from './pages/admin/EditPage';
import UserList from './pages/admin/UserList';
import LessonManager from './pages/admin/LessonManager';
import EditCourse from './pages/admin/EditCourse';
import BuyCourse from './pages/BuyCourse';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

// Protected Route Component
const PrivateRoute = ({ children, adminOnly = false }) => {
    const { user, loading } = useAuth();

    if (loading) return <div>Loading...</div>;

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (adminOnly && user.role !== 'admin' && !user.isAdmin) {
        return <Navigate to="/" />;
    }

    return children;
};

// Placeholder for Dashboard (Removed)


// Placeholder for Course List (Removed)


function App() {
    return (
        <Router>
            <AuthProvider>
                <Navbar />
                <main style={{ minHeight: '80vh', paddingBottom: '2rem' }}>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/courses" element={<Courses />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/page/:slug" element={<CustomPage />} />
                        <Route path="/course/:id" element={<CourseDetails />} />
                        <Route path="/course/:id/lesson/:lessonId" element={
                            <PrivateRoute>
                                <LessonPlayer />
                            </PrivateRoute>
                        } />
                        <Route path="/course/:courseId/buy" element={
                            <PrivateRoute>
                                <BuyCourse />
                            </PrivateRoute>
                        } />

                        <Route path="/dashboard" element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        } />

                        <Route path="/admin/*" element={
                            <PrivateRoute adminOnly={true}>
                                <AdminPanel />
                            </PrivateRoute>
                        } />
                        <Route path="/admin/courses/new" element={
                            <PrivateRoute adminOnly={true}>
                                <CreateCourse />
                            </PrivateRoute>
                        } />
                        <Route path="/admin/pages" element={
                            <PrivateRoute adminOnly={true}>
                                <PageList />
                            </PrivateRoute>
                        } />
                        <Route path="/admin/pages/new" element={
                            <PrivateRoute adminOnly={true}>
                                <EditPage />
                            </PrivateRoute>
                        } />
                        <Route path="/admin/pages/:id" element={
                            <PrivateRoute adminOnly={true}>
                                <EditPage />
                            </PrivateRoute>
                        } />
                        <Route path="/admin/users" element={
                            <PrivateRoute adminOnly={true}>
                                <UserList />
                            </PrivateRoute>
                        } />
                        <Route path="/admin/courses/:courseId/lessons" element={
                            <PrivateRoute adminOnly={true}>
                                <LessonManager />
                            </PrivateRoute>
                        } />
                        <Route path="/admin/courses/:courseId/edit" element={
                            <PrivateRoute adminOnly={true}>
                                <EditCourse />
                            </PrivateRoute>
                        } />
                    </Routes>
                </main>
                <footer style={{
                    textAlign: 'center',
                    padding: '2rem',
                    backgroundColor: 'var(--card-bg)',
                    borderTop: '1px solid var(--border-color)',
                    color: 'var(--text-secondary)'
                }}>
                    &copy; {new Date().getFullYear()} EduFlow. All rights reserved.
                </footer>
            </AuthProvider>
        </Router>
    );
}

export default App;
