import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllTickets } from '../services/api';

function MyTickets() {
    const navigate = useNavigate();

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        const fetchTickets = async () => {
            try {
                const response = await getAllTickets();

                const myTickets = response.data.filter((ticket) =>
                    ticket.assignee?.trim().toLowerCase() ===
                    user.username?.trim().toLowerCase()
                );

                setTickets(myTickets);
            } catch (err) {
                setError('Unable to load tickets.');
            } finally {
                setLoading(false);
            }
        };

        fetchTickets();
    }, [user.username]);

    const filteredTickets = tickets.filter((ticket) => {
        const matchesSearch =
            ticket.title?.toLowerCase().includes(search.toLowerCase()) ||
            ticket.description?.toLowerCase().includes(search.toLowerCase()) ||
            ticket.project?.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === 'All' || ticket.status === statusFilter;

        const matchesPriority =
            priorityFilter === 'All' || ticket.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    const getStatusClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'open':
                return 'status-open';
            case 'in progress':
                return 'status-progress';
            case 'resolved':
                return 'status-resolved';
            default:
                return '';
        }
    };

    const getPriorityClass = (priority) => {
        switch (priority?.toLowerCase()) {
            case 'high':
                return 'priority-high';
            case 'medium':
                return 'priority-medium';
            case 'low':
                return 'priority-low';
            default:
                return '';
        }
    };

    return (
        <div className="main-content">

            <div className="page-header">
                <div>
                    <h1>My Tickets</h1>
                    <p>View and manage tickets assigned to you.</p>
                </div>

                <div className="ticket-count">
                    {tickets.length} Total Tickets
                </div>
            </div>

            {/* Ticket Statistics */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-info">
                        <p>Total Assigned</p>
                        <h2>{tickets.length}</h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-info">
                        <p>Open</p>
                        <h2>
                            {tickets.filter(t => t.status === 'Open').length}
                        </h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-info">
                        <p>In Progress</p>
                        <h2>
                            {tickets.filter(t => t.status === 'In Progress').length}
                        </h2>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-info">
                        <p>Resolved</p>
                        <h2>
                            {tickets.filter(t => t.status === 'Resolved').length}
                        </h2>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="ticket-toolbar">
                <input
                    type="text"
                    placeholder="Search my tickets..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="All">All Statuses</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                </select>

                <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                >
                    <option value="All">All Priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                </select>
            </div>

            {/* Tickets */}
            <div className="ticket-list">

                {loading && <p>Loading tickets...</p>}

                {error && <p className="error-message">{error}</p>}

                {!loading && !error && filteredTickets.length === 0 && (
                    <div className="empty-state">
                        <h3>No tickets found</h3>
                        <p>
                            {tickets.length === 0
                                ? 'No tickets are assigned to you yet.'
                                : 'Try changing your search or filters.'}
                        </p>
                    </div>
                )}

                {!loading && !error && filteredTickets.map((ticket) => (
                    <div className="ticket-row" key={ticket.id}>

                        <div className="ticket-main">
                            <h3
                                className="clickable-ticket-title"
                                onClick={() => navigate(`/tickets/${ticket.id}`)}
                            >
                                {ticket.title}
                            </h3>

                            <p>{ticket.description}</p>

                            <span className="ticket-project">
                                Project: {ticket.project || 'No project'}
                            </span>
                        </div>

                        <div className="ticket-info">
                            <span className={`priority-badge ${getPriorityClass(ticket.priority)}`}>
                                {ticket.priority}
                            </span>

                            <span className={`status-badge ${getStatusClass(ticket.status)}`}>
                                {ticket.status}
                            </span>
                        </div>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default MyTickets;