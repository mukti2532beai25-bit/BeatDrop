import React from "react";
import { Bell, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

function LibraryHeader() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="lb-header-container">
      <header className="lb-top-nav">
        <div className="lb-nav-arrows">
          <button className="lb-arrow-btn" type="button" onClick={() => navigate(-1)} title="Go back">
            <ChevronLeft size={20} />
          </button>
          <button className="lb-arrow-btn" type="button" onClick={() => navigate(1)} title="Go forward">
            <ChevronRight size={20} />
          </button>
        </div>

        <button className="lb-search-bar" type="button" onClick={() => navigate("/search")} title="Search BeatDrop">
          <Search size={17} className="lb-search-icon" />
          <span className="lb-search-input">Search BeatDrop...</span>
        </button>

        <div className="lb-nav-actions">
          <Link to="/premium" className="lb-premium-btn">Explore Premium</Link>
          <button className="lb-icon-btn" type="button" title="Notifications">
            <Bell size={18} />
          </button>
          <div className="lb-user-avatar" title="Account">
            {user?.displayName?.slice(0, 2).toUpperCase() || "BD"}
          </div>
        </div>
      </header>
    </div>
  );
}

export default LibraryHeader;
