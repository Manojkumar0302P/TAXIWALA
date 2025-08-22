import { useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import './index.css';

function RideBooking({ token }) {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [pickupPos, setPickupPos] = useState(null);
  const [destPos, setDestPos] = useState(null);
  const [fare, setFare] = useState("");
  const [msg, setMsg] = useState("");

  const defaultPosition = [12.9716, 77.5946];

  const getAddressFromCoords = async (lat, lng) => {
    try {
      const res = await axios.get("https://nominatim.openstreetmap.org/reverse", {
        params: { lat, lon: lng, format: "json" }
      });
      return res.data.display_name;
    } catch (err) {
      console.error(err);
      return "";
    }
  };

  const MapClickHandler = () => {
    useMapEvents({
      click: async (e) => {
        const { lat, lng } = e.latlng;
        const address = await getAddressFromCoords(lat, lng);

        if (!pickupPos) {
          setPickupPos([lat, lng]);
          setPickup(address);
        } else if (!destPos) {
          setDestPos([lat, lng]);
          setDestination(address);
        }
      }
    });
    return null;
  };

  const handleBookRide = async () => {
    if (!token) { setMsg("Please login first!"); return; }
    if (!pickupPos || !destPos) { setMsg("Select pickup & destination on map!"); return; }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/rides/book",
        {
          pickup: { address: pickup, coordinates: [pickupPos[1], pickupPos[0]] },
          destination: { address: destination, coordinates: [destPos[1], destPos[0]] },
          fare,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg(res.data.msg);
      setPickup(""); setDestination(""); setPickupPos(null); setDestPos(null); setFare("");
    } catch (err) {
      console.error(err);
      setMsg("Error booking ride");
    }
  };

  return (
    <div className="booking-page">
      <h2>Book a Ride</h2>
      <div className="booking-container">
        <input type="text" placeholder="Pickup Location" value={pickup} onChange={(e) => setPickup(e.target.value)} />
        <input type="text" placeholder="Destination" value={destination} onChange={(e) => setDestination(e.target.value)} />
        <input type="number" placeholder="Fare" value={fare} onChange={(e) => setFare(e.target.value)} />
        <button onClick={handleBookRide}>Book Ride</button>
        {msg && <p>{msg}</p>}
      </div>
      <div className="map-container">
        <MapContainer center={defaultPosition} zoom={13} style={{ height: "400px", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
          <MapClickHandler />
          {pickupPos && <Marker position={pickupPos}><Popup>Pickup: {pickup}</Popup></Marker>}
          {destPos && <Marker position={destPos}><Popup>Destination: {destination}</Popup></Marker>}
        </MapContainer>
      </div>
    </div>
  );
}

export default RideBooking;
