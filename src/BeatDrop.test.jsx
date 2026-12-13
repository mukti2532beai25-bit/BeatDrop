
import React from "react";
import "@testing-library/jest-dom";
import { render, screen, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";

import TrackList from "./components/tracks/TrackList";
import SearchTags from "./components/search/SearchTags";
import TrackResults from "./components/search/TrackResults";
import LoginForm from "./pages/loginpage";
import SearchPage from "./pages/search-page";
import Library from "./pages/library";

import likedTracksReducer, { toggleLocalLike, loadLikedTracks } from "./store/likedTracksSlice";
import { login } from "./auth/auth";
import { useAuth } from "./auth/AuthContext";
import { usePlayer } from "./player/PlayerContext";
import { searchTracks } from "./api/search";
import { getSavedTracks } from "./api/library";

jest.mock("./auth/auth", () => ({ login: jest.fn() }));
jest.mock("./auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("./player/PlayerContext", () => ({ usePlayer: jest.fn() }));
jest.mock("./api/search", () => ({ searchTracks: jest.fn() }));
jest.mock("./api/library", () => ({ getSavedTracks: jest.fn() }));

const track = {
  id: "1",
  uri: "spotify:track:123",
  name: "Get Lucky",
  artists: "Daft Punk",
  durationMs: 215000,
  image: "https://example.com/track.jpg"
};

const secondTrack = {
  id: "2",
  uri: "spotify:track:456",
  name: "Starboy",
  artists: "The Weeknd",
  durationMs: 230000
};

const playTrack = jest.fn();

function createStore(source = "local", items = []) {
  const store = configureStore({
    reducer: { likedTracks: likedTracksReducer }
  });

  store.dispatch(loadLikedTracks.fulfilled(
    { source, items }, "test-request", "user-123"
  ));

  return store;
}

function renderApp(component, store = createStore()) {
  return render(
    <Provider store={store}>
      <MemoryRouter>{component}</MemoryRouter>
    </Provider>
  );
}

function renderLogin() {
  return render(<MemoryRouter><LoginForm /></MemoryRouter>);
}

function searchInput() {
  return screen.getByRole("searchbox", { name: "Search for music" });
}

function changeSearch(value) {
  fireEvent.change(searchInput(), { target: { value } });
}

function playButton() {
  return screen.getByRole("button", { name: "Play Get Lucky" });
}

function likeButton() {
  return screen.getByRole("button", { name: "Like Get Lucky" });
}

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();

  useAuth.mockReturnValue({ user: { id: "user-123", displayName: "Test User" } });
  usePlayer.mockReturnValue({ playTrack });
});

afterEach(() => jest.useRealTimers());

describe("TrackList Testing", () => {
  test("renders track name", () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />);
    expect(screen.getByText("Get Lucky")).toBeInTheDocument();
  });

  test("renders artist name", () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />);
    expect(screen.getByText("Daft Punk")).toBeInTheDocument();
  });

  test("displays correct track duration", () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />);
    expect(screen.getByText("3:35")).toBeInTheDocument();
  });

  test("calls play function when clicked", async () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />);
    await userEvent.click(playButton());
    expect(playTrack).toHaveBeenCalledWith(track);
  });

  test("disables play button without URI", () => {
    renderApp(<TrackList tracks={[{ ...track, uri: null }]} onPlay={playTrack} />);
    expect(playButton()).toBeDisabled();
  });

  test("renders multiple tracks", () => {
    renderApp(<TrackList tracks={[track, secondTrack]} onPlay={playTrack} />);
    expect(screen.getByText("Get Lucky")).toBeInTheDocument();
    expect(screen.getByText("Starboy")).toBeInTheDocument();
  });

  test("displays fallback artist", () => {
    renderApp(<TrackList tracks={[{ ...track, artists: "" }]} onPlay={playTrack} />);
    expect(screen.getByText("Unknown artist")).toBeInTheDocument();
  });
});

describe("LikeButton Testing", () => {
  test("renders like button", () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />);
    expect(likeButton()).toBeInTheDocument();
  });

  test("initially shows unliked state", () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />);
    expect(likeButton()).toHaveAttribute("aria-pressed", "false");
  });

  test("shows liked state when saved", () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />, createStore("local", [track]));
    expect(likeButton()).toHaveAttribute("aria-pressed", "true");
  });

  test("does not render for Spotify source", () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />, createStore("spotify"));
    expect(screen.queryByRole("button", { name: "Like Get Lucky" })).not.toBeInTheDocument();
  });

  test("does not render when URI is missing", () => {
    renderApp(<TrackList tracks={[{ ...track, uri: null }]} onPlay={playTrack} />);
    expect(screen.queryByRole("button", { name: "Like Get Lucky" })).not.toBeInTheDocument();
  });

  test("dispatches action when clicked", async () => {
    const store = createStore();
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />, store);
    await userEvent.click(likeButton());
    expect(store.getState().likedTracks.items).toEqual([track]);
  });

  test("removes liked track when clicked again", async () => {
    const store = createStore("local", [track]);
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />, store);
    await userEvent.click(likeButton());
    expect(store.getState().likedTracks.items).toEqual([]);
  });
});

