import { useState } from "react";
import "./forgotPassword.scss";
import { Link } from "react-router-dom";
import apiRequest from "../../lib/apiRequest";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await apiRequest.post("/auth/forgot-password", { email });
      setSuccess(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="forgotPasswordPage">
      <div className="content-wrapper">
        <div className="header">
          <h2>Forgot Your Password?</h2>
          <p>
            No problem. Enter the email address associated with your account,
            and we'll send you a link to reset your password.
          </p>
        </div>

        <div className="formContainer">
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="Enter your email address"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button type="submit" disabled={isLoading || success}>
              {isLoading ? "Sending Link..." : "Send Reset Link"}
            </button>
            {error && <span className="error-message">{error}</span>}
            {success && <span className="success-message">{success}</span>}
          </form>

          <div className="back-link">
            <p>
              Remember your password? <Link to="/login">Back to Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
