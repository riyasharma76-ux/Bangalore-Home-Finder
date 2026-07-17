import { useEffect, useState } from "react";
import { getLocations, predictPrice } from "../services/api";

function Predict() {
  const [locations, setLocations] = useState([]);
  const [formData, setFormData] = useState({
    location: "",
    total_sqft: "",
    bhk: "",
    bath: ""
  });

  const [price, setPrice] = useState("");

  useEffect(() => {
    getLocations().then((response) => {
      setLocations(response.data.locations);
    });
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePredict = async () => {
    try {
      const response = await predictPrice({
        location: formData.location,
        total_sqft: Number(formData.total_sqft),
        bhk: Number(formData.bhk),
        bath: Number(formData.bath)
      });

      setPrice(response.data.estimated_price);
    } catch (error) {
      console.error(error);
      alert("Prediction failed!");
    }
  };

  return (
    <div className="predict-page">
      <h1>House Price Prediction</h1>

      <select
        name="location"
        value={formData.location}
        onChange={handleChange}
      >
        <option value="">Select Location</option>

        {locations.map((location) => (
          <option key={location} value={location}>
            {location}
          </option>
        ))}
      </select>

      <input
  type="number"
  name="total_sqft"
  placeholder="Total Square Feet"
  value={formData.total_sqft}
  onChange={handleChange}
  list="sqftOptions"
/>



      <input
        type="number"
        name="bhk"
        placeholder="BHK"
        value={formData.bhk}
        onChange={handleChange}
      />

      <input
        type="number"
        name="bath"
        placeholder="Bathrooms"
        value={formData.bath}
        onChange={handleChange}
      />

      <button onClick={handlePredict}>
        Predict Price
      </button>

      {price && (
  <div className="result-card">

    <h2>🏡 Estimated House Price</h2>

    <h1>₹ {price} Lakhs</h1>

    <p>
      <strong>Location:</strong> {formData.location}
    </p>

    <p>
      <strong>Area:</strong> {formData.total_sqft} Sq.ft
    </p>

    <p>
      <strong>BHK:</strong> {formData.bhk}
    </p>

    <p>
      <strong>Bathrooms:</strong> {formData.bath}
    </p>

  </div>
)}
    </div>
  );
}

export default Predict;