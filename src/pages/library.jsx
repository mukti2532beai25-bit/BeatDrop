import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { usePlayer } from "../player/PlayerContext";
import LibraryHeader from "../components/library/LibraryHeader";
import TrackList from "../components/tracks/TrackList";
import { selectLikedTracks } from "../store/likedTracksSlice";
import "./Library.css";

export default function Library() {
  const { user } = useAuth();
  const { playTrack } = usePlayer();
  const { userId, source } = useSelector((state) => state.likedTracks);
  const tracks = useSelector(selectLikedTracks);
  const items = userId === user.id ? tracks : [];
  const loading = userId !== user.id || source === "loading";

  return (
    <div className="library-page-scroll">
      <div className="lbpage">
        <LibraryHeader />
        <div className="lbheader">
          <h1 className="lb-main-title">Liked <span>Songs</span></h1>
          {!loading && (
            <p className="lbdescription">
              {source === "spotify" ? "BeatDrop and browser likes" : "Saved in this browser"}
              {" · "}{items.length} {items.length === 1 ? "song" : "songs"}
            </p>
          )}
        </div>
        <section className="liked-songs-playlist" aria-label="Liked Songs playlist">
          {loading && <p className="library-empty" role="status">Loading BeatDrop likes…</p>}
          {items.length > 0 && (
            <TrackList tracks={items} onPlay={(track) => playTrack(track.uri)} />
          )}
          {!loading && items.length === 0 && (
            <p className="library-empty">
              Find a song in <Link to="/search">Search</Link> and tap its heart to save it.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
