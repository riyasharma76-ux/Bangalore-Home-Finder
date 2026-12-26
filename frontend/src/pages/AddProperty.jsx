import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProperty, getLocations } from "../services/api";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function encodeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });
}

function AddProperty() {
  const navigate = useNavigate();
  const saving = useRef(false);
  const [locations, setLocations] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [propertyType, setPropertyType] = useState("Apartment");
  const [listingType, setListingType] = useState("Buy");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getLocations()
      .then(({ data }) => {
        if (active) setLocations(data.locations);
      })
      .catch(() => {
        if (active) setLocationError("Locations could not load. Refresh the page to try again.");
      });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving.current) return;
    setError("");

    const fields = new FormData(event.currentTarget);
    const image = fields.get("image");
    if (!IMAGE_TYPES.includes(image.type) || !image.size || image.size > MAX_IMAGE_BYTES) {
      setError("Choose a JPEG, PNG, or WebP image up to 2 MB.");
      return;
    }

    saving.current = true;
    setSubmitting(true);
    try {
      const { data } = await createProperty({
        listing_type: listingType,
        property_type: propertyType,
        location: fields.get("location"),
        total_sqft: Number(fields.get("total_sqft")),
        price: Number(fields.get("price")),
        ...(propertyType === "Plot"
          ? { road_width: Number(fields.get("road_width")), facing: fields.get("facing") }
          : { bhk: Number(fields.get("bhk")), bath: Number(fields.get("bath")), furnishing: fields.get("furnishing") }),
        image: await encodeImage(image),
      });
      navigate("/property/" + data.id);
    } catch (failure) {
      const detail = failure.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "The listing could not be saved. Check the fields and try again.");
    } finally {
      saving.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="add-property">
      <h1>Add New Property</h1>

      <form className="property-form" onSubmit={handleSubmit} aria-busy={submitting}>
        <label htmlFor="listing-type">Listing type</label>
        <select id="listing-type" value={listingType} onChange={(e) => setListingType(e.target.value)}>
          <option value="Buy">For sale</option>
          <option value="Rent">For rent</option>
        </select>

        <label htmlFor="property-type">Property type</label>
        <select id="property-type" value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
          <option>Apartment</option>
          <option>Flat</option>
          <option>Plot</option>
        </select>

        <label htmlFor="property-location">Location</label>
        <select id="property-location" name="location" required disabled={!locations?.length}>
          <option value="">{locations ? "Select Location" : "Loading locations…"}</option>
          {locations?.map((location) => <option key={location}>{location}</option>)}
        </select>

        <label htmlFor="property-area">Total area (sq. ft.)</label>
        <input id="property-area" name="total_sqft" type="number" min="0.01" max="1000000" step="any" required />

        {propertyType === "Plot" ? (
          <>
            <label htmlFor="property-road">Road width (ft)</label>
            <input id="property-road" name="road_width" type="number" min="0.01" max="1000" step="any" required />

            <label htmlFor="property-facing">Facing</label>
            <select id="property-facing" name="facing" required>
              <option>East</option><option>West</option><option>North</option><option>South</option>
            </select>
          </>
        ) : (
          <>
            <label htmlFor="property-bhk">BHK</label>
            <input id="property-bhk" name="bhk" type="number" min="1" max="30" required />

            <label htmlFor="property-bath">Bathrooms</label>
            <input id="property-bath" name="bath" type="number" min="1" max="30" required />

            <label htmlFor="property-furnishing">Furnishing</label>
            <select id="property-furnishing" name="furnishing" required>
              <option>Furnished</option><option>Unfurnished</option>
            </select>
          </>
        )}

        <label htmlFor="property-price">
          {listingType === "Rent" ? "Monthly rent (₹)" : "Sale price (₹ lakh)"}
        </label>
        <input id="property-price" name="price" type="number" min="0.01" max="100000000" step="any" required />

        <label htmlFor="property-image">Property image (up to 2 MB)</label>
        <input id="property-image" name="image" type="file" accept={IMAGE_TYPES.join(",")} required />

        {(locationError || error) && <p role="alert">{locationError || error}</p>}
        <button type="submit" disabled={submitting || !locations?.length}>
          {submitting ? "Saving…" : "Add Property"}
        </button>
      </form>
    </div>
  );
}

export default AddProperty;
