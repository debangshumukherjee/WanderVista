import { useState } from "react";
import "./filter.scss";
import { useSearchParams } from "react-router-dom";

function Filter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState({
    location: searchParams.get("location") || "",
    category: searchParams.get("category") || "any",
  });

  const handleChange = (e) => {
    setQuery({
      ...query,
      [e.target.name]: e.target.value,
    });
  };

  const handleFilter = () => {
    const newParams = {};
    if (query.location) {
      newParams.location = query.location;
    }
    if (query.category && query.category !== "any") {
      newParams.category = query.category;
    }
    setSearchParams(newParams);
  };

  return (
    <div className="filter">
      <h1>
        Search results for{" "}
        <b>{searchParams.get("location") || "All Locations"}</b>
      </h1>
      <div className="form">
        <div className="item">
          <label htmlFor="location">Location</label>
          <input
            type="text"
            id="location"
            name="location"
            placeholder="Where do you want to go?"
            onChange={handleChange}
            defaultValue={query.location}
          />
        </div>
        <div className="item">
          <label htmlFor="category">Category</label>
          <select
            name="category"
            id="category"
            onChange={handleChange}
            defaultValue={query.category}
          >
            <option value="any">Any</option>
            <option value="sea">Sea</option>
            <option value="mountain">Mountain</option>
            <option value="desert">Desert</option>
            <option value="forest">Forest</option>
            <option value="city">City</option>
            <option value="village">Village</option>
          </select>
        </div>
        <button onClick={handleFilter}>
          <img src="/search.png" alt="Search" />
        </button>
      </div>
    </div>
  );
}

export default Filter;
