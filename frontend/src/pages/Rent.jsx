import { useEffect, useState } from "react";
import { getLocations, getProperties } from "../services/api";
import PropertyCard from "../components/PropertyCard";

function Rent() {
  const [locations, setLocations] = useState([]);
  const [properties, setProperties] = useState([]);

  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedType, setSelectedType] = useState("");
  

  useEffect(() => {
    getLocations()
      .then((response) => {
        setLocations(response.data.locations);
      })
      .catch((error) => console.log(error));

    getProperties()
      .then((response) => {
        const rentProperties = response.data;
        setProperties(rentProperties);
      })
      .catch((error) => console.log(error));
  }, []);

  const filteredProperties = properties.filter((property) => {

  const matchesLocation =
    selectedLocation === "" ||
    property.location === selectedLocation;

  const matchesType =
    selectedType === "" ||
    property.property_type === selectedType;

  const matchesListingType =
    property.listing_type === "Rent";

  return (
    matchesLocation &&
    matchesType &&
    matchesListingType
  );
});
  
  

  return (
    <div className="buy-page">

      <h1>Properties for Rent</h1>

      <div className="filters">

        <select
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
        >
          <option value="">All Locations</option>

          {locations.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
        >
          <option value="">All Types</option>
          <option value="Flat">Flat</option>
          <option value="Apartment">Apartment</option>
          <option value="Plot">Plot</option>
        </select>

      </div>

      <div className="property-grid">
        {filteredProperties.length > 0 ? (
          filteredProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
            />
          ))
        ) : (
          <p>No rental properties found.</p>
        )}
      </div>

    </div>
  );
}

export default Rent;