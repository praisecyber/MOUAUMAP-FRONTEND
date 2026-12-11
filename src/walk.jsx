import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FiAlertTriangle, FiArrowLeft, FiArrowRight, FiArrowUp, FiCheck, FiCornerUpLeft, FiCornerUpRight, FiLoader, FiMapPin, FiRotateCw } from 'react-icons/fi';
import { distance, prepareRoute, readGuidance, aheadBearing } from './walking-route.js';

const campus = { name: 'Umudike Main Campus', point: [7.5457, 5.4807] };
const waiting = { arrow: '·', words: 'Finding your location…' };
const guidanceIcons = {
  '↑': FiArrowUp,
  '←': FiArrowLeft,
  '→': FiArrowRight,
  '↶': FiCornerUpLeft,
  '↖': FiCornerUpLeft,
  '↗': FiCornerUpRight,
  '⟳': FiRotateCw,
  '●': FiMapPin,
  '✓': FiCheck,
  '!': FiAlertTriangle,
  '·': FiLoader
};
const button = 'walk:rounded-2xl walk:px-4 walk:py-3 walk:font-semibold walk:focus-visible:outline-2 walk:focus-visible:outline-offset-4 walk:focus-visible:outline-[#26bc29]';
const secondary = button + ' walk:border walk:border-white/30 walk:bg-black/25 walk:text-white';
const primary = button + ' walk:bg-[#26bc29] walk:text-[#111111] walk:hover:bg-[#1a8f3c]';

