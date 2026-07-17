import { Link } from "react-router-dom";

function Auth(){

return(

<div className="auth-page">

<div className="auth-card">

<h1>Welcome</h1>

<p>Login or create a new account</p>


<div className="auth-buttons">


<Link to="/login">
<button>
Login
</button>
</Link>


<Link to="/signup">
<button>
Signup
</button>
</Link>


</div>


</div>

</div>

)

}

export default Auth;