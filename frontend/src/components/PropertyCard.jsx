import { useNavigate } from "react-router-dom";

function PropertyCard({ property }) {
  const navigate = useNavigate();

  return (
    <div className="property-card">

      <img
        src={property.image}
        alt={property.location}
      />

      <div className="property-content">

        <h2>
  {property.listing_type === "Buy"
    ? property.price >= 100
      ? `₹ ${(property.price / 100).toFixed(2)} Cr`
      : `₹ ${property.price} Lakhs`
    : `₹ ${property.price.toLocaleString()}/month`}
</h2>

        <h3>
          {property.property_type === "Flat" && `🏠 ${property.size} Flat`}

          {property.property_type === "Apartment" &&
            `🏢 ${property.size} Apartment`}

          {property.property_type === "Plot" &&
            "🌳 Residential Plot"}
        </h3>

        <p>📍 {property.location}, Bangalore</p>

        <p>📐 {property.total_sqft} Sq.ft</p>

        <div className="card-buttons">
          <button
            onClick={() => navigate(`/property/${property.id}`)}
          >
            View Details
          </button>
        </div>

      </div>

    </div>
  );
}

export default PropertyCard;