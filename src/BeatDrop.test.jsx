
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
import likedTracksReducer, { toggleLocalLike, loadLikedTracks, selectLikedTracks } from "./store/likedTracksSlice";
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
  id: "1", uri: "spotify:track:123", name: "Get Lucky",
  artists: "Daft Punk", durationMs: 215000,
  image: "https://example.com/track.jpg"
};

const secondTrack = {
  id: "2", uri: "spotify:track:456",
  name: "Starboy", artists: "The Weeknd", durationMs: 230000
};

const playTrack = jest.fn();

function createStore(source = "local", items = []) {
  const tracks = Object.fromEntries(items.filter(t => t?.uri).map(t => [t.uri, t]));
  return configureStore({
    reducer: { likedTracks: likedTracksReducer },
    preloadedState: {
      likedTracks: {
        userId: "user-123", source,
        spotifyTracks: source === "spotify" ? tracks : {},
        changes: source === "local" ? tracks : {}
      }
    }
  });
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

describe("TrackList", () => {
  test("renders track details and duration", () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />);
    expect(screen.getByText("Get Lucky")).toBeInTheDocument();
    expect(screen.getByText("Daft Punk")).toBeInTheDocument();
    expect(screen.getByText("3:35")).toBeInTheDocument();
  });

  test("plays track when clicked", async () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />);
    await userEvent.click(playButton());
    expect(playTrack).toHaveBeenCalledWith(track);
  });

  test("handles missing URI and artist", () => {
    renderApp(<TrackList tracks={[{ ...track, uri: null, artists: "" }]} onPlay={playTrack} />);
    expect(playButton()).toBeDisabled();
    expect(screen.getByText("Unknown artist")).toBeInTheDocument();
  });

  test("renders multiple tracks", () => {
    renderApp(<TrackList tracks={[track, secondTrack]} onPlay={playTrack} />);
    expect(screen.getByText("Get Lucky")).toBeInTheDocument();
    expect(screen.getByText("Starboy")).toBeInTheDocument();
  });
});

describe("LikeButton", () => {
  test("shows unliked and liked states", () => {
    const { rerender } = renderApp(<TrackList tracks={[track]} onPlay={playTrack} />);
    expect(likeButton()).toHaveAttribute("aria-pressed", "false");

    rerender(
      <Provider store={createStore("local", [track])}>
        <MemoryRouter><TrackList tracks={[track]} onPlay={playTrack} /></MemoryRouter>
      </Provider>
    );
    expect(likeButton()).toHaveAttribute("aria-pressed", "true");
  });

  test("handles Spotify saved tracks", () => {
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />, createStore("spotify", [track]));
    expect(likeButton()).toHaveAttribute("aria-pressed", "true");
  });

  test("does not render without URI", () => {
    renderApp(<TrackList tracks={[{ ...track, uri: null }]} onPlay={playTrack} />);
    expect(screen.queryByRole("button", { name: "Like Get Lucky" })).not.toBeInTheDocument();
  });

  test("adds and removes liked tracks", async () => {
    const store = createStore();
    renderApp(<TrackList tracks={[track]} onPlay={playTrack} />, store);

    await userEvent.click(likeButton());
    expect(selectLikedTracks(store.getState())).toEqual([track]);

    await userEvent.click(likeButton());
    expect(selectLikedTracks(store.getState())).toEqual([]);
  });
});

describe("SearchTags", () => {
  test("renders tags and heading", () => {
    render(<SearchTags tags={["Rock", "Pop", "Jazz"]} onTagClick={jest.fn()} />);
    expect(screen.getByText("Recent searches")).toBeInTheDocument();
    ["Rock", "Pop", "Jazz"].forEach(tag => expect(screen.getByText(tag)).toBeInTheDocument());
  });

  test("calls function when clicked", async () => {
    const onTagClick = jest.fn();
    render(<SearchTags tags={["Rock"]} onTagClick={onTagClick} />);
    await userEvent.click(screen.getByRole("button", { name: /Rock/ }));
    expect(onTagClick).toHaveBeenCalledWith("Rock");
  });

  test("does not render empty tags", () => {
    const { container } = render(<SearchTags tags={[]} onTagClick={jest.fn()} />);
    expect(container.firstChild).toBeNull();
  });
});

describe("TrackResults", () => {
  test("renders heading and result count", () => {
    renderApp(<TrackResults tracks={[track]} onPlay={playTrack} />);
    expect(screen.getByText("Songs")).toBeInTheDocument();
    expect(screen.getByText("1 shown")).toBeInTheDocument();
  });

  test("displays zero results", () => {
    renderApp(<TrackResults tracks={[]} onPlay={playTrack} />);
    expect(screen.getByText("0 shown")).toBeInTheDocument();
  });
});

