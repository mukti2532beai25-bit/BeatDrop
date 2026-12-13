import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { usePlayer } from "../player/PlayerContext";
import LibraryHeader from "../components/library/LibraryHeader";
import TrackList from "../components/tracks/TrackList";
import "./Library.css";

export default function Library() {
  const { playTrack } = usePlayer();
  const { source, items } = useSelector((state) => state.likedTracks);

  return (
    <div className="library-page-scroll">
      <div className="lbpage">
        <LibraryHeader />
        <div className="lbheader">
          <h1 className="lb-main-title">Liked <span>Songs</span></h1>
          {source !== "loading" && (
            <p className="lbdescription">
              {source === "spotify" ? "Saved on Spotify" : "Saved in this browser"}
              {" · "}{items.length} {items.length === 1 ? "song" : "songs"}
            </p>
          )}
        </div>
        <section className="liked-songs-playlist" aria-label="Liked Songs playlist">
          {source === "loading" ? (
            <p className="library-empty" role="status">Loading liked songs…</p>
          ) : items.length ? (
            <TrackList tracks={items} onPlay={(track) => playTrack(track.uri)} />
          ) : (
            <p className="library-empty">
              {source === "local" ? (
                <>Find a song in <Link to="/search">Search</Link> and tap its heart to save it.</>
              ) : "Songs you save on Spotify will appear here."}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
