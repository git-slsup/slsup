import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { isValidRedirect } from '../utils/redirect';
import { logger } from '../utils/logger';
// import { useAuth } from '../context/AuthContext';
// import { User, Lock } from 'lucide-react'; 
import { authApi } from '../services/api';
import mainLogo from '../assets/slsu-main.png';
import gumacaLogo from '../assets/slsu-gumaca1.png';

const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    // const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // logger.debug('Logging in with', email, password);
            const response = await authApi.login({ email, password });
            const { token } = response.data;
            const { user } = response.data.data;

            // Store token
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Redirect based on roles
            const roles = user.roles || [];
            const primaryRole = user.role || (roles.length > 0 ? roles[0] : '');
            logger.info(`User roles: ${JSON.stringify(roles)}, Primary: ${primaryRole}`);

            const redirectPath = searchParams.get('redirect');
            if (redirectPath && isValidRedirect(redirectPath)) {
                logger.info(`Redirecting to valid path: ${redirectPath}`);
                navigate(redirectPath);
            } else if (roles.includes('admin') || roles.includes('administrator')) {
                navigate('/dashboard/admin');
            } else if (roles.includes('faculty') || roles.includes('instructor')) {
                navigate('/dashboard/faculty');
            } else if (roles.includes('student')) {
                navigate('/dashboard/student');
            } else {
                logger.warn('No matching role found, falling back to student');
                navigate('/dashboard/student');
            }

        } catch (err: any) {
            logger.error(`Login error: ${err}`);
            setError(err.response?.data?.message || 'Failed to login. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center p-4 font-sans">
            <div className="flex w-full max-w-[1000px] bg-white rounded-[20px] shadow-[0_10px_40px_rgba(0,0,0,0.2)] overflow-hidden flex-col md:flex-row min-h-[600px]">
                {/* Login Form Section */}
                <div className="flex-1 p-[60px_40px] flex flex-col justify-center">
                    <div className="text-center mb-[40px]">
                        <div className="flex justify-center gap-[15px] mb-[20px]">
                            <img src={mainLogo} alt="SLSU Lucban Logo" className="w-[68px] h-[68px]" />
                            <img src={gumacaLogo} alt="SLSU Gumaca Logo" className="w-[68px] h-[68px]" />
                        </div>
                        <h1 className="text-[28px] text-[#1a5f4a] font-bold leading-tight">
                            SLSU Gumaca<br />Student Portal
                        </h1>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100 text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-[20px]">
                        <div className="flex flex-col">
                            <input
                                type="text"
                                placeholder="Student ID / Email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="p-[12px_15px] border-none bg-[#e8e8e8] rounded-[8px] text-[14px] text-[#333] transition-colors focus:outline-none focus:bg-[#d8d8d8]"
                            />
                        </div>

                        <div className="flex flex-col">
                            <input
                                type="password"
                                placeholder="Password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="p-[12px_15px] border-none bg-[#e8e8e8] rounded-[8px] text-[14px] text-[#333] transition-colors focus:outline-none focus:bg-[#d8d8d8]"
                            />
                        </div>

                        <div className="text-right -mt-[10px]">
                            <a href="#" className="text-[#0099ff] no-underline text-[14px] hover:text-[#0077cc] transition-colors">
                                Forgot your password?
                            </a>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="p-[14px] bg-[#1a5f4a] text-white border-none rounded-[25px] text-[16px] font-semibold cursor-pointer transition-opacity hover:opacity-90 mt-[15px] disabled:opacity-70"
                        >
                            {loading ? 'LOGGING IN...' : 'LOG IN'}
                        </button>
                    </form>
                </div>

                {/* Promo Section */}
                <div className="flex-1 bg-gradient-to-br from-[#1a5f4a] to-[#030d0a] p-[60px_40px] flex flex-col justify-center items-center text-center text-white">
                    <div className="max-w-[300px]">
                        <h2 className="text-[36px] font-bold mb-[15px]">Welcome Back!</h2>
                        <p className="text-[16px] mb-[30px] opacity-95 leading-relaxed">
                            Access your portal and manage your academic journey
                        </p>

                        <button
                            onClick={() => navigate('/register')}
                            className="px-[40px] py-[14px] bg-transparent text-white border-[2px] border-white rounded-[25px] text-[14px] font-semibold cursor-pointer transition-all hover:bg-white hover:text-[#1a5f4a]"
                        >
                            Activate Account
                        </button>

                        <div className="mt-[20px] text-[14px]">
                            Don't have an account? <button onClick={() => navigate('/register')} className="text-white font-semibold hover:opacity-80 transition-opacity underline bg-transparent border-none cursor-pointer p-0">Access Portal</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
