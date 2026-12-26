import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createProperty, deleteProperty, getLocations, getManagedProperty, updateProperty } from "../services/api";

import { forgetKey, rememberKey, savedKey } from "../services/listingKeys";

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

function PropertyForm({ property, managementKey }) {
  const navigate = useNavigate();
  const saving = useRef(false);
  const [locations, setLocations] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [location, setLocation] = useState(property?.location ?? "");
  const [propertyType, setPropertyType] = useState(property?.property_type ?? "Apartment");
  const [listingType, setListingType] = useState(property?.listing_type ?? "Buy");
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
    if ((!property && !image.size) || (image.size && (!IMAGE_TYPES.includes(image.type) || image.size > MAX_IMAGE_BYTES))) {
      setError("Choose a JPEG, PNG, or WebP image up to 2 MB.");
      return;
    }

    saving.current = true;
    setSubmitting(true);
    try {
      const payload = {
        listing_type: listingType,
        property_type: propertyType,
        location: fields.get("location"),
        total_sqft: Number(fields.get("total_sqft")),
        price: Number(fields.get("price")),
        ...(propertyType === "Plot"
          ? { road_width: Number(fields.get("road_width")), facing: fields.get("facing") }
          : { bhk: Number(fields.get("bhk")), bath: Number(fields.get("bath")), furnishing: fields.get("furnishing") }),
        ...(image.size ? { image: await encodeImage(image) } : {}),
      };
      const { data } = property
        ? await updateProperty(property.id, managementKey, payload)
        : await createProperty(payload);
      if (data.management_key) rememberKey(data.id, data.management_key);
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
      <h1>{property ? "Edit Property" : "Add New Property"}</h1>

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
        <select id="property-location" name="location" value={location} onChange={(event) => setLocation(event.target.value)} required disabled={!locations?.length}>
          <option value="">{locations ? "Select Location" : "Loading locations…"}</option>
          {locations?.map((name) => <option key={name}>{name}</option>)}
        </select>

        <label htmlFor="property-area">Total area (sq. ft.)</label>
        <input id="property-area" name="total_sqft" defaultValue={property?.total_sqft} type="number" min="0.01" max="1000000" step="any" required />

        {propertyType === "Plot" ? (
          <>
            <label htmlFor="property-road">Road width (ft)</label>
            <input id="property-road" name="road_width" defaultValue={property?.road_width} type="number" min="0.01" max="1000" step="any" required />

            <label htmlFor="property-facing">Facing</label>
            <select id="property-facing" name="facing" defaultValue={property?.facing} required>
              <option>East</option><option>West</option><option>North</option><option>South</option>
            </select>
          </>
        ) : (
          <>
            <label htmlFor="property-bhk">BHK</label>
            <input id="property-bhk" name="bhk" defaultValue={property?.size?.split(" ")[0]} type="number" min="1" max="30" required />

            <label htmlFor="property-bath">Bathrooms</label>
            <input id="property-bath" name="bath" defaultValue={property?.bath} type="number" min="1" max="30" required />

            <label htmlFor="property-furnishing">Furnishing</label>
            <select id="property-furnishing" name="furnishing" defaultValue={property?.furnishing} required>
              <option>Furnished</option><option>Unfurnished</option>
            </select>
          </>
        )}

        <label htmlFor="property-price">
          {listingType === "Rent" ? "Monthly rent (₹)" : "Sale price (₹ lakh)"}
        </label>
        <input id="property-price" name="price" defaultValue={property?.price} type="number" min="0.01" max="100000000" step="any" required />

        <label htmlFor="property-image">{property ? "Replace image (optional, up to 2 MB)" : "Property image (up to 2 MB)"}</label>
        <input id="property-image" name="image" type="file" accept={IMAGE_TYPES.join(",")} required={!property} />

        {(locationError || error) && <p role="alert">{locationError || error}</p>}
        <button type="submit" disabled={submitting || !locations?.length}>
          {submitting ? "Saving…" : property ? "Save changes" : "Add Property"}
        </button>
      </form>
    </div>
  );
}

function ManageProperty({ id }) {
  const navigate = useNavigate();
  const [key, setKey] = useState(() => savedKey(id));
  const [keyInput, setKeyInput] = useState("");
  const [result, setResult] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!key) return;
    let active = true;
    getManagedProperty(id, key)
      .then(({ data }) => {
        if (!active) return;
        rememberKey(id, key);
        setResult({ key, property: data });
      })
      .catch((failure) => {
        if (active) setResult({
          key,
          error: failure.response?.data?.detail ?? "Could not load listing management.",
        });
      });
    return () => { active = false; };
  }, [id, key]);

  async function removeProperty() {
    if (!window.confirm("Permanently delete this listing?")) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteProperty(id, key);
      forgetKey(id);
      navigate(result.property.listing_type === "Rent" ? "/rent" : "/buy", { replace: true });
    } catch (failure) {
      setDeleteError(failure.response?.data?.detail ?? "The listing could not be deleted. Try again.");
      setDeleting(false);
    }
  }

  if (key && result?.key !== key) return <p role="status">Opening your listing…</p>;

  if (!result?.property) {
    return (
      <main className="add-property">
        <h1>Manage Property</h1>
        <p>Enter the private management key for this listing.</p>
        {result?.error && <p role="alert">{result.error}</p>}
        <form className="property-form" onSubmit={(event) => {
          event.preventDefault();
          const entered = keyInput.trim();
          if (entered && entered !== key) setKey(entered);
        }}>
          <label htmlFor="management-key">Management key</label>
          <input id="management-key" type="password" autoComplete="off" required value={keyInput}
            onChange={(event) => setKeyInput(event.target.value)} />
          <button type="submit">Open listing</button>
        </form>
        <Link to={`/property/${id}`}>Back to listing</Link>
      </main>
    );
  }

  return (
    <>
      <PropertyForm property={result.property} managementKey={key} />
      <section className="add-property" aria-label="Manage listing">
        <details>
          <summary>Show management key</summary>
          <p>Keep this key private. You can use it to manage this listing from another browser.</p>
          <input aria-label="Private management key" readOnly value={key} onFocus={(event) => event.target.select()} />
        </details>
        <p><Link to={`/property/${id}`}>Cancel and view listing</Link></p>
        {deleteError && <p role="alert">{deleteError}</p>}
        <button type="button" onClick={removeProperty} disabled={deleting}>
          {deleting ? "Deleting…" : "Delete property"}
        </button>
      </section>
    </>
  );
}

export function EditProperty() {
  const { id } = useParams();
  return <ManageProperty key={id} id={id} />;
}

export default PropertyForm;
