import { Routes, Route } from "react-router-dom";
import "./App.css";
import Navbar from "./components/Navbar";


import Home from "./pages/Home";
import Buy from "./pages/Buy";
import PropertyDetails from "./pages/PropertyDetails";
import Rent from "./pages/Rent";
import AddProperty, { EditProperty } from "./pages/AddProperty";
import Predict from "./pages/Predict";
import Auth from "./pages/Auth";
import Login from "./pages/Login";
import Signup from "./pages/Signup";


function App() {

  return (
    <>
      <Navbar />

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/buy" element={<Buy />} />

        <Route path="/rent" element={<Rent />} />

        <Route path="/add-property" element={<AddProperty />} />

        <Route path="/predict" element={<Predict />} />

        <Route path="/property/:id" element={<PropertyDetails />} />
        <Route path="/property/:id/edit" element={<EditProperty />} />

        <Route path="/login" element={<Login />} />

        <Route path="/signup" element={<Signup />} />

        <Route path="/auth" element={<Auth/>}/>


      </Routes>

    </>
  );
}


export default App;
