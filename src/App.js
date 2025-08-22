import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { useState } from "react";
import Login from "./Login";
import RideBooking from "./RideBooking";
import MyRides from "./MyRides";
import "leaflet/dist/leaflet.css";
import './index.css';
import Register from "./Register";

function App() {
  // Keep JWT token in state and localStorage
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  return (
   <Router>
  <div className="App">
    {/* Navigation Bar */}
    <nav>
      <h1 className="app-title"><span>T</span>axiWala</h1>
      <div className="nav-links">
        <Link to="/">Login</Link>
        <Link to="/book">Book Ride</Link>
        <Link to="/myrides">My Rides</Link>
        <Link to="/Register">register</Link>
      </div>
    </nav>

    {/* Routes */}
    <Routes>
      <Route path="/" element={<Login setToken={setToken} />} />
      <Route path="/book" element={<RideBooking token={token} />} />
      <Route path="/myrides" element={<MyRides token={token} />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  </div>
</Router>

  );
}

export default App;
