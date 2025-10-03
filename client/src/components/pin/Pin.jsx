import { Marker, Popup } from "react-leaflet";
import "./pin.scss";
import { Link } from "react-router-dom";

function Pin({ item }) {
  return (
    <Marker position={[parseFloat(item.latitude), parseFloat(item.longitude)]}>
      <Popup>
        <div className="pin-popup">
          <img src={item.images[0] || "/no-image.jpg"} alt={item.title} />
          <div className="text-container">
            <Link to={`/${item.id}`}>{item.title}</Link>
            <p className="location">{item.location}</p>
            <div className="user-info">
              <img src={item.user?.avatar || "/noavatar.jpg"} alt="author" />
              <span>{item.user?.username || "Unknown"}</span>
            </div>
          </div>
        </div>
      </Popup>
    </Marker>
  );
}

export default Pin;
