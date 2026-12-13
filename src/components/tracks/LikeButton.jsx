import { Heart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../auth/AuthContext";
import { toggleLocalLike } from "../../store/likedTracksSlice";
import "./TrackList.css";

export default function LikeButton({ track, className = "" }) {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { source, items } = useSelector((state) => state.likedTracks);

  if (source !== "local" || !track?.uri) return null;

  const isLiked = items.some((item) => item.uri === track.uri);

  return (
    <button
      type="button"
      className={["track-like-button", className, isLiked ? "is-liked" : ""].join(" ")}
      onClick={() => dispatch(toggleLocalLike(user.id, track))}
      aria-label={"Like " + track.name}
      aria-pressed={isLiked}
    >
      <Heart size={17} fill={isLiked ? "currentColor" : "none"} />
    </button>
  );
}
