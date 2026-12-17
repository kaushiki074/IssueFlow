import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import {
    getTicketById,
    getCommentsByTicketId,
    addComment,
    getActivitiesByTicketId,
    addActivity
} from '../services/api';

function TicketDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const [ticket, setTicket] = useState(null);
    const [comments, setComments] = useState([]);
    const [activities, setActivities] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [commentError, setCommentError] = useState('');
    const [commentLoading, setCommentLoading] = useState(false);

    const fetchTicket = async () => {
        try {
            const response = await getTicketById(id);
            setTicket(response.data);
        } catch (err) {
            setError('Unable to load ticket details.');
        } finally {
            setLoading(false);
        }
    };

    const fetchComments = async () => {
        try {
            const response = await getCommentsByTicketId(id);
            setComments(response.data);
        } catch (err) {
            setCommentError('Unable to load comments.');
        }
    };

    const fetchActivities = async () => {
        try {
            const response = await getActivitiesByTicketId(id);
            setActivities(response.data);
        } catch (err) {
            console.error('Unable to load activities:', err);
        }
    };

    useEffect(() => {
        fetchTicket();
        fetchComments();
        fetchActivities();
    }, [id]);

    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!newComment.trim()) {
            setCommentError('Please enter a comment.');
            return;
        }

        try {
            setCommentError('');
            setCommentLoading(true);

            const username = user.username || 'User';

            const response = await addComment(id, {
                content: newComment.trim(),
                username
            });

            setComments(previous => [...previous, response.data]);
            setNewComment('');

            try {
                await addActivity(id, {
                    description: 'Added a comment',
                    username
                });

                await fetchActivities();
            } catch (activityErr) {
                console.error('Comment activity could not be saved:', activityErr);
                setCommentError(
                    'Comment saved, but its activity could not be recorded.'
                );
            }
        } catch (err) {
            setCommentError('Unable to add comment. Please try again.');
        } finally {
            setCommentLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Not available';

        return new Date(date).toLocaleString();
    };

    if (loading) {
        return (
            <div className="main-content">
                <div className="details-empty-state">
                    Loading ticket details...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="main-content">
                <div className="details-empty-state">
                    <p>{error}</p>
                    <button onClick={() => navigate(-1)}>
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    if (!ticket) {
        return (
            <div className="main-content">
                <div className="details-empty-state">
                    Ticket not found.
                </div>
            </div>
        );
    }

    const priorityClass = `priority-${(ticket.priority || 'low').toLowerCase()}`;
    const statusClass = `status-${(ticket.status || 'open').toLowerCase().replace(/\s+/g, '-')}`;

    return (
        <div className="main-content ticket-details-page">

            <button
                className="details-back-btn"
                onClick={() => navigate(-1)}
            >
                ← Back to Previous Page
            </button>

            <div className="details-header">
                <div>
                    <span className="details-eyebrow">TICKET DETAILS</span>
                    <h1>{ticket.title}</h1>
                    <p>Review issue information and track its activity.</p>
                </div>

                <div className="details-badges">
                    <span className={`priority-badge ${priorityClass}`}>
                        {ticket.priority}
                    </span>
                    <span className={`status-badge ${statusClass}`}>
                        {ticket.status}
                    </span>
                </div>
            </div>

            <div className="details-grid">

                <div className="details-main-column">

                    <section className="details-card">
                        <div className="details-section-heading">
                            <h2>Issue Description</h2>
                        </div>

                        <p className="details-description">
                            {ticket.description || 'No description provided.'}
                        </p>
                    </section>

                    <section className="details-card">
                        <div className="details-section-heading">
                            <h2>Activity History</h2>
                            <span className="details-count">
                                {activities.length} Activities
                            </span>
                        </div>

                        {activities.length === 0 ? (
                            <div className="details-empty-message">
                                No activity recorded yet.
                            </div>
                        ) : (
                            <div className="activity-timeline">
                                {activities.map(activity => (
                                    <div className="activity-item" key={activity.id}>
                                        <div className="activity-marker">✦</div>

                                        <div className="activity-content">
                                            <strong>{activity.username}</strong>
                                            <p>{activity.description}</p>
                                            <small>
                                                {formatDate(activity.createdAt)}
                                            </small>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="details-card">
                        <div className="details-section-heading">
                            <h2>Comments</h2>
                            <span className="details-count">
                                {comments.length} Comments
                            </span>
                        </div>

                        {comments.length === 0 ? (
                            <div className="details-empty-message">
                                No comments yet. Be the first to comment!
                            </div>
                        ) : (
                            <div className="comments-list">
                                {comments.map(comment => (
                                    <div className="comment-item" key={comment.id}>
                                        <div className="comment-avatar">
                                            {(comment.username || 'U')
                                                .charAt(0).toUpperCase()}
                                        </div>

                                        <div className="comment-content">
                                            <div className="comment-heading">
                                                <strong>{comment.username}</strong>
                                                <small>
                                                    {formatDate(comment.createdAt)}
                                                </small>
                                            </div>

                                            <p>{comment.content}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <form
                            className="comment-form"
                            onSubmit={handleAddComment}
                        >
                            <textarea
                                value={newComment}
                                onChange={e => setNewComment(e.target.value)}
                                placeholder="Write your comment..."
                                rows="3"
                            />

                            {commentError && (
                                <p className="comment-error">
                                    {commentError}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={commentLoading}
                            >
                                {commentLoading ? 'Adding...' : 'Add Comment'}
                            </button>
                        </form>
                    </section>

                </div>

                <aside className="details-sidebar">
                    <section className="details-card">
                        <div className="details-section-heading">
                            <h2>Ticket Information</h2>
                        </div>

                        <div className="ticket-metadata">
                            <div>
                                <span>Project</span>
                                <strong>{ticket.project || 'Not assigned'}</strong>
                            </div>

                            <div>
                                <span>Issue Type</span>
                                <strong>{ticket.issueType || 'Not specified'}</strong>
                            </div>

                            <div>
                                <span>Assignee</span>
                                <strong>{ticket.assignee || 'Unassigned'}</strong>
                            </div>

                            <div>
                                <span>Priority</span>
                                <strong>{ticket.priority}</strong>
                            </div>

                            <div>
                                <span>Status</span>
                                <strong>{ticket.status}</strong>
                            </div>
                        </div>
                    </section>

                    <section className="details-card">
                        <div className="details-section-heading">
                            <h2>Dates</h2>
                        </div>

                        <div className="ticket-metadata">
                            <div>
                                <span>Created At</span>
                                <strong>{formatDate(ticket.createdAt)}</strong>
                            </div>

                            <div>
                                <span>Last Updated</span>
                                <strong>{formatDate(ticket.updatedAt)}</strong>
                            </div>
                        </div>
                    </section>
                </aside>

            </div>
        </div>
    );
}

export default TicketDetails;