import { useEffect, useState } from "react";
import { getLocations, getProperties } from "../services/api";
import PropertyCard from "../components/PropertyCard";

function Buy() {

  const [locations, setLocations] = useState([]);
  const [properties, setProperties] = useState([]);

  const [selectedLocation, setSelectedLocation] = useState("");
  const [search, setSearch] = useState("");
  
  const [selectedPropertyType, setSelectedPropertyType] = useState("");

  const [selectedBHK, setSelectedBHK] = useState("");
  const [selectedBudget, setSelectedBudget] = useState("");

  const [selectedFurnishing, setSelectedFurnishing] = useState("");

  useEffect(() => {

    // Load locations
    getLocations()
      .then((response) => {
        setLocations(response.data.locations);
      })
      .catch((error) => {
        console.log(error);
      });


    // Load properties
    getProperties()
      .then((response) => {
        setProperties(response.data);
      })
      .catch((error) => {
        console.log(error);
      });


  }, []);


  const filteredProperties = properties.filter((property) => {

  // Show only Buy properties
  const isBuyProperty =
    property.listingType === "Buy" ||
    property.purpose === "Buy" ||
    property.status === "Sale";

  // Location dropdown filter
  const matchesLocation =
    selectedLocation === "" ||
    property.location?.toLowerCase() === selectedLocation.toLowerCase();

  // Search box filter
  const matchesSearch =
    search === "" ||
    property.location?.toLowerCase().includes(search.toLowerCase());

  // BHK filter
  const matchesBHK =
    selectedBHK === "" ||
    property.size === selectedBHK;

  // Furnishing filter
  const matchesFurnishing =
    selectedFurnishing === "" ||
    property.furnishing === selectedFurnishing;

  // Property Type filter
  const matchesPropertyType =
    selectedPropertyType === "" ||
    property.property_type === selectedPropertyType;

  const matchesListingType =
  property.listing_type === "Buy";

  // Budget filter
  let matchesBudget = true;

  if (selectedBudget === "below50") {
    matchesBudget = property.price < 50;
  } else if (selectedBudget === "50to100") {
    matchesBudget = property.price >= 50 && property.price <= 100;
  } else if (selectedBudget === "above100") {
    matchesBudget = property.price > 100;
  }

  return (
  matchesListingType &&
  matchesLocation &&
  matchesSearch &&
  matchesPropertyType &&
  matchesBHK &&
  matchesBudget &&
  matchesFurnishing
);
});



  return (

    <div className="buy-page">


      <h1>🏠 Buy Properties</h1>

      <p>
        Explore the best properties available in Bangalore.
      </p>



      <div className="filters">


        {/* Search */}
        <input
          type="text"
          placeholder="Search location..."
          value={search}
          onChange={(e)=>setSearch(e.target.value)}
        />



        {/* Location */}

        <select
          value={selectedLocation}
          onChange={(e)=>
            setSelectedLocation(e.target.value)
          }
        >

          <option value="">
            All Locations
          </option>


          {
            locations.map((location)=>(
              <option
                key={location}
                value={location}
              >
                {location}
              </option>
            ))
          }


        </select>

        {/* Property Type */}

        <select
          value={selectedPropertyType}
          onChange={(e) => setSelectedPropertyType(e.target.value)}
>
           <option value="">
             Property Type
           </option>

            <option value="Apartment">
              Apartment
            </option>

            <option value="Flat">
              Flat
            </option>

            <option value="Plot">
              Plot
            </option>
          </select>


      





        {/* BHK */}

        <select
          value={selectedBHK}
          onChange={(e)=>
            setSelectedBHK(e.target.value)
          }
        >

          <option value="">
            All BHK
          </option>

          <option value="1 BHK">
            1 BHK
          </option>

          <option value="2 BHK">
            2 BHK
          </option>

          <option value="3 BHK">
            3 BHK
          </option>

          <option value="4 BHK">
            4 BHK
          </option>


        </select>

        {/* Furnishing */}

<select
  value={selectedFurnishing}
  onChange={(e) => setSelectedFurnishing(e.target.value)}
>
  <option value="">Furnishing</option>

  <option value="Furnished">
    Furnished
  </option>

  <option value="Unfurnished">
    Unfurnished
  </option>
</select>


   
        {/* Budget */}

        <select
          value={selectedBudget}
          onChange={(e)=>
            setSelectedBudget(e.target.value)
          }
        >

          <option value="">
            All Budget
          </option>


          <option value="below50">
            Below ₹50 Lakh
          </option>


          <option value="50to100">
            ₹50L - ₹1Cr
          </option>


          <option value="above100">
            Above ₹1Cr
          </option>


        </select>



      </div>





      <div className="property-grid">


        {
          filteredProperties.length > 0 ?

          filteredProperties.map((property)=>(

        <PropertyCard
          key={property.id}
          property={property}
        />

  ))

          

          :

          <h2>
            No properties found 😔
          </h2>
        }


      </div>



    </div>

  );

}


export default Buy;