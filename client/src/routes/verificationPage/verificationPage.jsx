import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import apiRequest from "../../lib/apiRequest";
import "./verificationPage.scss";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

function VerificationPage() {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { updateUser } = useContext(AuthContext);

  // --- 1. Get email and the new isUpdate flag from navigation state ---
  const email = location.state?.email;
  const isUpdate = location.state?.isUpdate || false;

  // Redirect if email is missing
  if (!email) {
    navigate("/register");
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    if (otp.length !== 6) {
      setError("OTP must be 6 digits.");
      setIsLoading(false);
      return;
    }

    try {
      // --- 2. Determine which API endpoint to call ---
      const url = isUpdate ? "/users/verify-update" : "/auth/verify";
      const payload = isUpdate ? { otp } : { email, otp };

      const res = await apiRequest.post(url, payload);

      if (isUpdate) {
        // --- 3. If it was an update, update the user context ---
        updateUser(res.data);
        setSuccess("Profile updated successfully!");
        setTimeout(() => navigate("/profile"), 3000);
      } else {
        // --- 4. If it was a new registration, show success and redirect to login ---
        setSuccess(res.data.message);
        setTimeout(() => navigate("/login"), 3000);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Verification failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getPageTitle = () =>
    isUpdate ? "Confirm Email Change" : "Verify Your Email";
  const getPageDescription = () =>
    isUpdate
      ? `We've sent a 6-digit OTP to your new email address <strong>${email}</strong>. Please enter it below to confirm the change.`
      : `We've sent a 6-digit OTP to <strong>${email}</strong>. Please enter it below to complete your registration.`;

  return (
    <div className="verificationPage">
      <div className="content-wrapper">
        <div className="header">
          <h2>{getPageTitle()}</h2>
          <p dangerouslySetInnerHTML={{ __html: getPageDescription() }} />
        </div>
        <div className="formContainer">
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="otp">Enter OTP</label>
              <input
                id="otp"
                name="otp"
                type="text"
                maxLength="6"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                placeholder="_ _ _ _ _ _"
              />
            </div>
            <button type="submit" disabled={isLoading || success}>
              {isLoading ? "Verifying..." : "Verify"}
            </button>
            {error && <span className="error-message">{error}</span>}
            {success && <span className="success-message">{success}</span>}
          </form>
          {!isUpdate && (
            <div className="resend-link">
              <p>
                Didn't receive the code?{" "}
                <Link to="/register">Register again</Link> to resend.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VerificationPage;
