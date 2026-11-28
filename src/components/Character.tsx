import type { CSSProperties } from 'react'

export type CharacterKind =
    | 'cat'
    | 'robot'
    | 'dino'
    | 'claude'
    | 'among'
    | 'creeper'
    | 'ghost'
    | 'panda'
    | 'duck'
    | 'penguin'
    | 'bee'
    | 'mushroom'
    | 'rocker'

export type AudioLevels = {
    readonly energy: number
    readonly bass: number
    readonly mid: number
    readonly treble: number
    readonly beat: number
    readonly playing: boolean
}

type CharacterProps = {
    readonly kind: CharacterKind
    readonly levels: AudioLevels
    readonly index: number
    readonly accentColor?: string | null
    readonly whiteFlash?: boolean
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const parseHex = (value: string): [number, number, number] | null => {
    const raw = value.trim().replace(/^#/, '')
    const hex = raw.length === 3 ? raw.split('').map(char => char + char).join('') : raw
    if (!/^[\da-f]{6}$/i.test(hex)) return null
    return [
        Number.parseInt(hex.slice(0, 2), 16),
        Number.parseInt(hex.slice(2, 4), 16),
        Number.parseInt(hex.slice(4, 6), 16),
    ]
}

const parseColor = (value: string): [number, number, number] | null => {
    const hex = parseHex(value)
    if (hex) return hex
    const match = value.match(/^rgba?\(\s*(\d{1,3})[,\s]+(\d{1,3})[,\s]+(\d{1,3})/i)
    if (!match) return null
    return [Number(match[1]), Number(match[2]), Number(match[3])]
}

const toHex = (rgb: [number, number, number]) =>
    `#${rgb.map(channel => clamp(Math.round(channel), 0, 255).toString(16).padStart(2, '0')).join('')}`

const mixColor = (from: string, to: string, amount: number) => {
    const a = parseColor(from)
    const b = parseColor(to)
    if (!a || !b) return from
    return toHex(a.map((channel, index) => channel + (b[index] - channel) * amount) as [number, number, number])
}

const withAlpha = (value: string, alpha: number) => {
    const rgb = parseColor(value)
    return rgb ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})` : value
}

// Контур из claude-code.svg без прорезей — на их месте рисуем глаза.
const CLAUDE_MARK_PATH =
    'M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949z'

export function Character({ kind, levels, index, accentColor, whiteFlash }: CharacterProps) {
    const { energy, bass, mid, treble, beat, playing } = levels

    // Чем громче музыка, тем выше прыжок и сильнее наклон.
    const jump = playing ? 3 + energy * 16 + beat * 10 : 2
    const tilt = playing ? clamp((mid - bass) * 26 + Math.sin(energy * 7 + index) * 4, -18, 18) : 0
    const eyeScale = playing ? clamp(0.9 + treble * 0.5, 0.85, 1.45) : 1
    const mouthHeight = playing ? 1.5 + bass * 5.5 : 1.5

    // Вспышки и свечение синхронизированы с громкостью и ударами.
    const flash = playing ? clamp(beat * 0.8 + bass * 0.3 + energy * 0.2, 0, 1) : 0
    const glowSize = 6 + flash * 30
    const claudeExcited = playing && beat > 0.7 && energy > 0.35
    const mouthPulse = playing ? clamp(beat * 0.6 + bass * 0.5 + mid * 0.2, 0, 1) : 0
    const claudeMouth = 0.3 + mouthPulse * 0.42
    const claudeMouthRx = claudeExcited ? 2.25 + mouthPulse * 0.15 : 1.7 + mouthPulse * 0.1
    const rockerStrum = playing ? clamp(beat * 0.7 + bass * 0.5, 0, 1) : 0

    const coverVars = (accentColor
        ? {
            '--as-main': accentColor,
            '--as-accent': mixColor(accentColor, '#ffffff', 0.35),
            '--as-dark': mixColor(accentColor, '#000000', 0.32),
            '--as-glow-color': withAlpha(accentColor, 0.8),
        }
        : {}) as CSSProperties

    const style = {
        '--as-jump': `${jump}px`,
        '--as-tilt': `${tilt}deg`,
        '--as-eye': eyeScale,
        '--as-delay': `${index * 0.13}s`,
        '--as-glow-size': `${glowSize}px`,
        '--as-flash': flash * 0.45,
        '--as-white-flash': whiteFlash === false ? 0 : flash * 0.35,
        ...coverVars,
    } as CSSProperties

    return (
        <div className={`as-character as-character--${kind}`} style={style}>
            <div className="as-character__shadow" />
            <svg className="as-character__body" viewBox="0 0 120 130" role="img" aria-label={kind}>
                {kind === 'cat' && (
                    <g>
                        <path className="as-tail" d="M91 96c18-4 23-22 12-31-8-7-19 1-13 9 4 5 11 3 12-2" />
                        <ellipse className="as-fur as-fur--dark" cx="60" cy="100" rx="27" ry="24" />
                        <path className="as-fur as-fur--light" d="M40 108c4-12 12-18 20-18s16 6 20 18c-6 8-13 12-20 12s-14-4-20-12z" />
                        <path className="as-fur" d="M30 56l4-30 22 18z" />
                        <path className="as-fur" d="M90 56l-4-30-22 18z" />
                        <path className="as-ear-inner" d="M36 51l2-18 12 10z" />
                        <path className="as-ear-inner" d="M84 51l-2-18-12 10z" />
                        <circle className="as-fur as-fur--head" cx="60" cy="58" r="34" />
                        <ellipse className="as-eye-white" cx="48" cy="56" rx="7" ry="9" style={{ transform: `scaleY(${eyeScale})` }} />
                        <ellipse className="as-eye-white" cx="72" cy="56" rx="7" ry="9" style={{ transform: `scaleY(${eyeScale})` }} />
                        <circle className="as-eye" cx="49" cy="57" r="3.6" />
                        <circle className="as-eye" cx="73" cy="57" r="3.6" />
                        <ellipse className="as-muzzle" cx="60" cy="69" rx="11" ry="8" />
                        <path className="as-nose" d="M56 66l4 4 4-4z" />
                        <ellipse className="as-mouth" cx="60" cy="75" rx="4" ry={mouthHeight} />
                        <path className="as-whisker" d="M39 67l-14-3M39 71l-14 2M81 67l14-3M81 71l14 2" />
                        <path className="as-arm as-arm--left" d="M38 89c-12-2-17 6-15 14" />
                        <path className="as-arm as-arm--right" d="M82 89c12-2 17 6 15 14" />
                    </g>
                )}

                {kind === 'robot' && (
                    <g>
                        <path className="as-antenna" d="M60 24V10" />
                        <circle className="as-antenna-tip" cx="60" cy="8" r="5" />
                        <rect className="as-metal" x="34" y="22" width="52" height="56" rx="12" />
                        <rect className="as-screen" x="42" y="34" width="36" height="22" rx="7" />
                        <circle className="as-led" cx="52" cy="45" r={3 + treble * 3} />
                        <circle className="as-led" cx="68" cy="45" r={3 + bass * 3} />
                        <path className="as-robot-mouth" d="M47 65h26" strokeWidth={2 + mid * 4} />
                        <rect className="as-metal as-metal--body" x="38" y="82" width="44" height="36" rx="9" />
                        <rect className="as-belly" x="48" y="92" width="24" height="14" rx="4" />
                        <path className="as-arm as-arm--left" d="M38 90c-12 0-16 8-14 16" />
                        <path className="as-arm as-arm--right" d="M82 90c12 0 16 8 14 16" />
                        <path className="as-robot-leg" d="M50 118v9M70 118v9" />
                    </g>
                )}

                {kind === 'dino' && (
                    <g>
                        <path className="as-spikes" d="M44 82l-8-14 14 6 4-16 10 14 8-14 5 16 13-6-7 14z" />
                        <ellipse className="as-dino" cx="60" cy="96" rx="29" ry="27" />
                        <path className="as-dino-tail" d="M86 103c18 2 26 12 22 21-4 8-16 6-17-2" />
                        <ellipse className="as-dino as-dino--head" cx="60" cy="54" rx="35" ry="31" />
                        <path className="as-dino-snout" d="M42 62c6-5 30-5 36 0 3 9-7 17-18 17s-21-8-18-17z" />
                        <circle className="as-eye-white" cx="48" cy="47" rx="8" ry="9" style={{ transform: `scale(${eyeScale})` }} />
                        <circle className="as-eye-white" cx="73" cy="47" rx="8" ry="9" style={{ transform: `scale(${eyeScale})` }} />
                        <circle className="as-eye" cx="50" cy="48" r="3.6" />
                        <circle className="as-eye" cx="75" cy="48" r="3.6" />
                        <path className="as-nostril" d="M55 67h2M64 67h2" />
                        <ellipse className="as-mouth" cx="60" cy="75" rx="6" ry={mouthHeight} />
                        <path className="as-arm as-arm--left" d="M36 90c-12 2-16 10-13 18" />
                        <path className="as-arm as-arm--right" d="M84 90c12 2 16 10 13 18" />
                        <path className="as-dino-leg" d="M49 118v9M71 118v9" />
                    </g>
                )}

                {kind === 'claude' && (
                    <g transform="translate(17 6) scale(3.6)">
                        <path
                            className="as-claude-mark"
                            d={CLAUDE_MARK_PATH}
                            fillRule="evenodd"
                            clipRule="evenodd"
                        />
                        {claudeExcited ? (
                            <g>
                                <path className="as-claude-eye-line" d="M6.1 8.5L7.4 9.5 6.1 10.5" />
                                <path className="as-claude-eye-line" d="M17.9 8.5L16.6 9.5 17.9 10.5" />
                            </g>
                        ) : (
                            <g>
                                <rect className="as-claude-eye-rect" x="6" y="8.1" width="1.5" height="2.85" rx="0.15" />
                                <rect className="as-claude-eye-rect" x="16.5" y="8.1" width="1.5" height="2.85" rx="0.15" />
                            </g>
                        )}
                        <ellipse className="as-claude-mouth" cx="12" cy="12.2" rx={claudeMouthRx} ry={claudeMouth} />
                    </g>
                )}

                {kind === 'among' && (
                    <g>
                        <path className="as-among-body" d="M60 18c-18 0-28 14-28 34v30c0 10 8 18 18 18h20c10 0 18-8 18-18V52c0-20-10-34-28-34z" />
                        <ellipse className="as-among-visor" cx="70" cy="50" rx="17" ry="10" />
                        <ellipse className="as-among-shine" cx="64" cy="47" rx="5" ry="2.5" />
                        <path className="as-among-leg as-among-leg--left" d="M46 100v14" />
                        <path className="as-among-leg as-among-leg--right" d="M74 100v14" />
                        <path className="as-arm as-arm--left" d="M32 78c-8 0-12 5-12 11" />
                        <path className="as-arm as-arm--right" d="M88 78c8 0 12 5 12 11" />
                    </g>
                )}

                {kind === 'creeper' && (
                    <g>
                        <rect className="as-creeper-arm as-creeper-arm--left" x="28" y="70" width="10" height="26" rx="2" />
                        <rect className="as-creeper-arm as-creeper-arm--right" x="82" y="70" width="10" height="26" rx="2" />
                        <rect className="as-creeper-leg as-creeper-leg--left" x="46" y="98" width="12" height="20" rx="2" />
                        <rect className="as-creeper-leg as-creeper-leg--right" x="62" y="98" width="12" height="20" rx="2" />
                        <rect className="as-creeper-body" x="42" y="64" width="36" height="36" rx="2" />
                        <rect className="as-creeper-head" x="36" y="18" width="48" height="48" rx="2" />
                        <g className="as-creeper-face" style={{ transform: `scaleY(${eyeScale})` }}>
                            <rect x="44" y="32" width="10" height="12" />
                            <rect x="66" y="32" width="10" height="12" />
                            <rect x="56" y="44" width="8" height="10" />
                            <rect x="48" y="56" width="8" height="9" />
                            <rect x="64" y="56" width="8" height="9" />
                            <rect x="56" y="58" width="8" height="14" />
                        </g>
                    </g>
                )}

                {kind === 'ghost' && (
                    <g>
                        <path className="as-ghost-body" d="M60 16c-19 0-32 15-32 35v54l11-9 10 9 11-9 10 9 11-9 11 9V51c0-20-13-35-32-35z" />
                        <ellipse className="as-eye-white" cx="49" cy="50" rx="8" ry="10" style={{ transform: `scaleY(${eyeScale})` }} />
                        <ellipse className="as-eye-white" cx="71" cy="50" rx="8" ry="10" style={{ transform: `scaleY(${eyeScale})` }} />
                        <circle className="as-eye" cx="50" cy="52" r="4" />
                        <circle className="as-eye" cx="72" cy="52" r="4" />
                        <ellipse className="as-mouth" cx="60" cy="74" rx="4" ry={mouthHeight} />
                    </g>
                )}

                {kind === 'panda' && (
                    <g>
                        <circle className="as-panda-ear" cx="34" cy="30" r="12" />
                        <circle className="as-panda-ear" cx="86" cy="30" r="12" />
                        <ellipse className="as-panda-body" cx="60" cy="100" rx="26" ry="23" />
                        <circle className="as-panda-head" cx="60" cy="54" r="34" />
                        <ellipse className="as-panda-patch" cx="48" cy="51" rx="10" ry="12" />
                        <ellipse className="as-panda-patch" cx="72" cy="51" rx="10" ry="12" />
                        <circle className="as-panda-eye" cx="49" cy="52" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <circle className="as-panda-eye" cx="73" cy="52" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <ellipse className="as-nose" cx="60" cy="66" rx="5" ry="3.5" />
                        <ellipse className="as-mouth" cx="60" cy="76" rx="4" ry={mouthHeight} />
                        <path className="as-arm as-arm--left" d="M38 94c-10 2-14 9-12 16" />
                        <path className="as-arm as-arm--right" d="M82 94c10 2 14 9 12 16" />
                    </g>
                )}

                {kind === 'duck' && (
                    <g>
                        <path className="as-duck-tail" d="M88 82c12-8 18-4 16 6-2 8-10 12-18 10z" />
                        <ellipse className="as-duck-body" cx="58" cy="96" rx="34" ry="26" />
                        <circle className="as-duck-body" cx="60" cy="52" r="26" />
                        <path className="as-duck-beak" d="M44 62h32l-7 12H51z" />
                        <circle className="as-eye" cx="52" cy="48" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <circle className="as-eye" cx="68" cy="48" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <ellipse className="as-duck-wing" cx="42" cy="96" rx="13" ry="8" />
                        <path className="as-duck-foot" d="M44 118h16M60 118h16" />
                    </g>
                )}

                {kind === 'penguin' && (
                    <g>
                        <ellipse className="as-penguin-wing as-penguin-wing--left" cx="30" cy="86" rx="10" ry="22" />
                        <ellipse className="as-penguin-wing as-penguin-wing--right" cx="90" cy="86" rx="10" ry="22" />
                        <ellipse className="as-penguin-body" cx="60" cy="80" rx="30" ry="42" />
                        <ellipse className="as-penguin-belly" cx="60" cy="86" rx="20" ry="30" />
                        <ellipse className="as-penguin-belly" cx="60" cy="48" rx="18" ry="19" />
                        <circle className="as-eye" cx="52" cy="45" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <circle className="as-eye" cx="68" cy="45" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <path className="as-penguin-beak" d="M53 55l7 9 7-9z" />
                        <path className="as-penguin-foot" d="M44 120h16M60 120h16" />
                    </g>
                )}

                {kind === 'bee' && (
                    <g>
                        <ellipse className="as-bee-wing as-bee-wing--left" cx="38" cy="68" rx="14" ry="9" />
                        <ellipse className="as-bee-wing as-bee-wing--right" cx="82" cy="68" rx="14" ry="9" />
                        <path className="as-bee-antenna" d="M52 32c-4-10-10-12-14-12M68 32c4-10 10-12 14-12" />
                        <circle className="as-antenna-tip" cx="38" cy="20" r="4" />
                        <circle className="as-antenna-tip" cx="82" cy="20" r="4" />
                        <rect className="as-bee-body" x="30" y="68" width="60" height="40" rx="20" />
                        <path className="as-bee-stripe" d="M42 74c10 5 26 5 36 0M36 88c12 6 36 6 48 0M44 102c9 4 23 4 32 0" />
                        <circle className="as-bee-head" cx="60" cy="50" r="22" />
                        <circle className="as-eye" cx="53" cy="48" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <circle className="as-eye" cx="67" cy="48" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <ellipse className="as-mouth" cx="60" cy="60" rx="3" ry={mouthHeight * 0.6} />
                        <path className="as-bee-leg" d="M46 106v10M74 106v10" />
                    </g>
                )}

                {kind === 'mushroom' && (
                    <g>
                        <rect className="as-mushroom-stem" x="44" y="66" width="32" height="40" rx="10" />
                        <path className="as-mushroom-cap" d="M22 64c0-24 17-42 38-42s38 18 38 42c0 7-6 11-13 11H35c-7 0-13-4-13-11z" />
                        <circle className="as-mushroom-spot" cx="44" cy="42" r="7" />
                        <circle className="as-mushroom-spot" cx="70" cy="37" r="8" />
                        <circle className="as-mushroom-spot" cx="84" cy="53" r="5" />
                        <circle className="as-eye" cx="53" cy="84" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <circle className="as-eye" cx="67" cy="84" r="4" style={{ transform: `scale(${eyeScale})` }} />
                        <ellipse className="as-mouth" cx="60" cy="96" rx="5" ry={mouthHeight} />
                        <path className="as-dino-leg" d="M50 106v11M70 106v11" />
                    </g>
                )}

                {kind === 'rocker' && (
                    <g>
                        <g className="as-rocker-bolt" style={{ opacity: 0.18 + flash * 0.82 }}>
                            <path d="M26 18l12-15-2 12 12-6-7 12 12 4-16 8 6 10-16-9-6 12-2-16-12 2 11-12z" />
                            <path d="M94 20l-8-12 1 10-10-4 6 10-9 3 13 6-4 8 11-7 5 9 2-13 9 1-9-9z" />
                        </g>

                        <path className="as-rocker-leg" d="M50 104v17M70 104v17" />
                        <path className="as-rocker-shirt" d="M42 72h36l6 34H36z" />
                        <path className="as-rocker-jacket" d="M42 72c-12 2-17 10-16 22 0 8 4 14 10 16l10-10-4-16z" />
                        <path className="as-rocker-spike" d="M28 78l8 2-7 6zM27 88l8 1-7 6zM29 98l8-2-5 7z" />

                        <ellipse className="as-rocker-skin" cx="34" cy="50" rx="4" ry="7" />
                        <ellipse className="as-rocker-skin" cx="86" cy="50" rx="4" ry="7" />
                        <path className="as-rocker-jacket-limb" d="M42 80c-11 2-14 8-8 14" />
                        <path className="as-rocker-limb" d="M78 78c8-6 10-14 6-21" />

                        <ellipse className="as-rocker-skin" cx="60" cy="48" rx="28" ry="30" />
                        <path className="as-rocker-hair" d="M31 40c-1-17 10-28 29-28s31 11 30 29l-7-9-6 10-8-13-7 13-9-15-7 17-8-11-7 13z" />
                        <path className="as-rocker-hair-dark" d="M43 21l14-8-5 12-9 6z" />

                        <ellipse className="as-eye-white" cx="49" cy="49" rx="7" ry="8" style={{ transform: `scaleY(${eyeScale})` }} />
                        <ellipse className="as-eye-white" cx="71" cy="49" rx="7" ry="8" style={{ transform: `scaleY(${eyeScale})` }} />
                        <circle className="as-rocker-eye-cyan" cx="50" cy="50" r="4.2" />
                        <circle className="as-rocker-eye-purple" cx="72" cy="50" r="4.2" />
                        <circle className="as-rocker-pupil" cx="50" cy="50" r="2.2" />
                        <circle className="as-rocker-pupil" cx="72" cy="50" r="2.2" />
                        <path className="as-rocker-brow" d="M42 38l12-3M66 35l12 3" />

                        <rect className="as-rocker-teeth" x="46" y="66" width="28" height={5 + mouthHeight * 0.4} rx="2" />
                        <path className="as-rocker-teeth-line" d="M53 66v9M60 66v9M67 66v9" />

                        <path className="as-rocker-spike" d="M48 72q12 8 24 0l2 6q-14 9-28 0z" />
                        <path className="as-rocker-spike" d="M52 74l3-5 3 5zM60 76l3-5 3 5zM68 74l3-5 3 5z" />
                        <circle className="as-rocker-pendant" cx="60" cy="82" r="3" />

                        <g className="as-rocker-guitar-group" style={{ transform: `rotate(${-4 + rockerStrum * 10}deg)` }}>
                            <g transform="translate(28 98) rotate(-38)">
                                <path className="as-rocker-guitar" d="M-4 0c0-12 8-18 20-18 9 0 14 4 18 10l56-2v12l-56-2c-4 6-9 10-18 10C4 18-4 12-4 0z" />
                                <path className="as-rocker-guitar-neck" d="M34 -6h56v12H34z" />
                                <path className="as-rocker-guitar" d="M90 -9l10-4 2 6-4 3 4 3-2 6-10-4z" />
                                <circle className="as-rocker-tuning" cx="94" cy="-10" r="1.6" />
                                <circle className="as-rocker-tuning" cx="99" cy="-7" r="1.6" />
                                <circle className="as-rocker-tuning" cx="94" cy="6" r="1.6" />
                                <circle className="as-rocker-tuning" cx="99" cy="9" r="1.6" />
                                <path className="as-rocker-string" d="M12 -6h78M12 -2h78M12 2h78M12 6h78" />
                                <path className="as-rocker-guitar-bolt" d="M7 -12l11 6-6 2 10 8-14-6 4-3z" />
                            </g>
                        </g>

                        <ellipse className="as-rocker-skin" cx="43" cy="88" rx="7" ry="5" />
                        <ellipse className="as-rocker-skin" cx="82" cy="56" rx="7" ry="5" />
                        <path className="as-rocker-spike" d="M77 62l8-6 4 5-9 7zM76 58l5-6 3 4zM84 52l5-5 3 5z" />
                    </g>
                )}
            </svg>
        </div>
    )
}
