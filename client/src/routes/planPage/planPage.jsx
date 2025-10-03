import React, { useState, useContext } from "react";
import { Link } from "react-router-dom";
import "./planPage.scss";
import apiRequest from "../../lib/apiRequest";
import { AuthContext } from "../../context/AuthContext";

const PlanPage = () => {
  const { currentUser } = useContext(AuthContext);
  const [tripData, setTripData] = useState({
    destination: "",
    departure: "",
    duration: "7",
    travelers: 1,
    budget: "mid",
    accommodation: "hotel",
    transport: "flight",
    activities: [],
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [estimatedCost, setEstimatedCost] = useState(null);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setTripData((prev) => ({
        ...prev,
        activities: checked
          ? [...prev.activities, value]
          : prev.activities.filter((activity) => activity !== value),
      }));
    } else {
      setTripData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleCalculateCost = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setEstimatedCost(null);
    setError(null);
    try {
      const res = await apiRequest.post("/plan/calculate", tripData);
      setEstimatedCost(res.data);
    } catch (err) {
      setError("Could not calculate cost. Please try again.");
      console.log(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setEstimatedCost(null);
    setError(null);
  };

  return (
    <div className="planPage">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Plan Your Perfect Trip</h1>
          <p>
            Get personalized recommendations and cost estimates with our
            AI-powered trip planner.
          </p>
        </div>
      </section>

      {/* Trip Planning Form */}
      <section className="form-section">
        <div className="form-wrapper">
          <h2>Tell Us About Your Dream Trip</h2>
          <form onSubmit={handleCalculateCost}>
            <div className="input-group">
              <label>Destination *</label>
              <input
                type="text"
                name="destination"
                value={tripData.destination}
                onChange={handleInputChange}
                placeholder="e.g., Goa, India or Paris, Europe"
                required
              />
            </div>

            <div className="input-group">
              <label>Departure Point *</label>
              <input
                type="text"
                name="departure"
                value={tripData.departure}
                onChange={handleInputChange}
                placeholder="City you will depart from"
                required
              />
            </div>

            <div className="grid-2-col">
              <div className="input-group">
                <label>Duration (days) *</label>
                <select
                  name="duration"
                  value={tripData.duration}
                  onChange={handleInputChange}
                  required
                >
                  <option value="3">3 days</option>
                  <option value="5">5 days</option>
                  <option value="7">7 days</option>
                  <option value="10">10 days</option>
                  <option value="14">14 days</option>
                  <option value="21">21+ days</option>
                </select>
              </div>
              <div className="input-group">
                <label>Number of Travelers *</label>
                <input
                  type="number"
                  name="travelers"
                  value={tripData.travelers}
                  onChange={handleInputChange}
                  min="1"
                  max="20"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Budget Range (per person)</label>
              <select
                name="budget"
                value={tripData.budget}
                onChange={handleInputChange}
              >
                <option value="budget">Budget (₹40,000-₹80,000)</option>
                <option value="mid">Mid-range (₹80,000-₹2,00,000)</option>
                <option value="luxury">Luxury (₹2,00,000+)</option>
              </select>
            </div>

            <div className="radio-group">
              <label>Preferred Accommodation</label>
              <div className="options">
                {["hotel", "hostel", "airbnb", "resort"].map((type) => (
                  <label key={type}>
                    <input
                      type="radio"
                      name="accommodation"
                      value={type}
                      checked={tripData.accommodation === type}
                      onChange={handleInputChange}
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="radio-group">
              <label>Transportation</label>
              <div className="options">
                {["flight", "train", "bus", "car"].map((type) => (
                  <label key={type}>
                    <input
                      type="radio"
                      name="transport"
                      value={type}
                      checked={tripData.transport === type}
                      onChange={handleInputChange}
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="checkbox-group">
              <label>Interests & Activities</label>
              <div className="options">
                {[
                  "sightseeing",
                  "adventure",
                  "beach",
                  "culture",
                  "food",
                  "nightlife",
                  "shopping",
                  "nature",
                  "history",
                ].map((activity) => (
                  <label key={activity}>
                    <input
                      type="checkbox"
                      name="activities"
                      value={activity}
                      checked={tripData.activities.includes(activity)}
                      onChange={handleInputChange}
                    />
                    <span>{activity}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="submit-button-wrapper">
              <button type="submit" disabled={isLoading}>
                {isLoading ? "Calculating..." : "Calculate Trip Cost"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* AI Loader */}
      {isLoading && (
        <section className="ai-calc-section">
          <div className="ai-calculator-loader">
            <h3>Calculating Your Trip Cost...</h3>
            <p>
              Our AI is analyzing the best deals for {tripData.destination}.
            </p>
            <div className="spinner"></div>
          </div>
        </section>
      )}

      {/* Error Message */}
      {error && (
        <section className="error-section">
          <p>{error}</p>
        </section>
      )}

      {/* Results Section */}
      {estimatedCost && (
        <section className="results-section">
          <div className="container">
            <h3>Your Trip Cost Estimate</h3>
            <div className="total-cost">
              <div className="amount">
                ₹{estimatedCost.total.toLocaleString("en-IN")}
              </div>
              <p>
                Total estimated cost for {tripData.travelers} traveler
                {tripData.travelers > 1 ? "s" : ""}
              </p>
            </div>
            <div className="cost-breakdown">
              <div className="breakdown-item">
                <h4>Accommodation</h4>
                <p>₹{estimatedCost.accommodation.toLocaleString("en-IN")}</p>
              </div>
              <div className="breakdown-item">
                <h4>Transportation</h4>
                <p>₹{estimatedCost.transportation.toLocaleString("en-IN")}</p>
              </div>
              <div className="breakdown-item">
                <h4>Activities & Food</h4>
                <p>₹{estimatedCost.activities.toLocaleString("en-IN")}</p>
              </div>
            </div>
            <div className="actions">
              {currentUser ? (
                <Link to="/profile" className="btn-primary">
                  View My Saved Plans
                </Link>
              ) : (
                <Link to="/register" className="btn-primary">
                  Sign Up to Save & Book
                </Link>
              )}
              <button onClick={handleReset} className="btn-secondary">
                Plan Another Trip
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default PlanPage;
