import { ImageResponse } from 'next/og'

export const alt = 'Ansh Raj — Project Coordination, Business Analysis, AI & Software Engineering'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '72px', background: '#f8fafc', color: '#10223c', backgroundImage: 'radial-gradient(circle at 80% 20%, #d8f0f4, transparent 25%)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, fontWeight: 700 }}><div style={{ display: 'flex', height: 46, width: 46, alignItems: 'center', justifyContent: 'center', background: '#10223c', color: '#fff', fontFamily: 'serif' }}>A</div><div style={{ display: 'flex' }}>Ansh Raj</div></div>
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: '940px' }}><div style={{ display: 'flex', color: '#176b87', fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>OPEN TO OPPORTUNITIES</div><div style={{ display: 'flex', flexDirection: 'column', marginTop: 18, fontFamily: 'serif', fontSize: 70, lineHeight: 1.02, letterSpacing: -3 }}>Clear requirements.<br />Working AI-powered software.</div></div>
      <div style={{ display: 'flex', color: '#526178', fontSize: 25 }}>Project Coordination · Business Analysis · AI & Software Engineering</div>
    </div>,
    size,
  )
}
