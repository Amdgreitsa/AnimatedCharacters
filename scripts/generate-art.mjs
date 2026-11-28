// Генератор графики аддона: логотип, обложка, баннер и превью для каталога PulseSync.
// Запуск: node ./scripts/generate-art.mjs
import path from 'node:path'
import { promises as fs } from 'node:fs'

const OUT = path.resolve('public')
await fs.mkdir(OUT, { recursive: true })

const ink = '#171029'
const teal = '#39e6d1'
const pink = '#ff5fa2'
const orange = '#ffab5e'

const defs = `
<defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#100c22" />
        <stop offset="0.55" stop-color="#1d1439" />
        <stop offset="1" stop-color="#321d54" />
    </linearGradient>
    <radialGradient id="halo">
        <stop offset="0" stop-color="#5c3fb0" stop-opacity="0.85" />
        <stop offset="0.55" stop-color="#3a2676" stop-opacity="0.35" />
        <stop offset="1" stop-color="#160f2b" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="stage" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${teal}" stop-opacity="0" />
        <stop offset="0.5" stop-color="${teal}" stop-opacity="0.9" />
        <stop offset="1" stop-color="${pink}" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="title" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${teal}" />
        <stop offset="0.5" stop-color="#ffffff" />
        <stop offset="1" stop-color="${pink}" />
    </linearGradient>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="16" />
    </filter>
</defs>`

const note = (x, y, size, color) => `
<g transform="translate(${x} ${y}) scale(${size})" fill="${color}" filter="url(#glow)" opacity="0.9">
    <ellipse cx="0" cy="20" rx="8" ry="6" transform="rotate(-20 0 20)" />
    <path d="M7 19 V0 H12 V16 Z" />
    <path d="M7 1 Q18 0 18 9" fill="none" stroke="${color}" stroke-width="3" />
</g>`

const bars = (x, y, width, height, count, color) => {
    const step = width / count
    let out = `<g opacity="0.75">`
    for (let i = 0; i < count; i += 1) {
        const h = height * (0.3 + 0.7 * Math.abs(Math.sin(i * 1.7 + 0.6)))
        out += `<rect x="${x + i * step}" y="${y + height - h}" width="${step * 0.45}" height="${h}" rx="${step * 0.22}" fill="${color}" filter="url(#glow)" />`
    }
    return out + '</g>'
}

const CLAUDE_MARK =
    'M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949z'

