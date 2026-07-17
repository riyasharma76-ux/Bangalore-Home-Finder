import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import PropertyCard from "../components/PropertyCard";
import SearchBar from "../components/SearchBar";
import { getProperties } from "../services/api";

function Home() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);

  useEffect(() => {
  getProperties()
    .then((response) => {

      console.log("All Properties:", response.data);

      const featuredProperties = response.data
        .filter((property) => property.listing_type === "Buy")
        .slice(0, 4);

      console.log("Featured Properties:", featuredProperties);

      setProperties(featuredProperties);
    })
    .catch((error) => {
      console.log(error);
    });
}, []);

  return (
    <div className="home">

      <section className="hero">

        <h1>Find Your Dream Home in Bangalore</h1>

        <p>
          Buy, Rent and Predict House Prices with AI
        </p>

        <div className="hero-buttons">

          <button onClick={() => navigate("/buy")}>
            Buy Property
          </button>

          <button onClick={() => navigate("/rent")}>
            Rent Property
          </button>

          <button onClick={() => navigate("/predict")}>
            Predict Price
          </button>

        </div>

      </section>

      <SearchBar />

      <section className="featured">

        <h2>Featured Properties</h2>

        <div className="property-grid">

          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
            />
          ))}

        </div>

      </section>

    </div>
  );
}

export default Home;