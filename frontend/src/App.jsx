import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './Dashboard';
import MyTickets from './pages/MyTickets';
import Projects from './pages/Projects';
import Settings from './pages/Settings';
import TicketDetails from './pages/TicketDetails';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            localStorage.getItem('user') &&
              JSON.parse(localStorage.getItem('user'))?.email ? (
              <Dashboard />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/tickets/:id"
          element={
            localStorage.getItem('user') ? (
              <TicketDetails />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/login"
          element={
            localStorage.getItem('user') ? (
              <Navigate to="/" />
            ) : (
              <Login />
            )
          }
        />

        <Route
          path="/register"
          element={
            localStorage.getItem('user') ? (
              <Navigate to="/" />
            ) : (
              <Register />
            )
          }
        />

        <Route
          path="/my-tickets"
          element={
            localStorage.getItem('user') ? (
              <MyTickets />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/projects"
          element={
            localStorage.getItem('user') ? (
              <Projects />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="/settings"
          element={
            localStorage.getItem('user') ? (
              <Settings />
            ) : (
              <Navigate to="/login" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;