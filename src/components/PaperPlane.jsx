import { useEffect, useRef } from 'react';

/** Fixed full-screen canvas behind the page; the 3D code loads after first paint. */
export default function PaperPlane() {
  const canvasRef = useRef(null);

  useEffect(() => {
    let stop = () => {};
    let cancelled = false;
    import('../plane/flight.js')
      .then(({ startFlight }) => {
        if (!cancelled && canvasRef.current) stop = startFlight(canvasRef.current);
      })
      .catch(() => { canvasRef.current?.remove(); }); // page still works without the plane
    return () => { cancelled = true; stop(); };
  }, []);

  return (
    <>
      <canvas id="sky" ref={canvasRef} aria-hidden="true" />
      <div className="hud" aria-hidden="true">
        <i />
        <span id="flight-alt">ALT 12,000 ft</span>
        <span className="wp" id="flight-wp">· Take-off</span>
      </div>
    </>
  );
}