function WalkingMode() {
  const [target, setTarget] = useState(campus);
  const [guide, setGuide] = useState(null);
  const [voice, setVoice] = useState(true);
  const [camera, setCamera] = useState(false);
  const [routePath, setRoutePath] = useState([]);
  const [preview, setPreview] = useState(false);
  const previewMap = useRef(null);
  useEffect(() => {
    if (!preview || !routePath.length || !window.L) return;
    const map = window.L.map(previewMap.current, { attributionControl: true });
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    const line = window.L.polyline(routePath.map(([lng, lat]) => [lat, lng]), { color: '#1a8f3c', weight: 6 }).addTo(map);
    map.fitBounds(line.getBounds(), { padding: [24, 24], maxZoom: 18 });
    return () => map.remove();
  }, [preview, routePath]);
  const [cameraError, setCameraError] = useState('');
  const [heading, setHeading] = useState(null); // live compass heading, degrees
  const [aim, setAim] = useState(null); // bearing to walk toward, degrees
  const dialog = useRef(null);
  const video = useRef(null);
  const session = useRef(null);
  const media = useRef(null);
  const voiceOn = useRef(true);
  const latestRequest = useRef(0);
  const orientationHandler = useRef(null);

  function stopCompass() {
    if (orientationHandler.current) {
      window.removeEventListener('deviceorientationabsolute', orientationHandler.current);
      window.removeEventListener('deviceorientation', orientationHandler.current);
      orientationHandler.current = null;
    }
    setHeading(null);
  }

  async function startCompass() {
    const handler = event => {
      const value = typeof event.webkitCompassHeading === 'number' ? event.webkitCompassHeading
        : event.absolute && event.alpha != null ? (360 - event.alpha) % 360 : null;
      if (value != null) setHeading(value);
    };
    orientationHandler.current = handler;
    if (typeof DeviceOrientationEvent?.requestPermission === 'function') {
      try {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission !== 'granted') return;
      } catch {
        return;
      }
    }
    window.addEventListener('deviceorientationabsolute', handler);
    window.addEventListener('deviceorientation', handler);
  }

  function stopCamera() {
    const current = media.current;
    media.current = null;
    current?.getTracks().forEach(track => track.stop());
    if (video.current) video.current.srcObject = null;
    setCamera(false);
    stopCompass();
    setAim(null);
  }

  function stopWalking() {
    const current = session.current;
    session.current = null;
    if (current?.watch !== undefined) navigator.geolocation.clearWatch(current.watch);
    current?.request?.abort();
    window.speechSynthesis?.cancel();
    setRoutePath([]);
    setPreview(false);
    setAim(null);
    document.dispatchEvent(new CustomEvent('walk:path', { detail: [] }));
  }

  function close() {
    stopWalking();
    stopCamera();
    setGuide(null);
    setCameraError('');
  }

  useEffect(() => {
    const open = event => {
      setTarget(event.detail ?? campus);
      if (!dialog.current.open) dialog.current.showModal();
    };
    document.addEventListener('walk:open', open);
    return () => document.removeEventListener('walk:open', open);
  }, []);

  function report(current, next) {
    if (session.current !== current) return;
    setGuide(next);
    const key = [next.kind, next.index, next.words].join('|');
    if (current.lastPrompt === key) return;
    current.lastPrompt = key;
    if (voiceOn.current && next.kind && next.kind !== 'weak' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(next.words));
    }
  }

  async function findRoute(current, point) {
    const elapsed = Date.now() - latestRequest.current;
    if (elapsed < 1100) {
      report(current, { kind: 'error', arrow: '·', words: 'Please wait a moment before trying again.' });
      return;
    }
    latestRequest.current = Date.now();
    const controller = new AbortController();
    current.request = controller;
    const timeout = setTimeout(() => controller.abort(), 12000);
    setGuide({ arrow: '·', words: 'Finding a walking route…' });
    try {
      const endpoint = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/';
      const query = '?steps=true&geometries=geojson&overview=full';
      const result = await fetch(endpoint + point.join(',') + ';' + current.target.point.join(',') + query, { signal: controller.signal });
      if (!result.ok) throw new Error('Routing unavailable');
      const data = await result.json();
      const route = data.routes?.[0];
      const start = data.waypoints?.[0]?.location;
      const end = data.waypoints?.at(-1)?.location;
      if (!route?.geometry?.coordinates || !start || !end
        || distance(start, point) > 60 || distance(end, current.target.point) > 35) {
        report(current, { kind: 'error', arrow: '!', words: 'No mapped walking path reaches this spot.' });
        return;
      }
      if (session.current !== current) return;
      current.route = prepareRoute(route, current.target.point);
      setRoutePath(current.route.path);
      document.dispatchEvent(new CustomEvent('walk:path', { detail: current.route.path }));
      report(current, { kind: 'ready', arrow: '↑', words: 'Open route preview to see where to start' });
    } catch {
      report(current, { kind: 'error', arrow: '!', words: 'Couldn’t load walking directions. Try again.' });
    } finally {
      clearTimeout(timeout);
    }
  }

  function start() {
    stopWalking();
    setGuide(waiting);
    if (!navigator.geolocation) {
      setGuide({ kind: 'error', arrow: '!', words: 'Location is unavailable in this browser.' });
      return;
    }
    const current = { target };
    session.current = current;
    current.watch = navigator.geolocation.watchPosition(({ coords }) => {
      if (session.current !== current || current.finished) return;
      const point = [coords.longitude, coords.latitude];
      if (!current.route) {
        if (current.request) return;
        if (coords.accuracy > 35) {
          report(current, { kind: 'weak', arrow: '·', words: 'Waiting for a clearer GPS signal' });
          return;
        }
        if (distance(point, target.point) <= Math.max(10, coords.accuracy)) {
          report(current, { kind: 'arrived', arrow: '✓', words: 'You’re here' });
          current.finished = true;
          navigator.geolocation.clearWatch(current.watch);
          return;
        }
        findRoute(current, point);
        return;
      }
      const next = readGuidance(current.route, point, coords.accuracy, current.progress);
      if (next.progress !== undefined) current.progress = { best: Math.max(current.progress?.best ?? 0, next.progress) };
      if (next.progress !== undefined && !['arrived', 'off', 'weak'].includes(next.kind)) {
        setAim(aheadBearing(current.route.path, next.progress));
      }
      report(current, next);
      if (next.kind === 'arrived') {
        current.finished = true;
        navigator.geolocation.clearWatch(current.watch);
        stopCamera();
      }
    }, error => report(current, { kind: 'error', arrow: '!', words: error.code === 1
      ? 'Allow location access to get directions.'
      : 'Location is unavailable. Move outdoors and try again.' }),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 2500 });
  }

  async function toggleCamera() {
    if (media.current) {
      stopCamera();
      return;
    }
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('The camera is unavailable in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      if (!dialog.current.open || media.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      media.current = stream;
      video.current.srcObject = stream;
      await video.current.play();
      if (media.current === stream) {
        setCamera(true);
        startCompass();
      }
    } catch {
      stopCamera();
      setCameraError('Couldn’t open the camera. Check camera permissions.');
    }
  }

  function choosePin() {
    dialog.current.close();
    document.dispatchEvent(new CustomEvent('walk:pick'));
  }

  const GuidanceIcon = guidanceIcons[guide?.arrow ?? '↑'] ?? FiArrowUp;

  return <dialog ref={dialog} onClose={close} aria-labelledby="walk-title"
    className="walk:fixed walk:inset-0 walk:m-auto walk:h-[min(720px,100dvh)] walk:max-h-none walk:w-[min(100%,560px)] walk:max-w-none walk:overflow-hidden walk:rounded-[28px] walk:border walk:border-white/10 walk:bg-[#111111] walk:p-0 walk:text-white walk:shadow-[0_24px_80px_rgba(17,17,17,0.38)] walk:backdrop:bg-[#111111]/75 walk:backdrop:backdrop-blur-sm">
    <video ref={video} aria-label="Live view from your camera" muted playsInline hidden={!camera}
      className="walk:absolute walk:inset-0 walk:h-full walk:w-full walk:object-cover" />
    <div className={'walk:relative walk:z-10 walk:flex walk:h-full walk:flex-col walk:overflow-y-auto walk:p-5 walk:sm:p-7 ' + (camera ? 'walk:bg-black/60' : 'walk:bg-[linear-gradient(160deg,rgba(26,143,60,0.97),rgba(17,17,17,0.98)_58%,rgba(17,17,17,1))]')}>
      <header className="walk:flex walk:items-start walk:justify-between walk:gap-4">
        <div><p className="walk:mt-0 walk:mb-1 walk:text-sm walk:font-semibold walk:text-[#d3f0da]">MOUAU · Walk mode</p>
          <h2 id="walk-title" className="walk:m-0 walk:text-xl walk:font-bold">{target.name}</h2></div>
        <button type="button" className={secondary} onClick={() => dialog.current.close()}>Close</button>
      </header>
      <div className="walk:flex walk:flex-1 walk:flex-col walk:items-center walk:justify-center walk:py-5 walk:text-center" role="status" aria-live="polite">
        {camera && aim != null && heading != null
          ? <span aria-hidden="true" style={{ transform: `rotate(${((aim - heading) % 360 + 360) % 360}deg)` }}
              className="walk:block walk:text-[clamp(5rem,23vw,10rem)] walk:leading-none walk:text-[#d3f0da] walk:transition-transform walk:duration-300 walk:drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]"><FiArrowUp size="1em" /></span>
          : <span aria-hidden="true" className="walk:block walk:text-[clamp(5rem,23vw,10rem)] walk:leading-none walk:text-[#d3f0da]"><GuidanceIcon size="1em" /></span>}
        <p className="walk:my-3 walk:max-w-sm walk:text-2xl walk:leading-tight walk:font-bold walk:drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">{guide?.words ?? 'Ready to walk?'}</p>
        {guide?.detail && <p className="walk:my-0 walk:text-lg">{guide.detail}</p>}
        {!guide && <p className="walk:my-1 walk:max-w-sm walk:text-sm walk:text-[#e7f6ec]">Starting shares your location and destination with the walking-route service. Keep your eyes on the path.</p>}
      </div>
      {preview && <div ref={previewMap} aria-label="Walking route preview" className="walk:relative walk:isolate walk:mb-3 walk:h-36 walk:shrink-0 walk:rounded-xl" />}
      <div className="walk:grid walk:gap-2">
        {!guide || ['error', 'off'].includes(guide.kind)
          ? <button type="button" className={primary} onClick={start}>{guide ? 'Try another route' : 'Start walking'}</button>
          : <button type="button" className={primary} onClick={() => { stopWalking(); stopCamera(); setGuide(null); }}>End directions</button>}
        <div className="walk:flex walk:flex-wrap walk:justify-center walk:gap-2">
          <button type="button" className={secondary} aria-pressed={voice} onClick={() => {
            voiceOn.current = !voice;
            setVoice(!voice);
            if (voice) window.speechSynthesis?.cancel();
          }}>{voice ? 'Voice on' : 'Voice off'}</button>
          <button type="button" className={secondary} aria-pressed={camera} onClick={toggleCamera}>{camera ? 'Camera off' : 'Camera on'}</button>
          {routePath.length > 0 && window.L && <button type="button" className={secondary} aria-pressed={preview}
            onClick={() => setPreview(!preview)}>{preview ? 'Hide route' : 'Route preview'}</button>}
          <button type="button" className={secondary} onClick={choosePin}>Choose a map pin</button>
        </div>
        {cameraError && <p className="walk:m-0 walk:text-sm" role="status">{cameraError}</p>}
        <p className="walk:m-0 walk:text-center walk:text-xs walk:text-[#e7f6ec]">Walking routes by OSRM and FOSSGIS · <a className="walk:underline" href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">Fix the map</a></p>
      </div>
    </div>
  </dialog>;
}

createRoot(document.getElementById('walking-mode')).render(<WalkingMode />);
