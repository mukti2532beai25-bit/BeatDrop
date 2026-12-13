import { configureStore } from "@reduxjs/toolkit";
import likedTracksReducer from "./likedTracksSlice";

export const store = configureStore({
  reducer: {
    likedTracks: likedTracksReducer,
  },
});
