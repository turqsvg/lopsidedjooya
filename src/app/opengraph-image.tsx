import { ImageResponse } from 'next/og';
import { site } from '@content/site';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = `${site.alias}: developer`;
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90, background: '#000', color: '#fff' }}>
        <div style={{ display: 'flex', width: 180, height: 180, background: '#19d3c5', transform: 'rotate(-12deg)', position: 'absolute', right: 110, top: 90 }} />
        <div style={{ display: 'flex', fontSize: 104, transform: 'rotate(-3deg)' }}>{site.alias}</div>
        <div style={{ display: 'flex', fontSize: 38, marginTop: 30, color: '#ffd60a' }}>{site.role}</div>
      </div>
    ), size,
  );
}
