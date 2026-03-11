import { useState, useEffect } from 'react';
import { Search, Plus, Filter, Edit, Trash2, Key } from 'lucide-react';
import { userApi } from '../../services/api';
import { logger } from '../../utils/logger';

const UserManagement = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await userApi.getAllUsers();
                if (res.data.results > 0) {
                    // Check if data is in .data.data or fallback to .users if standardizing failed/delayed
                    const fetchedUsers = res.data.data.data || res.data.data.users || [];
                    setUsers(Array.isArray(fetchedUsers) ? fetchedUsers : []);
                } else {
                    setUsers(res.data.data.data);
                }
            } catch (err) {
                logger.error(`Failed to fetch users: ${err}`);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-[#1a5f4a]">User Management</h1>
                <button className="flex items-center gap-2 px-4 py-2 bg-[#1a5f4a] text-white rounded-lg hover:bg-[#144a3a] transition-colors text-sm font-medium">
                    <Plus className="h-4 w-4" />
                    Add New User
                </button>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200">
                {/* Toolbar */}
                <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row gap-4 justify-between">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5f4a]"
                        />
                    </div>
                    <div className="flex gap-2">
                        <button className="flex items-center gap-2 px-3 py-2 border border-slate-300 rounded-lg text-slate-700 text-sm hover:bg-slate-50">
                            <Filter className="h-4 w-4" />
                            Filter
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Email</th>
                                <th className="px-6 py-4">Role</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan={5} className="text-center py-4">Loading...</td></tr>
                            ) : users.length === 0 ? (
                                <tr><td colSpan={5} className="text-center py-4">No users found.</td></tr>
                            ) : (
                                users.map((user: any) => (
                                    <tr key={user.id || user._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-800">{user.first_name ? `${user.first_name} ${user.last_name}` : user.name}</td>
                                        <td className="px-6 py-4 text-slate-600">{user.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-semibold
                                                ${user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                                                    user.role === 'instructor' || user.role === 'faculty' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-blue-100 text-blue-700'}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`flex items-center gap-1.5 text-xs font-semibold
                                                ${user.status === 'active' || !user.status ? 'text-green-600' : 'text-slate-400'}`}>
                                                <span className={`h-2 w-2 rounded-full ${user.status === 'active' || !user.status ? 'bg-green-600' : 'bg-slate-400'}`}></span>
                                                {user.status || 'Active'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded" title="Edit">
                                                    <Edit className="h-4 w-4" />
                                                </button>
                                                <button className="p-1.5 text-slate-500 hover:text-orange-600 hover:bg-orange-50 rounded" title="Reset Password">
                                                    <Key className="h-4 w-4" />
                                                </button>
                                                <button className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded" title="Delete">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-4 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
                    <span>Showing {users.length} results</span>
                    <div className="flex gap-1">
                        <button className="px-3 py-1 border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50" disabled>Previous</button>
                        <button className="px-3 py-1 border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-50" disabled>Next</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
