import { ImageResponse } from 'next/og'

export const alt = 'Ansh Raj — AI & Software Engineering'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ height: '100%', width: '100%', display: 'flex', padding: 66, background: '#faf9f6', color: '#171622', backgroundImage: 'radial-gradient(circle at 100% 100%, #c9b8ff, transparent 65%)' }}>
      <div style={{ display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 15, fontSize: 31, fontWeight: 700 }}>
          <div style={{ display: 'flex', height: 50, width: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', background: '#4f30d5', color: '#fff' }}>A</div>
          Ansh Raj
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 90, fontWeight: 700, lineHeight: 1.06, letterSpacing: -5 }}>
          <span>I turn ideas into</span>
          <span style={{ color: '#4f30d5' }}>working systems.</span>
        </div>
        <div style={{ display: 'flex', color: '#595665', fontSize: 24 }}>AI & Software Engineering</div>
      </div>
    </div>,
    size,
  )
}