describe("SearchTags Testing", () => {
  test("renders heading", () => {
    render(<SearchTags tags={["Rock", "Pop"]} onTagClick={jest.fn()} />);
    expect(screen.getByText("Recent searches")).toBeInTheDocument();
  });

  test("renders all tags", () => {
    render(<SearchTags tags={["Rock", "Pop", "Jazz"]} onTagClick={jest.fn()} />);
    ["Rock", "Pop", "Jazz"].forEach(tag => expect(screen.getByText(tag)).toBeInTheDocument());
  });

  test("calls function when tag is clicked", async () => {
    const onTagClick = jest.fn();
    render(<SearchTags tags={["Rock"]} onTagClick={onTagClick} />);
    await userEvent.click(screen.getByRole("button", { name: /Rock/ }));
    expect(onTagClick).toHaveBeenCalledWith("Rock");
  });

  test("does not render when tags are empty", () => {
    const { container } = render(<SearchTags tags={[]} onTagClick={jest.fn()} />);
    expect(container.firstChild).toBeNull();
  });
});

describe("TrackResults Testing", () => {
  test("renders songs heading", () => {
    renderApp(<TrackResults tracks={[track]} onPlay={playTrack} />);
    expect(screen.getByText("Songs")).toBeInTheDocument();
  });

  test("displays result count", () => {
    renderApp(<TrackResults tracks={[track]} onPlay={playTrack} />);
    expect(screen.getByText("1 shown")).toBeInTheDocument();
  });

  test("displays zero results", () => {
    renderApp(<TrackResults tracks={[]} onPlay={playTrack} />);
    expect(screen.getByText("0 shown")).toBeInTheDocument();
  });
});

