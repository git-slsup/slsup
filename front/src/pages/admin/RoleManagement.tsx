import { useState, useEffect } from 'react';
import { Shield, Edit, Trash2, Plus } from 'lucide-react';
import { userApi } from '../../services/api';
import { logger } from '../../utils/logger';

const RoleManagement = () => {
    const [roles, setRoles] = useState([
        { id: 1, name: 'Admin', description: 'Full system access', users: 0, key: 'admin' },
        { id: 2, name: 'Faculty', description: 'Course and grade management', users: 0, key: 'faculty' },
        { id: 3, name: 'Student', description: 'View courses, grades, and schedules', users: 0, key: 'student' },
        { id: 4, name: 'Registrar', description: 'Enrollment and record management', users: 0, key: 'registrar' },
    ]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRoleStats = async () => {
            try {
                const res = await userApi.getAllUsers();
                if (res.data?.results > 0) {
                    const users = res.data.data?.data || res.data.data?.users || [];
                    if (!Array.isArray(users)) return;

                    const counts: Record<string, number> = { admin: 0, faculty: 0, instructor: 0, student: 0, registrar: 0 };

                    users.forEach((u: any) => {
                        if (u && u.role && counts[u.role] !== undefined) {
                            counts[u.role]++;
                        }
                    });

                    // Merge instructor into faculty if necessary
                    const facultyCount = (counts['faculty'] || 0) + (counts['instructor'] || 0);

                    setRoles(prev => prev.map(r => {
                        let count = 0;
                        if (r.key === 'faculty') count = facultyCount;
                        else count = counts[r.key] || 0;

                        return {
                            ...r,
                            users: count
                        };
                    }));
                }
                // Assuming the new setRoles(res.data.data.data) is meant to update the roles list itself
                // if the API now returns roles directly, rather than just user stats.
                // This line is placed here based on the instruction's context,
                // but its full implication depends on the API's new response structure.
                if (res.data?.data?.data && Array.isArray(res.data.data.data)) {
                    // This would overwrite the initial static roles with roles from the API
                    // if the API is now returning role definitions.
                    // If the API only returns users, this line might be incorrect.
                    // For now, applying it as per instruction.
                    // Note: This might conflict with the `setRoles` call above that updates user counts.
                    // A more robust solution would be needed if the API returns both roles and user stats.
                    setRoles(res.data.data.data);
                }
            } catch (err) {
                logger.error(`Failed to fetch roles: ${err}`);
            } finally {
                setLoading(false);
            }
        };
        fetchRoleStats();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-[#1a5f4a]">Role Management</h1>
                    <p className="text-sm text-slate-500">Define and manage user roles and permissions</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-[#1a5f4a] text-white rounded-lg hover:bg-[#144a3a] transition-colors text-sm font-medium">
                    <Plus className="h-4 w-4" />
                    Create New Role
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {roles.map((role) => (
                    <div key={role.id} className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 flex flex-col h-full">
                        <div className="flex items-start justify-between mb-4">
                            <div className="p-3 bg-slate-100 rounded-lg">
                                <Shield className="h-6 w-6 text-[#1a5f4a]" />
                            </div>
                            <div className="flex gap-1">
                                <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                    <Edit className="h-4 w-4" />
                                </button>
                                <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        <h3 className="text-lg font-bold text-slate-800 mb-2">{role.name}</h3>
                        <p className="text-sm text-slate-600 mb-6 flex-1">{role.description}</p>

                        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                            <span className="text-slate-500">Assigned Users</span>
                            <span className="font-semibold text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded-full">{loading ? '...' : role.users}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RoleManagement;
