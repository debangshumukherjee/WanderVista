import React, { useContext } from "react"; // Import useContext
import { Link } from "react-router-dom";
import SearchBar from "../../components/searchBar/SearchBar";
import "./homePage.scss";
import { AuthContext } from "../../context/AuthContext"; // Import AuthContext

function HomePage() {
  const { currentUser } = useContext(AuthContext); // Get the current user from context

  const popularDestinations = [
    {
      name: "Paris, France",
      image:
        "https://images.unsplash.com/photo-1522093007474-d86e9bf7ba6f?w=500&auto=format&fit=crop&q=60",
      price: "₹98,000",
    },
    {
      name: "Tokyo, Japan",
      image:
        "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=500&auto=format&fit=crop&q=60",
      price: "₹1,25,000",
    },
    {
      name: "New York, USA",
      image:
        "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=500&auto=format&fit=crop&q=60",
      price: "₹85,000",
    },
    {
      name: "Bali, Indonesia",
      image:
        "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=500&auto=format&fit=crop&q=60",
      price: "₹45,000",
    },
    {
      name: "Santorini, Greece",
      image:
        "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=500&auto=format&fit=crop&q=60",
      price: "₹75,000",
    },
    {
      name: "Machu Picchu, Peru",
      image:
        "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=500&auto=format&fit=crop&q=60",
      price: "₹1,10,000",
    },
  ];

  const features = [
    {
      icon: "✈️",
      title: "Flight Booking",
      description: "Find the best deals on flights worldwide",
    },
    {
      icon: "🏨",
      title: "Hotel Reservations",
      description: "Book comfortable accommodations anywhere",
    },
    {
      icon: "🗺️",
      title: "Itinerary Planning",
      description: "Custom travel plans tailored to you",
    },
    {
      icon: "🚗",
      title: "Car Rentals",
      description: "Explore destinations at your own pace",
    },
    {
      icon: "🎫",
      title: "Activity Tickets",
      description: "Skip the lines with advance booking",
    },
    {
      icon: "📱",
      title: "Mobile App",
      description: "Access your plans on the go",
    },
  ];

  return (
    <div className="homePage">
      <div className="nav"></div>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero__background">
          <img src="/bg_homepage.jpg" alt="Beautiful travel landscape" />
          <div className="hero__overlay"></div>
        </div>
        <div className="hero__content">
          <h1>Plan Your Dream Vacation</h1>
          <p>
            Discover amazing destinations and create unforgettable memories with
            WanderVista
          </p>
          <SearchBar />
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="features__container">
          <h2>Why Choose WanderVista?</h2>
          <div className="features__grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations Section */}
      <section className="destinations">
        <div className="destinations__container">
          <h2>Popular Destinations</h2>
          <div className="destinations__grid">
            {popularDestinations.map((destination, index) => (
              <div key={index} className="destination-card">
                <div className="card__image-container">
                  <img src={destination.image} alt={destination.name} />
                  <div className="price-tag">{destination.price}</div>
                </div>
                <div className="card__content">
                  <h3>{destination.name}</h3>
                  <p>Experience the magic of this amazing destination.</p>
                  <button>Learn More</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="cta__container">
          <h2>Ready to Start Your Adventure?</h2>
          <p>
            Join thousands of travelers who trust WanderVista for their dream
            vacations.
          </p>
          <div className="cta__buttons">
            {/* Conditionally change the link based on login status */}
            <Link
              to={currentUser ? "/profile" : "/register"}
              className="cta-btn primary"
            >
              Get Started
            </Link>
            <Link to="/about" className="cta-btn secondary">
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