describe("Login", () => {
  test("renders login page", () => {
    renderLogin();
    expect(screen.getByText("Log in to BeatDrop")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continue with BeatDrop/ })).toBeInTheDocument();
  });

  test("calls login", async () => {
    login.mockResolvedValueOnce();
    renderLogin();
    await userEvent.click(screen.getByRole("button", { name: /Continue with BeatDrop/ }));
    expect(login).toHaveBeenCalledTimes(1);
  });

  test("shows login error", async () => {
    login.mockRejectedValueOnce(new Error("Spotify unavailable"));
    renderLogin();
    await userEvent.click(screen.getByRole("button", { name: /Continue with BeatDrop/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Spotify unavailable");
  });

  test("shows loading state", async () => {
    let resolveLogin;
    login.mockImplementation(() => new Promise(resolve => { resolveLogin = resolve; }));
    renderLogin();
    await userEvent.click(screen.getByRole("button", { name: /Continue with BeatDrop/ }));
    expect(screen.getByText(/Connecting to Spotify/)).toBeInTheDocument();
    await act(async () => resolveLogin());
  });
});

describe("SearchPage", () => {
  test("renders search input and recent searches", () => {
    renderApp(<SearchPage />);
    expect(searchInput()).toBeInTheDocument();
    expect(screen.getByText("Recent searches")).toBeInTheDocument();
  });

  test("does not search one-character queries", async () => {
    renderApp(<SearchPage />);
    await userEvent.type(searchInput(), "a");
    await act(async () => new Promise(resolve => setTimeout(resolve, 400)));
    expect(searchTracks).not.toHaveBeenCalled();
  });

  test("searches and displays tracks", async () => {
    searchTracks.mockResolvedValueOnce({ tracks: [track], total: 1, nextOffset: null });
    renderApp(<SearchPage />);
    changeSearch("Daft Punk");
    expect(await screen.findByText("Get Lucky")).toBeInTheDocument();
    expect(searchTracks).toHaveBeenCalledWith("Daft Punk", 0);
  });

  test("handles empty results and errors", async () => {
    searchTracks.mockResolvedValueOnce({ tracks: [], total: 0, nextOffset: null });
    renderApp(<SearchPage />);
    changeSearch("Unknown Artist");
    expect(await screen.findByText("No songs found")).toBeInTheDocument();
  });

  test("displays search errors", async () => {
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

describe("Library", () => {
  test("renders heading", () => {
    renderApp(<Library />);
    expect(screen.getByText("Liked")).toBeInTheDocument();
    expect(screen.getByText("Songs")).toBeInTheDocument();
  });

  test("displays saved tracks", () => {
    renderApp(<Library />, createStore("local", [track]));
    expect(screen.getByText("Get Lucky")).toBeInTheDocument();
    expect(screen.getByText("Daft Punk")).toBeInTheDocument();
  });

  test("displays empty and loading states", () => {
    renderApp(<Library />, createStore("local", []));
    expect(screen.getByText(/Find a song in/)).toBeInTheDocument();

    const store = configureStore({ reducer: { likedTracks: likedTracksReducer } });
    renderApp(<Library />, store);
    expect(screen.getByRole("status")).toHaveTextContent("Loading BeatDrop likes");
  });

  test("plays a liked track", async () => {
    renderApp(<Library />, createStore("local", [track]));
    await userEvent.click(playButton());
    expect(playTrack).toHaveBeenCalledWith(track.uri);
  });
});

describe("Redux", () => {
  test("adds, removes and orders liked tracks", () => {
    const store = createStore("local", [secondTrack]);
    store.dispatch(toggleLocalLike("user-123", track));
    expect(selectLikedTracks(store.getState())).toEqual([track, secondTrack]);

    store.dispatch(toggleLocalLike("user-123", track));
    expect(selectLikedTracks(store.getState())).toEqual([secondTrack]);
  });

  test("ignores invalid tracks and other users", () => {
    const store = createStore();
    store.dispatch(toggleLocalLike("user-123", { name: "Unknown Song" }));
    store.dispatch(toggleLocalLike("other-user", track));
    expect(selectLikedTracks(store.getState())).toEqual([]);
  });

  test("hides Spotify track without changing Spotify data", () => {
    const store = createStore("spotify", [track]);
    store.dispatch(toggleLocalLike("user-123", track));
    expect(store.getState().likedTracks.spotifyTracks[track.uri]).toEqual(track);
    expect(selectLikedTracks(store.getState())).toEqual([]);
  });

  test("saves likes in localStorage", () => {
    const store = createStore();
    store.dispatch(toggleLocalLike("user-123", track));
    expect(JSON.parse(localStorage.getItem("beatdrop_liked_tracks:user-123"))).toEqual({
      [track.uri]: track
    });
  });

  test("loads Spotify saved tracks", async () => {
    getSavedTracks.mockResolvedValueOnce([track]);
    const store = configureStore({ reducer: { likedTracks: likedTracksReducer } });
    await store.dispatch(loadLikedTracks("user-123"));
    expect(store.getState().likedTracks.source).toBe("spotify");
    expect(selectLikedTracks(store.getState())).toEqual([track]);
  });

  test("falls back to local tracks", async () => {
    getSavedTracks.mockRejectedValueOnce(new Error("Spotify unavailable"));
    localStorage.setItem("beatdrop_liked_tracks:user-123", JSON.stringify([track]));
    const store = configureStore({ reducer: { likedTracks: likedTracksReducer } });
    await store.dispatch(loadLikedTracks("user-123"));
    expect(store.getState().likedTracks.source).toBe("local");
    expect(selectLikedTracks(store.getState())).toEqual([track]);
  });
});