const characters = {
    cat: `
        <path d="M24 76C6 74 5 58 15 56c6-1 10 4 10 10" fill="none" stroke="#ffc98a" stroke-width="9" stroke-linecap="round" />
        <ellipse cx="50" cy="72" rx="25" ry="24" fill="#ffc98a" stroke="${ink}" stroke-width="3" />
        <path d="M30 31 26 8l22 14z" fill="#ffd9a4" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <path d="M70 31 74 8 52 22z" fill="#ffd9a4" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <circle cx="50" cy="43" r="28" fill="#ffd9a4" stroke="${ink}" stroke-width="3" />
        <ellipse cx="40" cy="45" rx="4.5" ry="6" fill="${ink}" /><ellipse cx="60" cy="45" rx="4.5" ry="6" fill="${ink}" />
        <path d="M44 57q6 6 12 0" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" />
        <path d="M26 55 12 52M26 61 12 63M74 55 88 52M74 61 88 63" stroke="${ink}" stroke-width="2" stroke-linecap="round" />`,
    robot: `
        <path d="M50 23V11" stroke="#bcd0ff" stroke-width="3" /><circle cx="50" cy="8" r="5" fill="${teal}" filter="url(#glow)" />
        <rect x="26" y="23" width="48" height="39" rx="12" fill="#c6d4ff" stroke="${ink}" stroke-width="3" />
        <rect x="33" y="34" width="34" height="18" rx="9" fill="#1b1536" />
        <circle cx="43" cy="43" r="4" fill="${teal}" filter="url(#glow)" /><circle cx="57" cy="43" r="4" fill="${teal}" filter="url(#glow)" />
        <rect x="34" y="62" width="32" height="26" rx="8" fill="#9fb4ec" stroke="${ink}" stroke-width="3" />
        <path d="M34 71H22M66 71h12" stroke="#9fb4ec" stroke-width="7" stroke-linecap="round" />`,
    dino: `
        <path d="M24 70 14 55l15 5-2-16 14 12" fill="#49cd83" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <ellipse cx="50" cy="71" rx="27" ry="23" fill="#63df97" stroke="${ink}" stroke-width="3" />
        <ellipse cx="57" cy="38" rx="25" ry="22" fill="#7ce8a8" stroke="${ink}" stroke-width="3" />
        <circle cx="63" cy="36" r="4" fill="${ink}" /><path d="M64 48q8 4 12-3" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" />
        <path d="M32 91v6M63 91v6" stroke="#49cd83" stroke-width="8" stroke-linecap="round" />`,
    claude: `
        <g transform="translate(0 12) scale(3.2)">
            <path d="${CLAUDE_MARK}" fill="#d97757" stroke="${ink}" stroke-width="0.6" />
            <rect x="6" y="8.1" width="1.5" height="2.85" rx="0.15" fill="${ink}" />
            <rect x="16.5" y="8.1" width="1.5" height="2.85" rx="0.15" fill="${ink}" />
            <ellipse cx="12" cy="13.2" rx="1.7" ry="0.5" fill="${ink}" />
        </g>`,
    among: `
        <path d="M50 12c-20 0-28 18-28 42v28c0 6 5 10 11 10h6V82h8v10h8V82h8v10h6c6 0 11-4 11-10V54c0-24-8-42-28-42z" fill="#eef3ff" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <path d="M31 43q19-14 38 0v13q-19 12-38 0z" fill="#59d8f0" stroke="${ink}" stroke-width="2.5" />
        <ellipse cx="42" cy="49" rx="4" ry="6" fill="#13253a" /><ellipse cx="58" cy="49" rx="4" ry="6" fill="#13253a" />`,
    creeper: `
        <rect x="34" y="64" width="32" height="24" rx="2" fill="#5ec95e" stroke="${ink}" stroke-width="3" />
        <rect x="24" y="12" width="52" height="52" rx="3" fill="#6fd36f" stroke="${ink}" stroke-width="3" />
        <rect x="32" y="26" width="11" height="14" fill="${ink}" /><rect x="57" y="26" width="11" height="14" fill="${ink}" />
        <rect x="45" y="40" width="10" height="12" fill="${ink}" />
        <rect x="36" y="52" width="9" height="10" fill="${ink}" /><rect x="55" y="52" width="9" height="10" fill="${ink}" />
        <path d="M40 88v9M60 88v9" stroke="#4daf4d" stroke-width="9" stroke-linecap="round" />`,
    ghost: `
        <path d="M50 10C30 10 20 26 20 48v40l10-8 10 8 10-8 10 8 10-8 10 8V48c0-22-10-38-30-38z" fill="#f7f4ff" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <ellipse cx="41" cy="48" rx="5" ry="7" fill="${ink}" /><ellipse cx="59" cy="48" rx="5" ry="7" fill="${ink}" />
        <ellipse cx="50" cy="66" rx="5" ry="7" fill="${pink}" />`,
    panda: `
        <circle cx="28" cy="26" r="12" fill="${ink}" /><circle cx="72" cy="26" r="12" fill="${ink}" />
        <ellipse cx="50" cy="73" rx="26" ry="22" fill="#fbfaff" stroke="${ink}" stroke-width="3" />
        <circle cx="50" cy="45" r="30" fill="#fbfaff" stroke="${ink}" stroke-width="3" />
        <ellipse cx="39" cy="43" rx="10" ry="12" transform="rotate(-18 39 43)" fill="${ink}" />
        <ellipse cx="61" cy="43" rx="10" ry="12" transform="rotate(18 61 43)" fill="${ink}" />
        <circle cx="40" cy="44" r="3.5" fill="#fff" /><circle cx="60" cy="44" r="3.5" fill="#fff" />
        <ellipse cx="50" cy="58" rx="5" ry="3.5" fill="${ink}" />`,
    duck: `
        <path d="M24 70C8 62 8 78 22 82z" fill="#ffd85e" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <ellipse cx="54" cy="72" rx="31" ry="23" fill="#ffd85e" stroke="${ink}" stroke-width="3" />
        <circle cx="56" cy="38" r="25" fill="#ffe37f" stroke="${ink}" stroke-width="3" />
        <path d="M40 48h30l-7 12H47z" fill="#ff9f43" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round" />
        <circle cx="53" cy="36" r="4" fill="${ink}" />
        <ellipse cx="44" cy="70" rx="12" ry="7" fill="#ffca3a" stroke="${ink}" stroke-width="2" />`,
    penguin: `
        <ellipse cx="26" cy="72" rx="9" ry="20" fill="${ink}" /><ellipse cx="74" cy="72" rx="9" ry="20" fill="${ink}" />
        <ellipse cx="50" cy="68" rx="29" ry="30" fill="#2b2b3c" stroke="${ink}" stroke-width="3" />
        <ellipse cx="50" cy="74" rx="19" ry="23" fill="#fbfaff" />
        <circle cx="42" cy="44" r="4" fill="#fff" /><circle cx="58" cy="44" r="4" fill="#fff" />
        <path d="M45 52l5 7 5-7z" fill="#ff9f43" stroke="${ink}" stroke-width="1.5" />`,
    bee: `
        <ellipse cx="27" cy="48" rx="15" ry="9" transform="rotate(-25 27 48)" fill="#cdefff" stroke="${ink}" stroke-width="2" opacity="0.9" />
        <ellipse cx="73" cy="48" rx="15" ry="9" transform="rotate(25 73 48)" fill="#cdefff" stroke="${ink}" stroke-width="2" opacity="0.9" />
        <rect x="22" y="62" width="56" height="30" rx="15" fill="#ffca3a" stroke="${ink}" stroke-width="3" />
        <path d="M38 63q8 14 0 28M52 63q8 14 0 28" fill="none" stroke="${ink}" stroke-width="5" />
        <circle cx="50" cy="44" r="22" fill="#ffca3a" stroke="${ink}" stroke-width="3" />
        <circle cx="43" cy="43" r="3.5" fill="${ink}" /><circle cx="57" cy="43" r="3.5" fill="${ink}" />
        <path d="M42 24q-4-12-12-14M58 24q4-12 12-14" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" />`,
    mushroom: `
        <rect x="38" y="62" width="24" height="28" rx="10" fill="#ffe4bf" stroke="${ink}" stroke-width="3" />
        <path d="M16 64c0-22 15-38 34-38s34 16 34 38c0 6-5 9-11 9H27c-6 0-11-3-11-9z" fill="#ec5454" stroke="${ink}" stroke-width="3" />
        <circle cx="38" cy="44" r="7" fill="#fff3e0" /><circle cx="62" cy="41" r="8" fill="#fff3e0" /><circle cx="73" cy="56" r="5" fill="#fff3e0" />
        <circle cx="45" cy="76" r="3" fill="${ink}" /><circle cx="55" cy="76" r="3" fill="${ink}" />
        <path d="M47 84q3 3 6 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" />`,
    rocker: `
        <g opacity="0.8" filter="url(#glow)">
            <path d="M18 12l10-12-2 10 10-5-6 10 10 3-13 6 5 8-13-7-5 10-2-13-10 2 9-10z" fill="#a855f7" />
            <path d="M82 14l-7-10 1 8-8-3 5 8-7 2 10 5-3 7 9-6 4 7 2-10 7 1-7-7z" fill="#a855f7" />
        </g>
        <path d="M42 66v20M58 66v20" stroke="#1b1726" stroke-width="9" stroke-linecap="round" />
        <path d="M35 56h30l5 26H30z" fill="#1b1726" stroke="${ink}" stroke-width="2" />
        <path d="M35 56c-10 2-14 8-13 18 0 6 3 11 8 13l8-8-3-13z" fill="#a855f7" stroke="${ink}" stroke-width="2" />
        <path d="M26 62l7 2-6 5zM25 71l7 1-6 5zM27 80l7-2-4 6z" fill="#ece9f5" stroke="${ink}" stroke-width="1" />
        <ellipse cx="50" cy="40" rx="25" ry="27" fill="#f2c6b4" stroke="${ink}" stroke-width="2" />
        <path d="M25 34c-1-15 9-25 25-25s26 10 25 26l-6-8-5 9-7-12-6 12-8-14-6 15-7-10-6 12z" fill="#ece9f5" stroke="${ink}" stroke-width="2" stroke-linejoin="round" />
        <path d="M36 18l12-7-4 11-8 5z" fill="#1b1726" />
        <ellipse cx="41" cy="41" rx="6" ry="7" fill="#fff" stroke="${ink}" stroke-width="1.5" />
        <ellipse cx="59" cy="41" rx="6" ry="7" fill="#fff" stroke="${ink}" stroke-width="1.5" />
        <circle cx="42" cy="42" r="3.5" fill="#34e0d0" /><circle cx="58" cy="42" r="3.5" fill="#a06bff" />
        <circle cx="42" cy="42" r="1.8" fill="${ink}" /><circle cx="58" cy="42" r="1.8" fill="${ink}" />
        <path d="M35 31l10-3M55 28l10 3" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" />
        <rect x="38" y="55" width="24" height="7" rx="2" fill="#fff" stroke="${ink}" stroke-width="1.2" />
        <path d="M45 55v7M52 55v7" stroke="${ink}" stroke-width="0.8" />
        <path d="M40 60q10 6 20 0l2 5q-12 7-24 0z" fill="#ece9f5" stroke="${ink}" stroke-width="1.5" />
        <circle cx="50" cy="68" r="2.5" fill="#ff4d5e" stroke="${ink}" stroke-width="1" />
        <g transform="translate(24 78) rotate(-38)">
            <path d="M-3 0c0-10 7-15 17-15 8 0 12 4 15 8l46-2v10l-46-2c-3 5-7 9-15 9C4 15-3 10-3 0z" fill="#a855f7" stroke="${ink}" stroke-width="2" />
            <path d="M29-5h48v10H29z" fill="#1b1726" stroke="${ink}" stroke-width="1.5" />
            <path d="M77-8l8-3 2 5-3 2 3 2-2 5-8-3z" fill="#a855f7" stroke="${ink}" stroke-width="1.5" />
            <path d="M10-5h66M10-1h66M10 3h66" stroke="#ece9f5" stroke-width="0.8" />
            <path d="M6-10l9 5-5 2 8 6-11-5 3-2z" fill="#ece9f5" />
        </g>
        <ellipse cx="36" cy="74" rx="6" ry="4" fill="#f2c6b4" stroke="${ink}" stroke-width="2" />
        <ellipse cx="72" cy="51" rx="6" ry="4" fill="#f2c6b4" stroke="${ink}" stroke-width="2" />`,
}

