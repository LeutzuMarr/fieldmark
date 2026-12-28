import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import jsQR from 'jsqr'
import assert from 'node:assert/strict'
import { decode } from '../src/model.js'
const base = process.env.SITE || 'http://localhost:5173/'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(5000)
  const click = (s) => p.getByText(s, { exact: true }).first().click()
  await p.goto(base)
  await click('Create my label')
  await click('Willow Creek Farm')
  await p.getByLabel('Public farm name').fill('Clover Glen')
  await p
    .locator('[type=file]')
    .setInputFiles({
      name: 'sensitive.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.6 test'),
    })
  for (let i = 0; i < 4; i++) await click('Continue')
  await click('Calculate label')
  await p.waitForSelector('.stickerBody')
  await p.waitForTimeout(600)
  const png = PNG.sync.read(
    await p.locator('.preview>.sticker .stickerBody svg').screenshot(),
  )
  const url = jsQR(png.data, png.width, png.height)?.data
  assert(url && url.startsWith(base + '#verify/'))
  const d = decode(url.split('/').pop())
  assert.equal(d.name, 'Clover Glen')
  assert.deepEqual(d.proof, [2, 0, 0, 0, 0])
  await p.getByLabel('Label copies').fill('6')
  await p.pdf({
    path: '/tmp/fieldmark-print.pdf',
    format: 'A4',
    printBackground: true,
  })
  await click('Edit inputs')
  await p.waitForSelector('.file')
  assert(!errors.length, errors.join())
  console.log('PASS form, private file, QR scan, print and restore')
  const buyer = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  })
  buyer.on('pageerror', (e) => errors.push(e.message))
  buyer.setDefaultTimeout(7500)
  await buyer.goto(url)
  await buyer.getByText('Clover Glen', { exact: true }).first().waitFor()
  assert.equal(await buyer.locator('.datum').count(), 25)
  assert(!(await buyer.locator('body').innerText()).includes('sensitive.pdf'))
  await buyer.locator('summary').first().click()
  await buyer
    .locator('.match input')
    .setInputFiles({
      name: 'copy.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.6 test'),
    })
  await buyer.getByText('Exact file match').waitFor()
  await buyer
    .locator('.match input')
    .setInputFiles({
      name: 'copy.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('different'),
    })
  await buyer.getByText('Different file').waitFor()
  await buyer.getByText('View in buyer directory').click()
  await buyer.getByLabel('Filter by region').selectOption({ label: 'Ontario' })
  assert.equal(await buyer.locator('.farmcard').count(), 2)
  const download = buyer.waitForEvent('download')
  await buyer.getByText('Export CSV (2)').click()
  const report = await (await download).path()
  const { readFileSync } = await import('node:fs')
  const csv = readFileSync(report, 'utf8')
  assert.equal(csv.split('\r\n').length, 3)
  assert(csv.includes('Clover Glen') && !csv.includes('sensitive'))
  await buyer.getByText('Sponsor', { exact: true }).first().click()
  await buyer.getByText('Confirm demo sponsorship').click()
  await buyer.getByText('Demo sponsored').first().waitFor()
  await buyer.locator('nav').getByText('Simulator').click()
  await buyer.getByText('Source feed locally').click()
  const prev = await buyer.locator('.simNum').innerText()
  await buyer.getByLabel('Feed waste reduction percentage').focus()
  await buyer.keyboard.press('ArrowRight')
  assert.notEqual(prev, await buyer.locator('.simNum').innerText())
  await buyer.goto(base + '#verify/nonsense')
  await buyer.getByText('We can’t read this label.').waitFor()
  console.log(
    'PASS cross-browser verification, CSV, demo payment, scenarios and bad links',
  )
  for (const width of [360, 768, 1280]) {
    await p.setViewportSize({ width, height: 820 })
    for (const route of [
      'home',
      'start',
      'label',
      'verify',
      'simulator',
      'buyers',
      'how',
    ]) {
      await p.goto(base + '#' + route)
      await p.waitForTimeout(100)
      const excess = await p.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      assert(excess <= 0, route + ' overflow at ' + width + ' by ' + excess)
    }
  }
  assert(!errors.length, errors.join())
  console.log('PASS mobile, tablet, laptop sizing')
} finally {
  await browser.close()
}
