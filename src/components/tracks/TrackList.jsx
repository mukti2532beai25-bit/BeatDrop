import { Play } from "lucide-react";
import LikeButton from "./LikeButton";

const FALLBACK_IMAGE = "https://placehold.co/160x160/24252a/d4ff32?text=♪";

function formatDuration(durationMs) {
  const seconds = Math.floor(durationMs / 1000);
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export default function TrackList({ tracks, onPlay }) {
  return (
    <div className="track-list">
      {tracks.map((track) => (
        <div className="track-row" key={track.uri || track.id || track.name}>
          <img className="track-image" src={track.image || FALLBACK_IMAGE} alt="" loading="lazy" />
          <span className="track-details">
            <strong>{track.name}</strong>
            <span>{track.artists || "Unknown artist"}</span>
          </span>
          <span className="track-duration">{formatDuration(track.durationMs)}</span>
          <button
            type="button"
            className="track-play-icon"
            onClick={() => onPlay(track)}
            aria-label={"Play " + track.name}
            disabled={!track.uri}
          >
            <Play size={16} fill="currentColor" />
          </button>
          <LikeButton track={track} />
        </div>
      ))}
    </div>
  );
}
