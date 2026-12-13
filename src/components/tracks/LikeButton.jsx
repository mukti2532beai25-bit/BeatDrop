import { Heart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../auth/AuthContext";
import { selectTrackLiked, toggleLocalLike } from "../../store/likedTracksSlice";
import "./TrackList.css";

export default function LikeButton({ track, className = "" }) {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const canLike = useSelector((state) => state.likedTracks.userId === user.id);
  const isLiked = useSelector((state) => canLike && selectTrackLiked(state, track?.uri));

  if (!track?.uri) return null;

  return (
    <button
      type="button"
      className={["track-like-button", className, isLiked ? "is-liked" : ""].join(" ")}
      onClick={() => dispatch(toggleLocalLike(user.id, track))}
      aria-label={"Like " + track.name}
      aria-pressed={isLiked}
      disabled={!canLike}
    >
      <Heart size={17} fill={isLiked ? "currentColor" : "none"} />
    </button>
  );
}
