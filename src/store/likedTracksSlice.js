import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getSavedTracks } from "../api/library";

const storageKey = (userId) => "beatdrop_liked_tracks:" + userId;

function readLocalLikes(userId) {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey(userId)));
    return Array.isArray(items) ? items.filter((track) => track?.uri) : [];
  } catch {
    return [];
  }
}

export const loadLikedTracks = createAsyncThunk(
  "likedTracks/load",
  async (userId, { signal }) => {
    try {
      return { source: "spotify", items: await getSavedTracks(signal) };
    } catch {
      return { source: "local", items: readLocalLikes(userId) };
    }
  },
);

const likedTracksSlice = createSlice({
  name: "likedTracks",
  initialState: { source: "loading", items: [] },
  reducers: {
    toggleLikedTrack(state, { payload: track }) {
      const index = state.items.findIndex((item) => item.uri === track.uri);

      if (index >= 0) {
        state.items.splice(index, 1);
      } else {
        state.items.unshift(track);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadLikedTracks.pending, () => ({ source: "loading", items: [] }))
      .addCase(loadLikedTracks.fulfilled, (_, { payload }) => payload);
  },
});

export function toggleLocalLike(userId, track) {
  return (dispatch, getState) => {
    if (!track?.uri || getState().likedTracks.source !== "local") return;

    dispatch(likedTracksSlice.actions.toggleLikedTrack(track));
    try {
      localStorage.setItem(storageKey(userId), JSON.stringify(getState().likedTracks.items));
    } catch {
      // Keep likes for this session if browser storage is unavailable.
    }
  };
}

export default likedTracksSlice.reducer;
