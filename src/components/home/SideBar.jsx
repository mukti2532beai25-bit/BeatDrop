import { Heart, Home, Search } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import "./SideBar.css";

export default function SideBar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <div className="logo-dot" />
        </div>
        <h2>BeatDrop</h2>
      </div>

      <NavLink to="/home" aria-label="Home" className={({ isActive }) => "nav-link " + (isActive ? "active" : "")}>
        <Home size={20} />
        <span>Home</span>
      </NavLink>

      <NavLink to="/search" aria-label="Search" className={({ isActive }) => "nav-link " + (isActive ? "active" : "")}>
        <Search size={20} />
        <span>Search</span>
      </NavLink>

      <NavLink to="/library" aria-label="Liked Songs" className={({ isActive }) => "nav-link " + (isActive ? "active" : "")}>
        <Heart size={20} />
        <span>Liked Songs</span>
      </NavLink>

      <div className="premium-card">
        <h4>Try BeatDrop Premium</h4>
        <p>Ad-free, offline, hi-fi audio — one month free.</p>
        <Link to="/premium" className="premium-btn">Get started</Link>
      </div>
    </aside>
  );
}
