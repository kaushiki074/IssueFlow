import axios from 'axios';

const API = axios.create({
  baseURL: 'https://issueflow-backend-gv1d.onrender.com/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getAllTickets = () => API.get('/tickets');

export const getTicketById = (id) => API.get(`/tickets/${id}`);

export const createTicket = (ticket) => API.post('/tickets', ticket);

export const updateTicket = (id, ticket) =>
  API.put(`/tickets/${id}`, ticket);

export const deleteTicket = (id) => API.delete(`/tickets/${id}`);

export const updateUser = (id, userData) =>
  API.put(`/users/${id}`, userData);

export const getCommentsByTicketId = (ticketId) =>
  API.get(`/comments/ticket/${ticketId}`);

export const addComment = (ticketId, comment) =>
  API.post(`/comments/ticket/${ticketId}`, comment);

export const getActivitiesByTicketId = (ticketId) =>
  API.get(`/activities/ticket/${ticketId}`);

export const addActivity = (ticketId, activity) =>
  API.post(`/activities/ticket/${ticketId}`, activity);
