import { ImageResponse } from 'next/og';

// Generated social-sharing card — no third-party imagery involved.
export const alt = 'Iwacuflix — Discover African Stories. Enjoy Entertainment Beyond Borders.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: '80px 96px', color: '#fff',
          background: 'radial-gradient(ellipse 70% 80% at 85% 20%, rgba(245,174,25,0.28), transparent 60%), linear-gradient(160deg, #11151C 0%, #080A0E 70%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 88, height: 88, borderRadius: 18, background: '#F5AE19', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#080A0E', fontSize: 64, fontWeight: 900 }}>
            I
          </div>
          <div style={{ fontSize: 76, fontWeight: 900, letterSpacing: 10, display: 'flex' }}>
            IWACU<span style={{ color: '#F5AE19' }}>FLIX</span>
          </div>
        </div>
        <div style={{ marginTop: 48, fontSize: 52, fontWeight: 800, lineHeight: 1.15, maxWidth: 900 }}>
          Discover African Stories. Enjoy Entertainment Beyond Borders.
        </div>
        <div style={{ marginTop: 36, fontSize: 24, letterSpacing: 8, color: '#A8ADB7' }}>
          WATCH • ENJOY • BE INSPIRED
        </div>
      </div>
    ),
    size
  );
}
