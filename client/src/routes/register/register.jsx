import "./register.scss";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import apiRequest from "../../lib/apiRequest";

function Register() {
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    const formData = new FormData(e.target);

    const {
      firstname,
      middlename,
      lastname,
      username,
      email,
      password,
      confirmPassword,
    } = Object.fromEntries(formData);

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      setIsLoading(false);
      return;
    }

    try {
      // Step 1: Call the backend to send the OTP
      await apiRequest.post("/auth/register", {
        firstname,
        middlename: middlename || "",
        lastname,
        username,
        email,
        password,
      });

      // Step 2: On success, navigate to the verification page
      // Pass the email in the navigation state so the next page knows who is verifying
      navigate("/verify-email", { state: { email } });
    } catch (err) {
      setError(
        err.response?.data?.message || "An error occurred during registration."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="registerPage">
      <div className="content-wrapper">
        <div className="header">
          <h2>Join WanderVista</h2>
          <p>Create your account and start planning amazing adventures</p>
        </div>
        <div className="formContainer">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="input-group">
                <label htmlFor="firstname">First Name *</label>
                <input
                  id="firstname"
                  name="firstname"
                  type="text"
                  required
                  placeholder="Enter your first name"
                />
              </div>
              <div className="input-group">
                <label htmlFor="lastname">Last Name *</label>
                <input
                  id="lastname"
                  name="lastname"
                  type="text"
                  required
                  placeholder="Enter your last name"
                />
              </div>
            </div>
            <div className="input-group">
              <label htmlFor="middlename">Middle Name</label>
              <input
                id="middlename"
                name="middlename"
                type="text"
                placeholder="Optional"
              />
            </div>
            <div className="input-group">
              <label htmlFor="username">Username *</label>
              <input
                id="username"
                name="username"
                type="text"
                required
                minLength={3}
                maxLength={20}
                placeholder="Choose a username"
              />
            </div>
            <div className="input-group">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="Enter your email address"
              />
            </div>
            <div className="form-grid">
              <div className="input-group">
                <label htmlFor="password">Password *</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="Create a password"
                  minLength={6}
                />
              </div>
              <div className="input-group">
                <label htmlFor="confirmPassword">Confirm Password *</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  placeholder="Confirm your password"
                />
              </div>
            </div>
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Sending OTP..." : "Create Account & Verify"}
            </button>
            {error && <span className="error-message">{error}</span>}
          </form>
          <div className="login-link">
            <p>
              Already have an account? <Link to="/login">Sign in here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
