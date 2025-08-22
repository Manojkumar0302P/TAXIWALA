import { useEffect, useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import './index.css';

function MyRides({ token }) {
  const [rides, setRides] = useState([]);
  const [msg, setMsg] = useState("");

  const defaultPosition = [12.9716, 77.5946];

  const fetchRides = async () => {
    if (!token) {
      setMsg("❌ Please login first!");
      console.warn("No token provided to fetch rides");
      return;
    }

    try {
      console.log("Fetching rides with token:", token);
      const res = await axios.get("http://localhost:5000/api/rides/myrides", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Rides fetched:", res.data);

      if (!res.data.rides || res.data.rides.length === 0) {
        setMsg("No rides found for this user.");
      } else {
        setMsg("");
      }

      setRides(res.data.rides);
    } catch (err) {
      console.error("Error fetching rides:", err.response || err);
      const serverMsg = err.response?.data?.msg || err.response?.statusText || "Error fetching rides";
      setMsg(`❌ ${serverMsg}`);
    }
  };

  useEffect(() => {
    fetchRides();
  }, [token]);

  return (
    <div className="rides-page">
      <h2>My Rides</h2>
      {msg && <p>{msg}</p>}

      <div className="rides-container">
        {rides.map((ride) => (
          <div key={ride._id} className="ride-card">
            <h3>Pickup: {ride.pickup?.address}</h3>
            <h3>Destination: {ride.destination?.address}</h3>
            <p>Fare: ₹{ride.fare}</p>
            {ride.createdAt && <p>Date: {new Date(ride.createdAt).toLocaleString()}</p>}
          </div>
        ))}
      </div>

      <div className="map-container">
        <MapContainer center={defaultPosition} zoom={12} style={{ height: "400px", width: "100%" }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          {rides.map((ride) => {
            const pickupCoords = ride.pickup?.location?.coordinates || [defaultPosition[1], defaultPosition[0]];
            const destCoords = ride.destination?.location?.coordinates || [defaultPosition[1], defaultPosition[0]];

            const pickupPos = [pickupCoords[1], pickupCoords[0]]; // Leaflet needs [lat, lng]
            const destPos = [destCoords[1], destCoords[0]];

            return (
              <Marker key={ride._id} position={pickupPos}>
                <Popup>Pickup: {ride.pickup?.address}</Popup>
              </Marker>
            ) && (
              <Marker key={ride._id + "-dest"} position={destPos}>
                <Popup>Destination: {ride.destination?.address}</Popup>
              </Marker>
            ) && (
              <Polyline key={ride._id + "-line"} positions={[pickupPos, destPos]} color="blue" />
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}

export default MyRides;
