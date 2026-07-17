import { useEffect, useState } from "react";
import { getLocations } from "../services/api";
import { useNavigate } from "react-router-dom";

function SearchBar() {
  const [locations, setLocations] = useState([]);
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [budget, setBudget] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    getLocations()
      .then((response) => {
        setLocations(response.data.locations);
      })
      .catch((error) => {
        console.log(error);
      });
  }, []);

  const handleSearch = () => {
    navigate(
      `/buy?location=${location}&type=${type}&budget=${budget}`
    );
  };

  return (
    <section className="search-section">

      <h2>Find Your Perfect Property</h2>

      <div className="search-box">

        {/* Location */}
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          <option value="">Select Location</option>

          {locations.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>

        {/* Property Type */}
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">Property Type</option>
          <option value="Flat">Flat</option>
          <option value="Apartment">Apartment</option>
          <option value="Plot">Plot</option>
        </select>

        {/* Budget */}
        <select
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
        >
          <option value="">Budget</option>
          <option value="5000000">Below ₹50 Lakh</option>
          <option value="10000000">₹50L - ₹1Cr</option>
          <option value="10000001">Above ₹1Cr</option>
        </select>

        <button onClick={handleSearch}>
          Search
        </button>

      </div>

    </section>
  );
}

export default SearchBar;
