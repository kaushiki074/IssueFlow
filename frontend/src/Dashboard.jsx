import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './App.css';

import {
    getAllTickets,
    createTicket,
    updateTicket,
    deleteTicket,
    addActivity,
} from './services/api';

function Dashboard() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const navigate = useNavigate();
    const location = useLocation();

    const [tickets, setTickets] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const formRef = useRef(null);

    const initialForm = {
        title: '',
        description: '',
        issueType: 'Bug',
        priority: 'Medium',
        status: 'Open',
        project: '',
        assignee: '',
    };

    const [formData, setFormData] = useState(initialForm);

    // Logout
    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login', { replace: true });
        window.location.reload();
    };

    // Handle form changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    // Fetch tickets
    const fetchTickets = async () => {
        try {
            const response = await getAllTickets();
            setTickets(response.data);
        } catch (error) {
            console.error('Error fetching tickets:', error);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    // Scroll to create form when opened
    useEffect(() => {
        if (showForm && formRef.current) {
            formRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, [showForm]);

    // Search and filter
    const filteredTickets = tickets.filter((ticket) => {
        const search = searchTerm.toLowerCase();

        const matchesSearch =
            ticket.title?.toLowerCase().includes(search) ||
            ticket.description?.toLowerCase().includes(search) ||
            ticket.project?.toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === 'All' ||
            ticket.status === statusFilter;

        const matchesPriority =
            priorityFilter === 'All' ||
            ticket.priority === priorityFilter;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    // Create or update ticket
    const handleCreateTicket = async (e) => {
        e.preventDefault();

        try {
            const username = user.username || 'User';

            if (editingId !== null) {
                const oldTicket = tickets.find(
                    (ticket) => ticket.id === editingId
                );

                await updateTicket(editingId, formData);

                if (oldTicket && oldTicket.status !== formData.status) {
                    await addActivity(editingId, {
                        description: `Changed status from ${oldTicket.status} to ${formData.status}`,
                        username,
                    });
                }

                if (oldTicket && oldTicket.priority !== formData.priority) {
                    await addActivity(editingId, {
                        description: `Changed priority from ${oldTicket.priority} to ${formData.priority}`,
                        username,
                    });
                }

                if (oldTicket && oldTicket.title !== formData.title) {
                    await addActivity(editingId, {
                        description: 'Updated ticket title',
                        username,
                    });
                }

                if (
                    oldTicket &&
                    oldTicket.description !== formData.description
                ) {
                    await addActivity(editingId, {
                        description: 'Updated ticket description',
                        username,
                    });
                }

                if (oldTicket && oldTicket.assignee !== formData.assignee) {
                    await addActivity(editingId, {
                        description: `Changed assignee from ${oldTicket.assignee || 'Unassigned'} to ${formData.assignee || 'Unassigned'}`,
                        username,
                    });
                }
            } else {
                const response = await createTicket(formData);
                const newTicket = response.data;

                await addActivity(newTicket.id, {
                    description: 'Created this ticket',
                    username,
                });
            }

            setFormData(initialForm);
            setEditingId(null);
            setShowForm(false);

            await fetchTickets();

        } catch (error) {
            console.error('Error saving ticket:', error);

            alert(
                'Ticket update may have succeeded, but activity recording or saving failed. Please check the ticket before retrying.'
            );
        }
    };

    // Edit ticket
    const handleEdit = (ticket) => {
        setFormData({
            title: ticket.title || '',
            description: ticket.description || '',
            issueType: ticket.issueType || 'Bug',
            priority: ticket.priority || 'Medium',
            status: ticket.status || 'Open',
            project: ticket.project || '',
            assignee: ticket.assignee || '',
        });

        setEditingId(ticket.id);
        setShowForm(true);
    };

    // Delete ticket
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this ticket?')) {
            return;
        }

        try {
            await deleteTicket(id);
            await fetchTickets();
        } catch (error) {
            console.error('Error deleting ticket:', error);
            alert('Unable to delete ticket.');
        }
    };

    // Statistics
    const openTickets = tickets.filter(
        (ticket) => ticket.status === 'Open'
    ).length;

    const inProgressTickets = tickets.filter(
        (ticket) => ticket.status === 'In Progress'
    ).length;

    const resolvedTickets = tickets.filter(
        (ticket) => ticket.status === 'Resolved'
    ).length;

    // Greeting
    const hour = new Date().getHours();

    const greeting =
        hour < 12
            ? 'Good morning'
            : hour < 17
                ? 'Good afternoon'
                : 'Good evening';

    // Badge classes
    const getPriorityClass = (priority) => {
        return `priority-${priority?.toLowerCase() || 'medium'}`;
    };

    const getStatusClass = (status) => {
        return `status-${status?.toLowerCase().replace(/\s+/g, '-') || 'open'}`;
    };

    // Open create form
    const openCreateForm = () => {
        setEditingId(null);
        setFormData({ ...initialForm });
        setShowForm(true);
    };

    // Close form
    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setFormData({ ...initialForm });
    };

    return (
        <div className="app">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="sidebar-brand">
                    <h2>IssueFlow</h2>
                </div>

                <p className="menu-label">WORKSPACE</p>

                <nav className="sidebar-menu">

                    <div
                        className={`menu-item ${location.pathname === '/' ? 'active' : ''}`}
                        onClick={() => navigate('/')}
                    >
                        <span className="nav-icon">▦</span>
                        <span>Dashboard</span>
                    </div>

                    <div
                        className={`menu-item ${location.pathname === '/my-tickets' ? 'active' : ''}`}
                        onClick={() => navigate('/my-tickets')}
                    >
                        <span className="nav-icon">☷</span>
                        <span>My Tickets</span>
                    </div>

                    <div
                        className={`menu-item ${location.pathname === '/projects' ? 'active' : ''}`}
                        onClick={() => navigate('/projects')}
                    >
                        <span className="nav-icon">▣</span>
                        <span>Projects</span>
                    </div>

                    <p className="menu-label">PREFERENCES</p>

                    <div
                        className={`menu-item ${location.pathname === '/settings' ? 'active' : ''}`}
                        onClick={() => navigate('/settings')}
                    >
                        <span className="nav-icon">⚙</span>
                        <span>Settings</span>
                    </div>

                </nav>

                <div className="sidebar-bottom">

                    <div className="sidebar-user">
                        <div className="user-info">
                            <strong>{user.username || 'User'}</strong>
                        </div>
                    </div>

                    <button
                        className="logout-btn"
                        onClick={handleLogout}
                    >
                        Logout ↗
                    </button>

                </div>

            </aside>

            {/* Main Content */}
            <main className="main-content">

                {/* Topbar */}
                <header className="topbar">

                    <div className="topbar-title">
                        <span className="workspace-label">
                            MY WORKSPACE
                        </span>

                        <h1>Dashboard</h1>
                    </div>

                    <div className="topbar-actions">
                        <span className="workspace-status">
                            <span className="online-dot"></span>
                            Workspace active
                        </span>
                    </div>

                </header>

                {/* Welcome Section */}
                <section className="welcome">

                    <div>
                        <p className="welcome-tag">YOUR WORKSPACE</p>

                        <h1>
                            {greeting}, {user.username || 'User'}! 👋
                        </h1>

                        <p>
                            Here's what's happening with your team's issues.
                            Stay organized and keep everything moving.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="welcome-create-btn"
                        onClick={openCreateForm}
                    >
                        + Create New Ticket
                    </button>

                </section>

                {/* Statistics */}
                <section className="stats">

                    <div className="stat-card">
                        <div className="stat-icon total-icon">▦</div>
                        <p>Total Tickets</p>
                        <h2>{tickets.length}</h2>
                        <small>All workspace tickets</small>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon open-icon">◷</div>
                        <p>Open Tickets</p>
                        <h2>{openTickets}</h2>
                        <small>Waiting to be started</small>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon progress-icon">↻</div>
                        <p>In Progress</p>
                        <h2>{inProgressTickets}</h2>
                        <small>Currently being worked on</small>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon resolved-icon">✓</div>
                        <p>Resolved</p>
                        <h2>{resolvedTickets}</h2>
                        <small>Successfully completed</small>
                    </div>

                </section>

                {/* Tickets Section */}
                <section className="tickets">

                    {/* Create/Edit Form */}
                    {showForm && (
                        <form
                            ref={formRef}
                            className="ticket-form"
                            onSubmit={handleCreateTicket}
                        >

                            <h2>
                                {editingId !== null
                                    ? 'Edit Ticket'
                                    : 'Create New Ticket'}
                            </h2>

                            <p>
                                Enter the details below to manage your issue.
                            </p>

                            <label>Ticket Title</label>

                            <input
                                name="title"
                                placeholder="Enter ticket title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />

                            <label>Description</label>

                            <textarea
                                name="description"
                                placeholder="Describe the issue..."
                                value={formData.description}
                                onChange={handleChange}
                            />

                            <label>Issue Type</label>

                            <select
                                name="issueType"
                                value={formData.issueType}
                                onChange={handleChange}
                            >
                                <option value="Bug">Bug</option>
                                <option value="Feature">Feature</option>
                                <option value="Task">Task</option>
                            </select>

                            <label>Priority</label>

                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>

                            <label>Status</label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                            </select>

                            <label>Project Name</label>

                            <input
                                name="project"
                                placeholder="Enter project name"
                                value={formData.project}
                                onChange={handleChange}
                            />

                            <label>Assignee</label>

                            <input
                                name="assignee"
                                placeholder="Enter assignee name"
                                value={formData.assignee}
                                onChange={handleChange}
                            />

                            <div className="form-actions">

                                <button type="submit">
                                    {editingId !== null
                                        ? 'Update Ticket'
                                        : 'Save Ticket'}
                                </button>

                                <button
                                    type="button"
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                            </div>

                        </form>
                    )}

                    {/* Ticket Heading */}
                    <div className="ticket-heading">

                        <div>
                            <h2>Recent Tickets</h2>

                            <p>
                                Manage and track your team's issues.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openCreateForm}
                        >
                            + Create Ticket
                        </button>

                    </div>

                    {/* Search and Filters */}
                    <div className="ticket-filters">

                        <input
                            type="text"
                            placeholder="⌕ Search by title, description or project..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                        </select>

                        <select
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                        >
                            <option value="All">All Priorities</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>

                    </div>

                    {/* Ticket Count */}
                    <div className="ticket-count">
                        Showing <strong>{filteredTickets.length}</strong> of{' '}
                        <strong>{tickets.length}</strong> tickets
                    </div>

                    {/* Ticket List */}
                    {filteredTickets.length === 0 ? (

                        <div className="empty-message">
                            <div className="empty-icon">▦</div>

                            <h3>No tickets found</h3>

                            <p>
                                Try changing your search or filters,
                                or create a new ticket.
                            </p>
                        </div>

                    ) : (

                        <div className="ticket-list">

                            {filteredTickets.map((ticket) => (

                                <div
                                    className="ticket-row"
                                    key={ticket.id}
                                >

                                    <div className="ticket-main-info">

                                        <h3
                                            onClick={() =>
                                                navigate(`/tickets/${ticket.id}`)
                                            }
                                        >
                                            {ticket.title}
                                        </h3>

                                        <p>
                                            {ticket.project || 'No project'}
                                            {' · '}
                                            {ticket.assignee || 'Unassigned'}
                                        </p>

                                        <small>
                                            {ticket.issueType || 'Task'}
                                            {' · '}
                                            Ticket #{ticket.id}
                                        </small>

                                    </div>

                                    <div className="ticket-info">

                                        <span className={getPriorityClass(ticket.priority)}>
                                            {ticket.priority || 'Medium'}
                                        </span>

                                        <span className={getStatusClass(ticket.status)}>
                                            {ticket.status || 'Open'}
                                        </span>

                                        <button
                                            className="edit-btn"
                                            onClick={() => handleEdit(ticket)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-btn"
                                            onClick={() => handleDelete(ticket.id)}
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default Dashboard;