import { useState } from "react";
import { signupUser } from "../services/api";
import { useNavigate } from "react-router-dom";

import "../App.css";
import { Link } from "react-router-dom";

function Signup() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name:"",
    email:"",
    phone:"",
    password:"",
    role:"Buyer"
  });


  const handleChange = (e)=>{
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };


  const handleSignup = async()=>{

    try{

      const response = await signupUser(formData);

      alert(response.data.message);

      navigate("/login");

    }
    catch(error){

      console.log(error);
      alert("Signup failed");

    }

  };


return (
  <div className="auth-page">

    <div className="auth-card">

      <h1>Create Account</h1>

      <input
        name="name"
        placeholder="Name"
        onChange={handleChange}
      />

      <input
        name="email"
        placeholder="Email"
        onChange={handleChange}
      />

      <input
        name="phone"
        placeholder="Phone"
        onChange={handleChange}
      />

      <input
        name="password"
        type="password"
        placeholder="Password"
        onChange={handleChange}
      />


      <select
        name="role"
        onChange={handleChange}
      >
        <option value="Buyer">
          Buyer
        </option>

        <option value="Seller">
          Seller
        </option>

        <option value="Agent">
          Agent
        </option>

      </select>


      <button onClick={handleSignup}>
        Signup
      </button>


      <p className="auth-link">
        Already have account?
        <Link to="/login">
          Login
        </Link>
      </p>


    </div>

  </div>
);
}


export default Signup;