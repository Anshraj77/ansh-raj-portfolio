import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 8,
          background: 'radial-gradient(circle at 30% 25%, #242e5c 0%, #0b1020 75%)',
          border: '1.5px solid #a3bdfa',
          color: '#eef4ff',
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: -0.8,
        }}
      >
        AR
      </div>
    ),
    size,
  )
}
