import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Outlet } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import SideBar from "./components/home/SideBar";
import Player from "./components/home/Player";
import { PlayerProvider } from "./player/PlayerContext";
import { loadLikedTracks } from "./store/likedTracksSlice";

function Layout() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const userId = user.id;

  useEffect(() => {
    const request = dispatch(loadLikedTracks(userId));
    return () => request.abort();
  }, [dispatch, userId]);

  return (
    <PlayerProvider>
      <div className="app-layout">
        <SideBar />

        <main className="main-viewport">
          <Outlet />
        </main>

        <Player />
      </div>
    </PlayerProvider>
  );
}

export default Layout;
