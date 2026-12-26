import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getProperties } from "../services/api";
import { savedKey } from "../services/listingKeys";
import "./PropertyDetails.css";

const numberFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const croreFormat = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function priceLabel(property) {
  if (property.listing_type === "Rent") {
    return `₹ ${numberFormat.format(property.price)}/month`;
  }
  return property.price >= 100
    ? `₹ ${croreFormat.format(property.price / 100)} Cr`
    : `₹ ${numberFormat.format(property.price)} Lakhs`;
}

function PropertyDetails() {
  const { id } = useParams();
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    getProperties()
      .then(({ data }) => {
        if (active) setResult({ id, property: data.find((item) => String(item.id) === id) });
      })
      .catch(() => {
        if (active) setResult({ id, error: true });
      });
    return () => { active = false; };
  }, [id]);

  if (result?.id !== id) {
    return <main className="listing-detail-status"><p role="status">Loading property details…</p></main>;
  }

  if (!result.property) {
    return (
      <main className="listing-detail-status">
        <h1>{result.error ? "Could not load this property" : "Property not found"}</h1>
        <Link to="/buy">Browse properties</Link>
      </main>
    );
  }

  const { property } = result;
  const isRent = property.listing_type === "Rent";
  const isPlot = property.property_type === "Plot";
  const location = property.location.replace(/(^|[\s-])[a-z]/g, (letter) => letter.toUpperCase());
  const title = isPlot ? "Residential Plot" : [property.size, property.property_type].filter(Boolean).join(" ");

  return (
    <main className="listing-detail">
      <Link className="listing-detail-back" to={isRent ? "/rent" : "/buy"}>
        ← Back to {isRent ? "rentals" : "sale listings"}
      </Link>
      <article className="listing-detail-card">
        <div className="listing-detail-photo">
          <img src={property.image} alt={`${title} in ${location}`} />
        </div>
        <div className="listing-detail-content">
          <p className="listing-detail-price">{priceLabel(property)}</p>
          <h1>{title}</h1>
          <p className="listing-detail-location">📍 {location}, Bangalore</p>
          <dl className="listing-detail-features">
            <div>
              <dt>Total area</dt>
              <dd>{property.total_sqft} sq. ft.</dd>
            </div>
            {isPlot ? (
              <>
                {property.facing && <div><dt>Facing</dt><dd>{property.facing}</dd></div>}
                {property.road_width && <div><dt>Road width</dt><dd>{property.road_width} ft</dd></div>}
              </>
            ) : (
              <>
                {property.bath !== "" && property.bath != null && <div><dt>Bathrooms</dt><dd>{property.bath}</dd></div>}
                {property.furnishing && <div><dt>Furnishing</dt><dd>{property.furnishing}</dd></div>}
              </>
            )}
          </dl>
          {property.manageable && <Link to={`/property/${id}/edit`}>{savedKey(id) ? "Edit or delete this listing" : "Manage with a private key"}</Link>}
        </div>
      </article>
    </main>
  );
}

export default PropertyDetails;

