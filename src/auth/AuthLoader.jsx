import { Waveform } from "ldrs/react";
import "ldrs/react/Waveform.css";

export default function AuthLoader({ label = "Connecting to Spotify…", inline = false }) {
  return (
    <div className={inline ? "spotify-login-btn auth-loader" : "auth-loader auth-loader-screen"} role="status">
      <Waveform size={40} speed={1} color="#D4FF32" />
      {label}
    </div>
  );
}
