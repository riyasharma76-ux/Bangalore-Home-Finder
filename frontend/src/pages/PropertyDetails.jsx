import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getProperties } from "../services/api";


function PropertyDetails() {

  const { id } = useParams();

  const [property, setProperty] = useState(null);



  useEffect(() => {

    getProperties()
      .then((response)=>{

        const selectedProperty = response.data.find(
        function (item) {
          return item.id.toString() === id;
        }
        );

        setProperty(selectedProperty);

      })
      .catch((error)=>{
        console.log(error);
      });


  }, [id]);




  if(!property)
  {
    return <h2>Loading property details...</h2>;
  }



  return (

    <div className="details-page">


      <img
        src={property.image}
        alt="property"
      />


      <div className="details-content">


        <h1>
          {property.location}
        </h1>


        <h2>
          {property.listing_type === "Rent"
            ? `₹ ${Number(property.price).toLocaleString("en-IN")}/month`
            : `₹ ${property.price} Lakhs`}
        </h2>


        <p>🏠 {property.size || property.property_type}</p>


        <p>
          📐 {property.total_sqft} Sq.ft
        </p>


        {property.property_type === "Plot" ? (
        <>
        <p>🧭 Facing: {property.facing}</p>
        {property.road_width && <p>Road width: {property.road_width} ft</p>}
        </>
        ) : (
        <>
    <p>🚿 {property.bath} Bathrooms</p>
    <p>🛋️ Furnishing: {property.furnishing}</p>
  </>
)}
         
       

        <button>
          Contact Owner
        </button>


      </div>


    </div>

  );

}


export default PropertyDetails;
