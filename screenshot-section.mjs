import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const url = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || 'section';
const yOffset = parseInt(process.argv[4] || '0');
const height = parseInt(process.argv[5] || '800');

const dir = path.join(__dirname, 'temporary screenshots');
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const existing = fs.readdirSync(dir).filter(f => f.endsWith('.png'));
const nums = existing.map(f => parseInt(f.match(/^screenshot-(\d+)/)?.[1] || '0')).filter(n => !isNaN(n));
const next = nums.length ? Math.max(...nums) + 1 : 1;
const filename = `screenshot-${next}-${label}.png`;
const outPath = path.join(dir, filename);

const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: height });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
if (yOffset > 0) await page.evaluate(y => window.scrollTo(0, y), yOffset);
await page.screenshot({ path: outPath, clip: { x: 0, y: yOffset, width: 1440, height: height } });
await browser.close();
console.log(`Screenshot saved: temporary screenshots/${filename}`);
