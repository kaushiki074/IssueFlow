import { useEffect, useState } from 'react';
import { getAllTickets } from '../services/api';

function Projects() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchTickets = async () => {
            try {
                const response = await getAllTickets();
                setTickets(response.data);
            } catch (err) {
                setError('Unable to load projects.');
            } finally {
                setLoading(false);
            }
        };

        fetchTickets();
    }, []);

    const projects = [
        ...new Set(
            tickets
                .map(ticket => ticket.project?.trim())
                .filter(Boolean)
        )
    ];

    const filteredProjects = projects.filter(project =>
        project.toLowerCase().includes(search.toLowerCase())
    );

    const getProjectTickets = (project) =>
        tickets.filter(
            ticket => ticket.project?.trim() === project
        );

    return (
        <div className="main-content">

            <div className="page-header">
                <div>
                    <h1>Projects</h1>
                    <p>Track progress and manage project-wise tickets.</p>
                </div>
            </div>

            <div className="ticket-toolbar">
                <input
                    type="text"
                    placeholder="Search projects..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <span className="ticket-count">
                    {filteredProjects.length} Projects
                </span>
            </div>

            {loading ? (
                <div className="empty-state">
                    <p>Loading projects...</p>
                </div>
            ) : error ? (
                <div className="empty-state">
                    <p>{error}</p>
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="empty-state">
                    <h3>No projects found</h3>
                    <p>
                        {search
                            ? 'Try another project name.'
                            : 'Create a ticket with a project name to get started.'}
                    </p>
                </div>
            ) : (
                <div className="stats">
                    {filteredProjects.map(project => {
                        const projectTickets = getProjectTickets(project);

                        const open = projectTickets.filter(
                            ticket => ticket.status === 'Open'
                        ).length;

                        const inProgress = projectTickets.filter(
                            ticket => ticket.status === 'In Progress'
                        ).length;

                        const resolved = projectTickets.filter(
                            ticket => ticket.status === 'Resolved'
                        ).length;

                        const total = projectTickets.length;
                        const completion = total
                            ? Math.round((resolved / total) * 100)
                            : 0;

                        return (
                            <div className="stat-card project-card" key={project}>

                                <div className="project-card-header">
                                    <div className="project-icon">✦</div>
                                    <span className="project-label">
                                        PROJECT
                                    </span>
                                </div>

                                <h2>{project}</h2>

                                <div className="project-total">
                                    <span>Total Tickets</span>
                                    <strong>{total}</strong>
                                </div>

                                <div className="project-progress">
                                    <div className="project-progress-heading">
                                        <span>Completion</span>
                                        <strong>{completion}%</strong>
                                    </div>

                                    <div className="project-progress-bar">
                                        <div
                                            className="project-progress-fill"
                                            style={{ width: `${completion}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="project-status-list">
                                    <div>
                                        <span className="project-status-dot open-dot"></span>
                                        Open
                                        <strong>{open}</strong>
                                    </div>

                                    <div>
                                        <span className="project-status-dot progress-dot"></span>
                                        In Progress
                                        <strong>{inProgress}</strong>
                                    </div>

                                    <div>
                                        <span className="project-status-dot resolved-dot"></span>
                                        Resolved
                                        <strong>{resolved}</strong>
                                    </div>
                                </div>

                            </div>
                        );
                    })}
                </div>
            )}

        </div>
    );
}

export default Projects;