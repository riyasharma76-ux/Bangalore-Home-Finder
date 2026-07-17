import { useState } from "react";
import { loginUser } from "../services/api";
import { useNavigate } from "react-router-dom";

import "../App.css";
import { Link } from "react-router-dom";

function Login(){

const navigate = useNavigate();


const [formData,setFormData]=useState({
    email:"",
    password:""
});


const handleChange=(e)=>{

setFormData({
    ...formData,
    [e.target.name]:e.target.value
});

};



const handleLogin=async()=>{

try{

const response = await loginUser(formData);


if(response.data.message==="Login successful"){

localStorage.setItem(
"user",
JSON.stringify(response.data.user)
);


alert("Login Successful");

navigate("/");

}
else{

alert("Invalid Email or Password");

}


}
catch(error){

console.log(error);
alert("Login failed");

}

};



return (

<div className="auth-page">

  <div className="auth-card">

    <h1>Welcome Back</h1>

    <input
      type="email"
      name="email"
      placeholder="Enter Email"
      value={formData.email}
      onChange={handleChange}
    />

    <input
      type="password"
      name="password"
      placeholder="Enter Password"
      value={formData.password}
      onChange={handleChange}
    />

    <button onClick={handleLogin}>
      Login
    </button>


    <p className="auth-link">
      Don't have an account?
      <Link to="/signup"> Signup</Link>
    </p>


  </div>

</div>

);
}

export default Login;