const order = ['cat', 'robot', 'dino', 'claude', 'among', 'creeper', 'ghost', 'panda', 'duck', 'penguin', 'bee', 'mushroom', 'rocker']
const place = (name, x, y, scale, rotation = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">${characters[name]}</g>`

const svg = (width, height, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${defs}${body}</svg>\n`

// Логотип: кот в наушниках на тёмном неоновом фоне.
const logo = svg(
    1024,
    1024,
    `
<rect width="1024" height="1024" rx="220" fill="url(#bg)" />
<circle cx="512" cy="470" r="400" fill="url(#halo)" />
${bars(210, 810, 604, 90, 11, teal)}
<path d="M330 380a182 182 0 0 1 364 0" fill="none" stroke="#bcd0ff" stroke-width="18" stroke-linecap="round" />
<rect x="286" y="374" width="52" height="96" rx="24" fill="#bcd0ff" stroke="${ink}" stroke-width="8" />
<rect x="686" y="374" width="52" height="96" rx="24" fill="#bcd0ff" stroke="${ink}" stroke-width="8" />
${place('cat', 232, 250, 5.6)}
${note(790, 250, 1.6, pink)}
${note(180, 300, 1.2, teal)}
<text x="512" y="950" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="54" font-weight="800" letter-spacing="12" fill="url(#title)">PULSESYNC</text>`,
)

// Обложка-аватар в каталоге: четверо персонажей на неоновой сцене.
const cover = svg(
    1024,
    1024,
    `
<rect width="1024" height="1024" rx="180" fill="url(#bg)" />
<circle cx="512" cy="480" r="450" fill="url(#halo)" />
${bars(100, 610, 824, 180, 16, teal)}
<ellipse cx="512" cy="845" rx="360" ry="26" fill="url(#stage)" filter="url(#glow)" />
${place('cat', 40, 500, 2.4, -6)}
${place('robot', 270, 490, 2.4, 4)}
${place('claude', 500, 490, 2.4, -3)}
${place('creeper', 740, 500, 2.4, 5)}
${note(120, 290, 1.3, pink)}
${note(830, 260, 1.5, teal)}
<text x="512" y="955" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="58" font-weight="800" letter-spacing="8" fill="url(#title)">ANIMATED</text>
<text x="512" y="1000" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" letter-spacing="14" fill="#cfc4ff">CHARACTERS</text>`,
)

// Баннер каталога: вся линейка персонажей.
const bannerWidth = 2150
const bannerHeight = 550
const bannerChars = [
    ['cat', 75], ['robot', 233], ['dino', 391], ['claude', 549], ['among', 707], ['creeper', 865],
    ['ghost', 1023], ['panda', 1181], ['duck', 1339], ['penguin', 1497], ['bee', 1655], ['mushroom', 1813],
    ['rocker', 1971],
]
const banner = svg(
    bannerWidth,
    bannerHeight,
    `
<rect width="${bannerWidth}" height="${bannerHeight}" fill="url(#bg)" />
<ellipse cx="1075" cy="250" rx="1050" ry="420" fill="url(#halo)" />
${bars(40, 430, 2070, 120, 40, teal)}
<path d="M40 458H2110" stroke="url(#stage)" stroke-width="6" filter="url(#glow)" />
${bannerChars.map(([name, x], i) => place(name, x, 210 + (i % 2) * 16, 2.1, (i % 3 - 1) * 5)).join('')}
${note(240, 110, 0.9, pink)}${note(1880, 120, 1.0, teal)}
<text x="1075" y="105" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="62" font-weight="800" letter-spacing="20" fill="url(#title)">ANIMATED CHARACTERS</text>`,
)

// Превью для карточки при публикации: мокап плеера с танцующими персонажами.
const preview = svg(
    1920,
    1080,
    `
<rect width="1920" height="1080" fill="url(#bg)" />
<ellipse cx="960" cy="460" rx="900" ry="600" fill="url(#halo)" />
<text x="120" y="150" font-family="Arial, Helvetica, sans-serif" font-size="74" font-weight="800" fill="url(#title)">Animated Characters</text>
<text x="122" y="205" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="600" letter-spacing="4" fill="#cfc4ff">DANCE TO YOUR MUSIC · PULSESYNC ADDON</text>
${bars(120, 690, 1680, 220, 30, teal)}
<rect x="120" y="720" width="1680" height="290" rx="36" fill="#0e0b1e" opacity="0.85" stroke="#4c3a7d" stroke-width="3" />
<rect x="160" y="756" width="216" height="216" rx="24" fill="#2b1d4d" />
${place('claude', 175, 775, 1.2)}
<text x="410" y="815" font-family="Arial, Helvetica, sans-serif" font-size="38" font-weight="700" fill="#fff">Your favorite track</text>
<text x="410" y="860" font-family="Arial, Helvetica, sans-serif" font-size="26" fill="#a89ec9">Animated Characters · PulseSync</text>
<rect x="410" y="900" width="1150" height="10" rx="5" fill="#3d3163" />
<rect x="410" y="900" width="720" height="10" rx="5" fill="${teal}" filter="url(#glow)" />
<circle cx="1130" cy="905" r="13" fill="#fff" />
${place('cat', 1480, 726, 1.7, -8)}
${place('panda', 1630, 726, 1.7, 8)}
<text x="410" y="970" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#a89ec9">1:42</text>
<text x="1500" y="970" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#a89ec9">4:08</text>`,
)

for (const [name, content] of Object.entries({ 'libraryLogo.svg': logo, 'image.svg': cover, 'banner.svg': banner, 'preview.svg': preview })) {
    await fs.writeFile(path.join(OUT, name), content, 'utf8')
    console.log(`Готово: public/${name}`)
}
