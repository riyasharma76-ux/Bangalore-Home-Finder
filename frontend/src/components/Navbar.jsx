import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">

      <div className="logo">
        🏠 Bangalore Homes
      </div>

      <ul className="nav-links">

        <li>
          <Link to="/">Home</Link>
        </li>

        <li>
          <Link to="/buy">Buy</Link>
        </li>

        <li>
          <Link to="/rent">Rent</Link>
        </li>

        <li>
          <Link to="/add-property">Add Property</Link>
        </li>

        <li>
          <Link to="/predict">Predict Price</Link>
        </li>
        
        <Link to="/auth" className="auth-btn">
          Login / Signup
        </Link>

      </ul>

    </nav>
  );
}

export default Navbar;