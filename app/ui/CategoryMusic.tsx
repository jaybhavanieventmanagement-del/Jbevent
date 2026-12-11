"use client";
import { useEffect, useRef, useState } from "react";

export default function CategoryMusic({src,title}:{src?:string;title?:string}) {
  const audio=useRef<HTMLAudioElement|null>(null);
  const [playing,setPlaying]=useState(false);
  const [muted,setMuted]=useState(false);
  const [blocked,setBlocked]=useState(false);

  useEffect(()=>{
    const el=audio.current;
    if(!el) return;
    el.volume=0.9;

    // Try to start the event song immediately when the category page opens.
    const start=async()=>{
      try {
        await el.play();
        setPlaying(true);
        setBlocked(false);
      } catch {
        // Browsers may block unmuted autoplay. Keep the music ready for one tap.
        setPlaying(false);
        setBlocked(true);
      }
    };
    start();
    return ()=>{ el.pause(); };
  },[src]);

  if(!src) return null;

  const startMusic=async()=>{
    if(!audio.current) return;
    try {
      await audio.current.play();
      setPlaying(true);
      setBlocked(false);
    } catch {}
  };

  const toggle=async()=>{
    if(!audio.current) return;
    if(audio.current.paused) await startMusic();
    else { audio.current.pause(); setPlaying(false); }
  };

  return <>
    <audio
      ref={audio}
      src={src}
      loop
      preload="auto"
      autoPlay
      playsInline
      onPlay={()=>setPlaying(true)}
      onPause={()=>setPlaying(false)}
    />
    <div className="music-player">
      <button className="music-main" onClick={toggle} aria-label={playing?"Pause celebration music":"Play celebration music"}>
        <span className="music-disc">{playing?"♫":"♪"}</span>
        <span><b>{playing?"Music playing":blocked?"Tap to start music":"Play celebration music"}</b><small>{title||"Your event song"}</small></span>
      </button>
      <button className="music-mute" onClick={()=>{if(audio.current){audio.current.muted=!audio.current.muted;setMuted(audio.current.muted)}}} aria-label="Mute or unmute">{muted?"🔇":"🔊"}</button>
    </div>
  </>;
}
