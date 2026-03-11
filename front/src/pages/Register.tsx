import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { isValidRedirect } from '../utils/redirect';
import { authApi } from '../services/api';
import { logger } from '../utils/logger';
import mainLogo from '../assets/slsu-main.png';
import gumacaLogo from '../assets/slsu-gumaca1.png';

const Register: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Form State
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        passwordConfirm: '',
        role: 'student', // Default
        student_course: '',
        student_year_level: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.passwordConfirm) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            await authApi.register({
                ...formData,
                year_level: formData.student_year_level // Backend expects student_year_level? Check controller.
                // Controller line 43: student_year_level
            });

            const redirectPath = searchParams.get('redirect');
            alert("Registration successful! Please login.");
            if (redirectPath && isValidRedirect(redirectPath)) {
                navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
            } else {
                navigate('/login');
            }
        } catch (err: any) {
            logger.error(`Registration error: ${err}`);
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center p-4 font-sans">
            <div className="flex w-full max-w-[1000px] bg-white rounded-[20px] shadow-[0_10px_40px_rgba(0,0,0,0.2)] overflow-hidden flex-col md:flex-row min-h-[600px]">

                {/* Form Section */}
                <div className="flex-1 p-[60px_40px] flex flex-col justify-center order-2 md:order-1">
                    <div className="text-center mb-[30px]">
                        <div className="flex justify-center gap-[15px] mb-[20px]">
                            <img src={mainLogo} alt="SLSU Lucban Logo" className="w-[50px] h-[50px]" />
                            <img src={gumacaLogo} alt="SLSU Gumaca Logo" className="w-[50px] h-[50px]" />
                        </div>
                        <h1 className="text-[28px] text-[#1a5f4a] font-bold leading-tight">
                            Create Account
                        </h1>
                        <p className="text-slate-500 text-sm mt-2">Join the SLSU Portal</p>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100 text-center">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="flex gap-4">
                            <input
                                type="text"
                                name="first_name"
                                placeholder="First Name"
                                required
                                value={formData.first_name}
                                onChange={handleChange}
                                className="flex-1 p-3 bg-[#e8e8e8] rounded-lg text-sm outline-none focus:bg-[#d8d8d8]"
                            />
                            <input
                                type="text"
                                name="last_name"
                                placeholder="Last Name"
                                required
                                value={formData.last_name}
                                onChange={handleChange}
                                className="flex-1 p-3 bg-[#e8e8e8] rounded-lg text-sm outline-none focus:bg-[#d8d8d8]"
                            />
                        </div>

                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className="p-3 bg-[#e8e8e8] rounded-lg text-sm outline-none focus:bg-[#d8d8d8]"
                        />

                        <div className="flex gap-4">
                            <input
                                type="text"
                                name="student_course"
                                placeholder="Course (e.g. BSIT)"
                                required
                                value={formData.student_course}
                                onChange={handleChange}
                                className="flex-1 p-3 bg-[#e8e8e8] rounded-lg text-sm outline-none focus:bg-[#d8d8d8]"
                            />
                            <select
                                name="student_year_level"
                                value={formData.student_year_level}
                                onChange={handleChange}
                                className="flex-1 p-3 bg-[#e8e8e8] rounded-lg text-sm outline-none focus:bg-[#d8d8d8]"
                            >
                                <option value="">Year Level</option>
                                <option value="1">1st Year</option>
                                <option value="2">2nd Year</option>
                                <option value="3">3rd Year</option>
                                <option value="4">4th Year</option>
                            </select>
                        </div>

                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            required
                            value={formData.password}
                            onChange={handleChange}
                            className="p-3 bg-[#e8e8e8] rounded-lg text-sm outline-none focus:bg-[#d8d8d8]"
                        />
                        <input
                            type="password"
                            name="passwordConfirm"
                            placeholder="Confirm Password"
                            required
                            value={formData.passwordConfirm}
                            onChange={handleChange}
                            className="p-3 bg-[#e8e8e8] rounded-lg text-sm outline-none focus:bg-[#d8d8d8]"
                        />

                        <button
                            type="submit"
                            disabled={loading}
                            className="p-3 bg-[#1a5f4a] text-white rounded-full font-bold mt-2 hover:opacity-90 transition-opacity disabled:opacity-70"
                        >
                            {loading ? 'CREATING ACCOUNT...' : 'SIGN UP'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <span className="text-slate-500 text-sm">Already have an account? </span>
                        <button onClick={() => navigate('/login')} className="text-[#1a5f4a] font-bold text-sm hover:underline bg-transparent border-none cursor-pointer">
                            Log In
                        </button>
                    </div>
                </div>

                {/* Promo Section */}
                <div className="flex-1 bg-gradient-to-br from-[#1a5f4a] to-[#030d0a] p-[60px_40px] flex flex-col justify-center items-center text-center text-white order-1 md:order-2">
                    <div className="max-w-[300px]">
                        <h2 className="text-[36px] font-bold mb-[15px]">Welcome!</h2>
                        <p className="text-[16px] mb-[30px] opacity-95 leading-relaxed">
                            Create your account to access the SLSU Student Portal and manage your academic journey
                        </p>
                        <button
                            onClick={() => navigate('/login')}
                            className="px-[40px] py-[14px] bg-transparent text-white border-[2px] border-white rounded-[25px] text-[14px] font-semibold cursor-pointer transition-all hover:bg-white hover:text-[#1a5f4a]"
                        >
                            Sign In
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
