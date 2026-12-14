import TrackList from "../tracks/TrackList";

export default function TrackResults({ tracks, onPlay }) {
  return (
    <section className="track-results" aria-live="polite">
      <div className="search-section-heading">
        <div>
          <p className="section-eyebrow">BEATDROP RESULTS</p>
          <h2>Songs</h2>
        </div>
        <span className="result-count">{tracks.length} shown</span>
      </div>

      <TrackList tracks={tracks} onPlay={onPlay} />
    </section>
  );
}
