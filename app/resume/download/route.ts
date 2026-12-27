import { readFile } from 'node:fs/promises'
import path from 'node:path'

export const dynamic = 'force-static'

export async function GET() {
  const pdf = await readFile(path.join(process.cwd(), 'public', 'Ansh-Raj-Resume.pdf'))
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Ansh-Raj-Resume.pdf"',
    },
  })
}
