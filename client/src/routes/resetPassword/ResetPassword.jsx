import { useState } from "react";
import "./resetPassword.scss";
import { Link, useNavigate, useParams } from "react-router-dom";
import apiRequest from "../../lib/apiRequest";

function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { token } = useParams();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      setIsLoading(false);
      return;
    }

    try {
      const res = await apiRequest.post(`/auth/reset-password/${token}`, {
        password,
      });
      setSuccess(res.data.message);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="resetPasswordPage">
      <div className="content-wrapper">
        <div className="header">
          <h2>Set a New Password</h2>
          <p>Create a new, strong password for your WanderVista account.</p>
        </div>

        <div className="formContainer">
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="password">New Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={6}
                placeholder="Enter your new password"
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                placeholder="Confirm your new password"
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button type="submit" disabled={isLoading || success}>
              {isLoading ? "Resetting..." : "Reset Password"}
            </button>
            {error && <span className="error-message">{error}</span>}
            {success && <span className="success-message">{success}</span>}
          </form>

          {success && (
            <div className="back-link">
              <p>
                You can now <Link to="/login">Sign In</Link> with your new
                password.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
