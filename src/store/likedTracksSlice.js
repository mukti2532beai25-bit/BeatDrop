import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";
import { getSavedTracks } from "../api/library";

const storageKey = (userId) => "beatdrop_liked_tracks:" + userId;

function readLocalLikes(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(userId)));
    if (Array.isArray(saved)) {
      return Object.fromEntries(saved.filter((track) => track?.uri).reverse().map((track) => [track.uri, track]));
    }
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

const initialState = { userId: null, source: "loading", spotifyTracks: {}, changes: {} };

function isLiked({ spotifyTracks, changes }, uri) {
  return Boolean(Object.hasOwn(changes, uri) ? changes[uri] : spotifyTracks[uri]);
}

export const loadLikedTracks = createAsyncThunk(
  "likedTracks/load",
  async (userId, { dispatch, signal }) => {
    dispatch(likedTracksSlice.actions.loadLocalLikes({ userId, changes: readLocalLikes(userId) }));
    try {
      const tracks = await getSavedTracks(signal);
      return { source: "spotify", spotifyTracks: Object.fromEntries(tracks.map((track) => [track.uri, track])) };
    } catch {
      return { source: "local", spotifyTracks: {} };
    }
  },
);

const likedTracksSlice = createSlice({
  name: "likedTracks",
  initialState,
  reducers: {
    loadLocalLikes: (_, { payload }) => ({ ...initialState, ...payload }),
    toggleLikedTrack(state, { payload: track }) {
      // A null entry hides a Spotify save from Beatdrop without changing Spotify.
      state.changes[track.uri] = isLiked(state, track.uri) ? null : track;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadLikedTracks.fulfilled, (state, { payload, meta }) => {
      if (state.userId !== meta.arg) return;
      state.source = payload.source;
      state.spotifyTracks = payload.spotifyTracks;
    });
  },
});

export function toggleLocalLike(userId, track) {
  return (dispatch, getState) => {
    if (!track?.uri || getState().likedTracks.userId !== userId) return;

    dispatch(likedTracksSlice.actions.toggleLikedTrack(track));
    try {
      localStorage.setItem(storageKey(userId), JSON.stringify(getState().likedTracks.changes));
    } catch {
      // Keep likes for this session if browser storage is unavailable.
    }
  };
}

export const selectTrackLiked = (state, uri) => isLiked(state.likedTracks, uri);

export const selectLikedTracks = createSelector(
  [(state) => state.likedTracks.spotifyTracks, (state) => state.likedTracks.changes],
  (spotifyTracks, changes) => [
    ...Object.values(changes).filter(Boolean).reverse(),
    ...Object.values(spotifyTracks).filter((track) => !Object.hasOwn(changes, track.uri)),
  ],
);

export default likedTracksSlice.reducer;
