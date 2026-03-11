import { Navigate } from 'react-router-dom';

const RoleBasedRedirect = () => {
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;

    // Safely derive role
    const role = user?.role === 'faculty' ? 'faculty' :
        (user?.role || (user?.roles && user.roles.includes('admin') ? 'admin' : user?.roles?.includes('instructor') ? 'faculty' : 'student') || 'student');

    if (role === 'admin') {
        return <Navigate to="/dashboard/admin" replace />;
    } else if (role === 'faculty' || role === 'instructor') {
        return <Navigate to="/dashboard/faculty" replace />;
    } else {
        return <Navigate to="/dashboard/student" replace />;
    }
};

export default RoleBasedRedirect;
