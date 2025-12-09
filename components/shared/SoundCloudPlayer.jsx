
import React, { useEffect, useRef } from 'react';

export default function SoundCloudPlayer({ isPlaying }) {
  const iframeRef = useRef(null);
  const widgetRef = useRef(null);
  const isReadyRef = useRef(false);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = "https://w.soundcloud.com/player/api.js";
    script.async = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (iframeRef.current) {
        widgetRef.current = window.SC.Widget(iframeRef.current);
        widgetRef.current.bind(window.SC.Widget.Events.READY, () => {
          isReadyRef.current = true;
          // You could set initial volume here if needed
          widgetRef.current.setVolume(50);
        });
      }
    };

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (widgetRef.current && isReadyRef.current) {
        if (isPlaying) {
            widgetRef.current.play();
        } else {
            widgetRef.current.pause();
        }
    }
  }, [isPlaying]);

  const soundCloudUrl = "https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/soundcloud%3Aplaylists%3A2099359503&color=%2319072c&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true";

  return (
    <div className="absolute w-0 h-0 opacity-0">
        <iframe
            ref={iframeRef}
            width="100%"
            height="100%"
            scrolling="no"
            frameBorder="no"
            allow="autoplay"
            src={soundCloudUrl}
        ></iframe>
    </div>
  );
}
