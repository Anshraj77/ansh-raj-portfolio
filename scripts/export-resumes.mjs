import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const base = process.env.PORTFOLIO_EXPORT_URL || 'http://localhost:3000'
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL })

try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  for (const [route, file] of [
    ['/resume', 'Ansh-Raj-Resume.pdf'],
    ['/resume/business-analysis', 'Ansh-Raj-Business-Analysis-Resume.pdf'],
  ]) {
    const response = await page.goto(new URL(route, base).href, { waitUntil: 'domcontentloaded' })
    if (!response?.ok()) throw new Error(`Could not open ${route} for PDF export.`)
    await page.locator('.resume-open-content[aria-busy="false"] .resume').waitFor()
    await page.evaluate(() => document.fonts.ready)
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: false, tagged: true })
    await writeFile(new URL(`../public/${file}`, import.meta.url), pdf)
    console.log(`Exported ${file} from ${route}`)
  }
} finally {
  await browser.close()
}