describe("Login Testing", () => {
  test("renders login heading", () => {
    renderLogin();
    expect(screen.getByText("Log in to BeatDrop")).toBeInTheDocument();
  });

  test("renders Spotify login button", () => {
    renderLogin();
    expect(screen.getByRole("button", { name: /Continue with Spotify/ })).toBeInTheDocument();
  });

  test("calls login function when clicked", async () => {
    login.mockResolvedValueOnce();
    renderLogin();
    await userEvent.click(screen.getByRole("button", { name: /Continue with Spotify/ }));
    expect(login).toHaveBeenCalledTimes(1);
  });

  test("displays error when login fails", async () => {
    login.mockRejectedValueOnce(new Error("Spotify unavailable"));
    renderLogin();
    await userEvent.click(screen.getByRole("button", { name: /Continue with Spotify/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Spotify unavailable");
  });

  test("shows loading state during login", async () => {
    let resolveLogin;
    login.mockImplementation(() => new Promise(resolve => { resolveLogin = resolve; }));
    renderLogin();
    await userEvent.click(screen.getByRole("button", { name: /Continue with Spotify/ }));
    expect(screen.getByText(/Connecting to Spotify/)).toBeInTheDocument();
    await act(async () => resolveLogin());
  });
});

describe("SearchPage Testing", () => {
  test("renders search input", () => {
    renderApp(<SearchPage />);
    expect(searchInput()).toBeInTheDocument();
  });

  test("renders recent searches when idle", () => {
    renderApp(<SearchPage />);
    expect(screen.getByText("Recent searches")).toBeInTheDocument();
  });

  test("does not search for one-character query", async () => {
    renderApp(<SearchPage />);
    await userEvent.type(searchInput(), "a");
    await act(async () => new Promise(resolve => setTimeout(resolve, 400)));
    expect(searchTracks).not.toHaveBeenCalled();
  });

  test("searches for songs and displays results", async () => {
    searchTracks.mockResolvedValueOnce({ tracks: [track], total: 1, nextOffset: null });
    renderApp(<SearchPage />);
    changeSearch("Daft Punk");
    expect(await screen.findByText("Get Lucky")).toBeInTheDocument();
    expect(searchTracks).toHaveBeenCalledWith("Daft Punk", 0);
  });

  test("displays message when no songs are found", async () => {
    searchTracks.mockResolvedValueOnce({ tracks: [], total: 0, nextOffset: null });
    renderApp(<SearchPage />);
    changeSearch("Unknown Artist");
    expect(await screen.findByText("No songs found")).toBeInTheDocument();
  });

  test("displays error when search fails", async () => {
    searchTracks.mockRejectedValueOnce(new Error("Spotify server error"));
    renderApp(<SearchPage />);
    changeSearch("Daft Punk");
    expect(await screen.findByText("Spotify server error")).toBeInTheDocument();
  });

  test("clears search input", async () => {
    renderApp(<SearchPage />);
    await userEvent.type(searchInput(), "Daft Punk");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(searchInput()).toHaveValue("");
  });

  test("loads more tracks", async () => {
    searchTracks
      .mockResolvedValueOnce({ tracks: [track], total: 20, nextOffset: 10 })
      .mockResolvedValueOnce({ tracks: [secondTrack], total: 20, nextOffset: null });

    renderApp(<SearchPage />);
    changeSearch("Daft Punk");
    expect(await screen.findByText("Get Lucky")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(await screen.findByText("Starboy")).toBeInTheDocument();
    expect(searchTracks).toHaveBeenLastCalledWith("Daft Punk", 10);
  });
});

describe("Library Testing", () => {
  test("renders liked songs heading", () => {
    renderApp(<Library />);
    expect(screen.getByText("Liked")).toBeInTheDocument();
    expect(screen.getByText("Songs")).toBeInTheDocument();
  });

  test("displays saved tracks", () => {
    renderApp(<Library />, createStore("local", [track]));
    expect(screen.getByText("Get Lucky")).toBeInTheDocument();
    expect(screen.getByText("Daft Punk")).toBeInTheDocument();
  });

  test("displays empty library message", () => {
    renderApp(<Library />, createStore("local", []));
    expect(screen.getByText(/Find a song in/)).toBeInTheDocument();
  });

  test("displays Spotify empty library message", () => {
    renderApp(<Library />, createStore("spotify", []));
    expect(screen.getByText("Songs you save on Spotify will appear here.")).toBeInTheDocument();
  });

  test("displays loading state", () => {
    const store = configureStore({ reducer: { likedTracks: likedTracksReducer } });
    renderApp(<Library />, store);
    expect(screen.getByRole("status")).toHaveTextContent("Loading liked songs");
  });

  test("plays a liked track", async () => {
    renderApp(<Library />, createStore("local", [track]));
    await userEvent.click(playButton());
    expect(playTrack).toHaveBeenCalledWith(track.uri);
  });
});

describe("Redux Testing", () => {
  test("adds a track to liked songs", () => {
    const store = createStore();
    store.dispatch(toggleLocalLike("user-123", track));
    expect(store.getState().likedTracks.items).toEqual([track]);
  });

  test("removes an already liked track", () => {
    const store = createStore("local", [track]);
    store.dispatch(toggleLocalLike("user-123", track));
    expect(store.getState().likedTracks.items).toEqual([]);
  });

  test("adds new tracks at the beginning", () => {
    const store = createStore("local", [secondTrack]);
    store.dispatch(toggleLocalLike("user-123", track));
    expect(store.getState().likedTracks.items).toEqual([track, secondTrack]);
  });

  test("does not add track without URI", () => {
    const store = createStore();
    store.dispatch(toggleLocalLike("user-123", { name: "Unknown Song" }));
    expect(store.getState().likedTracks.items).toEqual([]);
  });

  test("does not modify Spotify saved tracks", () => {
    const store = createStore("spotify");
    store.dispatch(toggleLocalLike("user-123", track));
    expect(store.getState().likedTracks.items).toEqual([]);
  });

  test("does not modify tracks while loading", () => {
    const store = configureStore({ reducer: { likedTracks: likedTracksReducer } });
    store.dispatch(toggleLocalLike("user-123", track));
    expect(store.getState().likedTracks.items).toEqual([]);
  });

  test("saves liked tracks in localStorage", () => {
    const store = createStore();
    store.dispatch(toggleLocalLike("user-123", track));
    expect(JSON.parse(localStorage.getItem("beatdrop_liked_tracks:user-123"))).toEqual([track]);
  });

  test("loads Spotify saved tracks successfully", async () => {
    getSavedTracks.mockResolvedValueOnce([track]);
    const store = configureStore({ reducer: { likedTracks: likedTracksReducer } });
    await store.dispatch(loadLikedTracks("user-123"));
    expect(store.getState().likedTracks.source).toBe("spotify");
    expect(store.getState().likedTracks.items).toEqual([track]);
  });

  test("falls back to local tracks when Spotify loading fails", async () => {
    getSavedTracks.mockRejectedValueOnce(new Error("Spotify unavailable"));
    localStorage.setItem("beatdrop_liked_tracks:user-123", JSON.stringify([track]));
    const store = configureStore({ reducer: { likedTracks: likedTracksReducer } });
    await store.dispatch(loadLikedTracks("user-123"));
    expect(store.getState().likedTracks.source).toBe("local");
    expect(store.getState().likedTracks.items).toEqual([track]);
  });
});
