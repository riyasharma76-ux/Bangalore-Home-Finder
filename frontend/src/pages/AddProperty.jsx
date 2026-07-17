import { useState, useEffect } from "react";
import { getLocations } from "../services/api";

function AddProperty() {
  const [propertyType, setPropertyType] = useState("Apartment");
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("");

  // Fetch locations from API
  useEffect(() => {
    getLocations()
      .then((response) => {
        setLocations(response.data.locations);
      })
      .catch((error) => {
        console.log(error);
      });
  }, []);

  return (
    <div className="add-property">
      <h1>➕ Add New Property</h1>

      <div className="property-form">
        {/* Property Type */}
        <label>Property Type</label>

        <select
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
        >
          <option value="Apartment">Apartment</option>
          <option value="Flat">Flat</option>
          <option value="Plot">Plot</option>
        </select>

        {/* Location */}
        <label>Location</label>

        <select
          value={selectedLocation}
          onChange={(e) => setSelectedLocation(e.target.value)}
        >
          <option value="">Select Location</option>

          {locations.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>

        {/* Area */}
        <label>Total Area (Sq.ft)</label>

        <input
          type="number"
          placeholder="Enter Area"
        />

        {/* Apartment / Flat */}
        {propertyType !== "Plot" && (
          <>
            <label>BHK</label>

            <input
              type="number"
              placeholder="Enter BHK"
            />

            <label>Bathrooms</label>

            <input
              type="number"
              placeholder="Enter Bathrooms"
            />

            <label>Furnishing</label>

            <select>
              <option>Furnished</option>
              <option>Unfurnished</option>
            </select>
          </>
        )}

        {/* Plot */}
        {propertyType === "Plot" && (
          <>
            <label>Road Width (ft)</label>

            <input
              type="number"
              placeholder="Enter Road Width"
            />

            <label>Facing</label>

            <select>
              <option>East</option>
              <option>West</option>
              <option>North</option>
              <option>South</option>
            </select>
          </>
        )}

        {/* Price */}
        <label>Price (Lakhs)</label>

        <input
          type="number"
          placeholder="Enter Price"
        />

        
      


        {/* Image */}
        <label>Upload Image</label>

        <input type="file" />

        <button>Add Property</button>
      </div>
    </div>
  );
}

export default AddProperty;