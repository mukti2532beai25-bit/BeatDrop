import { spotifyFetch } from "./spotify";
import { normalizeTrack } from "./normalize";

export async function getTopTracks(timeRange = "medium_term") {
  const params = new URLSearchParams({
    time_range: timeRange,
    limit: "10",
  });
  const data = await spotifyFetch("/me/top/tracks?" + params.toString());
  const items = Array.isArray(data?.items) ? data.items : [];
  return items.map(normalizeTrack);
}

export async function getRecentlyPlayed() {
  const data = await spotifyFetch("/me/player/recently-played?limit=20");
  const items = Array.isArray(data?.items) ? data.items : [];

  return items
    .filter((item) => item?.track)
    .map((item) => ({
      ...normalizeTrack(item.track),
      playedAt: item.played_at || null,
    }));
}

export async function getSavedTracks(signal) {
  const tracks = [];
  let query = "?limit=50";

  while (query) {
    const page = await spotifyFetch("/me/tracks" + query, { signal });
    for (const item of page.items) {
      if (item?.track?.uri) tracks.push(normalizeTrack(item.track));
    }
    query = page.next ? new URL(page.next).search : "";
  }

  return tracks;
}
