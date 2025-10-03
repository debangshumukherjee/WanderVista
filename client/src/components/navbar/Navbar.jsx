import { useContext, useState, useEffect } from "react";
import "./navbar.scss";
import { Link, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useNotificationStore } from "../../lib/notificationStore";

function Navbar() {
  const [open, setOpen] = useState(false);
  const { currentUser } = useContext(AuthContext);
  const location = useLocation();

  const fetch = useNotificationStore((state) => state.fetch);
  const number = useNotificationStore((state) => state.number);

  useEffect(() => {
    if (currentUser) {
      fetch();
    }
  }, [currentUser, fetch]);

  const isActive = (path) => location.pathname === path;

  return (
    <nav>
      <div className="left">
        <Link to="/" className="logo">
          <img src="/logo.png" alt="WanderVista Logo" />
          <span>WanderVista</span>
        </Link>
        <div className="desktop-nav">
          <Link to="/" className={isActive("/") ? "active" : ""}>
            Home
          </Link>
          <Link to="/list" className={isActive("/list") ? "active" : ""}>
            Places
          </Link>
          <Link to="/about" className={isActive("/about") ? "active" : ""}>
            About Us
          </Link>
          <Link to="/plan" className={isActive("/plan") ? "active" : ""}>
            Plan
          </Link>
        </div>
      </div>
      <div className="right">
        <div className="desktop-nav">
          {currentUser ? (
            <div className="user">
              <img src={currentUser.avatar || "/noavatar.jpg"} alt="" />
              <span>{currentUser.username}</span>
              <Link
                to="/profile"
                className={`profile-btn ${
                  isActive("/profile") ? "active" : ""
                }`}
              >
                {number > 0 && <div className="notification">{number}</div>}
                <span>Profile</span>
              </Link>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className={`login-btn ${isActive("/login") ? "active" : ""}`}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className={`signup-btn ${
                  isActive("/register") ? "active" : ""
                }`}
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        {currentUser && (
          <Link to="/profile" className="mobile-avatar">
            <img src={currentUser.avatar || "/noavatar.jpg"} alt="Profile" />
            {number > 0 && <div className="notification">{number}</div>}
          </Link>
        )}
        <div className="menuIcon">
          <img
            src={open ? "/close.png" : "/menu.png"}
            alt="Menu Icon"
            onClick={() => setOpen((prev) => !prev)}
          />
        </div>

        <div className={open ? "menu active" : "menu"}>
          <Link
            to="/"
            className={isActive("/") ? "active" : ""}
            onClick={() => setOpen(false)}
          >
            Home
          </Link>
          <Link
            to="/list"
            className={isActive("/list") ? "active" : ""}
            onClick={() => setOpen(false)}
          >
            Places
          </Link>
          <Link
            to="/about"
            className={isActive("/about") ? "active" : ""}
            onClick={() => setOpen(false)}
          >
            About Us
          </Link>
          <Link
            to="/plan"
            className={isActive("/plan") ? "active" : ""}
            onClick={() => setOpen(false)}
          >
            Plan
          </Link>
          <hr />
          {currentUser ? (
            <Link
              to="/profile"
              className={`profile-btn ${isActive("/profile") ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              {number > 0 && <div className="notification">{number}</div>}
              <span>Profile</span>
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className={isActive("/login") ? "active" : ""}
                onClick={() => setOpen(false)}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className={`signup-btn ${
                  isActive("/register") ? "active" : ""
                }`}
                onClick={() => setOpen(false)}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
