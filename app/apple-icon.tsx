import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 40,
          background: 'radial-gradient(circle at 30% 28%, #273267 0%, #0e1326 65%, #080b14 100%)',
          position: 'relative',
        }}
      >
        <div
          style={{
            width: 136,
            height: 136,
            borderRadius: 999,
            border: '4px solid #a3bdfa',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#eef4ff',
            fontSize: 64,
            fontWeight: 700,
            letterSpacing: -3,
          }}
        >
          AR
        </div>
      </div>
    ),
    size,
  )
}
