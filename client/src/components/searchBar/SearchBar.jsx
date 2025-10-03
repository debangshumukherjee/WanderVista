import { useState } from "react";
import "./searchBar.scss";
import { Link } from "react-router-dom";

function SearchBar() {
  const [query, setQuery] = useState({
    type: "any",
    location: "",
  });

  const handleChange = (e) => {
    setQuery((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="searchBar">
      <form>
        <input
          type="text"
          name="location"
          placeholder="Where do you want to go?"
          onChange={handleChange}
        />
        <select name="type" onChange={handleChange}>
          <option value="any">Select Type</option>
          <option value="beach">Beach Vacation</option>
          <option value="city">City Break</option>
          <option value="adventure">Adventure</option>
          <option value="cultural">Cultural</option>
        </select>
        <Link to={`/list?type=${query.type}&location=${query.location}`}>
          <button>
            <img src="/search.png" alt="Search" />
            <span>Search</span>
          </button>
        </Link>
      </form>
    </div>
  );
}

export default SearchBar;
