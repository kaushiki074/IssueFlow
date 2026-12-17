import axios from 'axios';

const AUTH_API = axios.create({
  baseURL: 'http://localhost:8080/api/auth',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const registerUser = (userData) =>
  AUTH_API.post('/register', userData);

export const loginUser = (userData) =>
  AUTH_API.post('/login', userData);