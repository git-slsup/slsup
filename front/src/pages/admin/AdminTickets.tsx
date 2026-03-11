import { useState, useEffect, useCallback } from 'react';
import { HelpCircle, Search, Filter, Clock, CheckCircle, Loader2, AlertTriangle, Eye, X } from 'lucide-react';
import { userApi } from '../../services/api';
import { logger } from '../../utils/logger';

const AdminTickets = () => {
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTicket, setSelectedTicket] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [updating, setUpdating] = useState(false);

    const fetchTickets = useCallback(async () => {
        try {
            setLoading(true);
            const res = await userApi.getSupportTickets();
            setTickets(res.data.data.data);
        } catch (err) {
            logger.error(`Failed to fetch tickets: ${err}`);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTickets();
    }, [fetchTickets]);

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        setUpdating(true);
        try {
            await userApi.updateSupportTicket(id, { status: newStatus });
            setTickets(prev => prev.map(t => t._id === id ? { ...t, status: newStatus } : t));
            if (selectedTicket?._id === id) {
                setSelectedTicket({ ...selectedTicket, status: newStatus });
            }
        } catch (err) {
            logger.error(`Failed to update ticket: ${err}`);
            alert("Failed to update ticket status.");
        } finally {
            setUpdating(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'open': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'pending': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'closed': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high': return 'text-red-600';
            case 'medium': return 'text-orange-600';
            default: return 'text-emerald-600';
        }
    };

    const filteredTickets = tickets.filter(t => {
        const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.ticket_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'all' || t.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-[#1a5f4a] flex items-center gap-2">
                    <HelpCircle className="h-6 w-6" />
                    Support Ticket Management
                </h1>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search tickets by number, title or content..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#1a5f4a] transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg">
                        <Filter className="h-4 w-4 text-slate-400" />
                        <select
                            className="bg-transparent text-sm outline-none text-slate-600 font-medium"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="open">Open</option>
                            <option value="pending">Pending</option>
                            <option value="closed">Closed</option>
                        </select>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-slate-100">
                    <Loader2 className="h-10 w-10 animate-spin mx-auto text-[#1a5f4a] mb-2" />
                    <p className="text-slate-500">Loading support tickets...</p>
                </div>
            ) : filteredTickets.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-slate-100">
                    <CheckCircle className="h-12 w-12 mx-auto text-slate-200 mb-2" />
                    <p className="text-slate-500 font-medium">No tickets found.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4">Ticket</th>
                                    <th className="px-6 py-4">Student</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Priority</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredTickets.map((ticket) => (
                                    <tr key={ticket._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-mono text-xs font-bold text-[#1a5f4a]">{ticket.ticket_number}</div>
                                            <div className="text-sm font-semibold text-slate-800 mt-1 line-clamp-1">{ticket.title}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-slate-700">{ticket.student_id?.user_id?.first_name ? `${ticket.student_id.user_id.first_name} ${ticket.student_id.user_id.last_name}` : 'Unknown Student'}</div>
                                            <div className="text-[10px] text-slate-400 mt-0.5">{new Date(ticket.created_at).toLocaleString()}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded capitalize">{ticket.category}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-xs font-bold capitalize ${getPriorityColor(ticket.priority)}`}>
                                                {ticket.priority}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(ticket.status)} capitalize`}>
                                                {ticket.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => setSelectedTicket(ticket)}
                                                className="p-2 text-slate-400 hover:text-[#1a5f4a] hover:bg-emerald-50 rounded-lg transition-all"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Ticket Details Drawer/Modal */}
            {selectedTicket && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-end z-50">
                    <div className="bg-white h-full w-full max-w-lg shadow-2xl animate-in slide-in-from-right duration-300 overflow-y-auto">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">Ticket Details</h3>
                                <p className="text-xs font-mono text-[#1a5f4a]">{selectedTicket.ticket_number}</p>
                            </div>
                            <button
                                onClick={() => setSelectedTicket(null)}
                                className="p-2 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        <div className="p-6 space-y-8">
                            {/* Metadata */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Submitted By</p>
                                    <p className="text-sm font-semibold text-slate-800">
                                        {selectedTicket.student_id?.user_id?.first_name
                                            ? `${selectedTicket.student_id.user_id.first_name} ${selectedTicket.student_id.user_id.last_name}`
                                            : 'Unknown Student'}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Date</p>
                                    <p className="text-sm font-semibold text-slate-800">{new Date(selectedTicket.created_at).toLocaleString()}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Category</p>
                                    <p className="text-sm font-semibold text-slate-800 capitalize">{selectedTicket.category}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Priority</p>
                                    <p className={`text-sm font-bold capitalize ${getPriorityColor(selectedTicket.priority)}`}>{selectedTicket.priority}</p>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="space-y-3">
                                <h4 className="text-lg font-bold text-slate-800 border-l-4 border-[#1a5f4a] pl-3">{selectedTicket.title}</h4>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                                    {selectedTicket.description}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="pt-6 border-t border-slate-100">
                                <div className="flex items-center gap-2 mb-4">
                                    <Clock className="h-4 w-4 text-slate-400" />
                                    <span className="text-sm font-bold text-slate-700">Update Ticket Status</span>
                                </div>
                                <div className="flex gap-2">
                                    {['open', 'pending', 'closed'].map((status) => (
                                        <button
                                            key={status}
                                            disabled={updating || selectedTicket.status === status}
                                            onClick={() => handleUpdateStatus(selectedTicket._id, status)}
                                            className={`flex-1 px-4 py-2.5 rounded-lg text-xs font-bold capitalize transition-all border
                                                ${selectedTicket.status === status
                                                    ? `${getStatusColor(status)} shadow-sm`
                                                    : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                                                }
                                                disabled:opacity-50
                                            `}
                                        >
                                            {updating && selectedTicket.status !== status ? '...' : status}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3 text-amber-800">
                                <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                                <div className="text-xs">
                                    <p className="font-bold mb-1">Response Required</p>
                                    <p className="opacity-80">Updating the status helps students track their request. Make sure to contact the student via their registered email/phone if action is taken.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminTickets;
