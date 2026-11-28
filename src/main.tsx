import { useEffect, useRef, useState, type CSSProperties } from 'react'

import {
    defineAddon,
    getWaveAnalyser,
    IconButton,
    logger,
    notifications,
    Tooltip,
    usePlayer,
} from '@pulsesync/addon-sdk'
import type { AddonComponentProps } from '@pulsesync/addon-sdk'

import addonConfig from '../addon.config.mjs'
import { Character, type AudioLevels, type CharacterKind } from './components/Character'
import {
    clearSavedLayout,
    LAYOUT_EVENT,
    openQuickSettings,
    readSavedLayout,
    useTypedSettings,
    type Layout,
} from './components/Settings'
import { settings } from './settings'
import './index.css'

const EMPTY_LEVELS: AudioLevels = {
    energy: 0,
    bass: 0,
    mid: 0,
    treble: 0,
    beat: 0,
    playing: false,
}

/** Берём готовый цвет обложки, который уже посчитал хост. */
function pickCoverColor(colors: unknown): string | null {
    if (!colors || typeof colors !== 'object') return null
    const source = colors as Record<string, unknown>
    for (const key of ['accent', 'average', 'miniPlayer', 'waveText']) {
        const value = source[key]
        if (typeof value !== 'string') continue
        const color = value.trim()
        if (/^(#[\da-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(color)) return color
    }
    return null
}

function useAudioLevels(api: AddonComponentProps['api'], playing: boolean): AudioLevels {
    const [levels, setLevels] = useState<AudioLevels>(EMPTY_LEVELS)

    useEffect(() => {
        let frame = 0
        let lastUpdate = 0
        let smoothed = 0
        let beat = 0
        let bins: Uint8Array | null = null
        let binCount = 0
        let analyserBroken = false

        const average = (data: Uint8Array, from: number, to: number) => {
            const end = Math.min(to, data.length)
            const start = Math.min(from, end)
            if (end <= start) return 0
            let sum = 0
            for (let i = start; i < end; i += 1) sum += data[i] ?? 0
            return sum / (end - start) / 255
        }

        const tick = (time: number) => {
            frame = requestAnimationFrame(tick)
            if (api.signal.aborted || time - lastUpdate < 33) return
            lastUpdate = time

            let energy = 0
            let bass = 0
            let mid = 0
            let treble = 0

            let analyser = null
            if (playing && !analyserBroken) {
                try {
                    analyser = getWaveAnalyser()
                } catch (error) {
                    analyserBroken = true
                    logger.warn('Анализатор звука недоступен', error)
                }
            }
            if (analyser?.isAvailable()) {
                try {
                    if (!bins || binCount !== analyser.frequencyBinCount) {
                        binCount = analyser.frequencyBinCount
                        bins = new Uint8Array(binCount)
                    }
                    analyser.getByteFrequencyData(bins)
                    bass = average(bins, 1, 12)
                    mid = average(bins, 12, 64)
                    treble = average(bins, 64, 160)
                    energy = bass * 0.5 + mid * 0.35 + treble * 0.15
                } catch (error) {
                    analyserBroken = true
                    logger.warn('Анализатор звука недоступен', error)
                }
            }

            if (!playing) {
                energy = 0.04 + Math.sin(time / 520) * 0.02
                bass = 0.03
                mid = 0.03
                treble = 0.02
            }

            smoothed = smoothed * 0.82 + energy * 0.18
            beat *= 0.88
            if (playing && bass > 0.16 && bass > smoothed * 1.3) beat = 1

            setLevels({
                energy: Math.min(1, energy),
                bass: Math.min(1, bass),
                mid: Math.min(1, mid),
                treble: Math.min(1, treble),
                beat,
                playing,
            })
        }

        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [api, playing])

    return levels
}

function CharactersOverlay({ api }: AddonComponentProps) {
    const typed = useTypedSettings(api)
    const player = usePlayer()
    const levels = useAudioLevels(api, player?.isPlaying ?? false)
    const [saved, setSaved] = useState<Partial<Layout> | null>(null)
    const typedSignature = JSON.stringify(typed)
    const baselineSignature = useRef<string | null>(null)

    useEffect(() => {
        let alive = true
        void readSavedLayout().then(layout => {
            if (alive && layout) setSaved(layout)
        })

        const onLayout = (event: Event) => {
            setSaved((event as CustomEvent<Layout>).detail)
        }
        window.addEventListener(LAYOUT_EVENT, onLayout)

        return () => {
            alive = false
            window.removeEventListener(LAYOUT_EVENT, onLayout)
        }
    }, [])

    // Если пользователь изменил настройки в PulseSync, быстрые настройки больше не перекрывают их.
    useEffect(() => {
        if (baselineSignature.current === null) {
            baselineSignature.current = typedSignature
            return
        }
        if (baselineSignature.current !== typedSignature) {
            baselineSignature.current = typedSignature
            setSaved(null)
            void clearSavedLayout()
        }
    }, [typedSignature])

    if (!typed.enabled) return null

    const layout: Layout = {
        positionX: saved?.positionX ?? typed.positionX,
        positionY: saved?.positionY ?? typed.positionY,
        scale: saved?.scale ?? typed.scale,
        intensity: saved?.intensity ?? typed.intensity,
        characterType: saved?.characterType ?? typed.characterType,
        useCoverColor: saved?.useCoverColor ?? typed.useCoverColor,
        whiteFlash: saved?.whiteFlash ?? typed.whiteFlash,
    }

    const coverColor = layout.useCoverColor ? pickCoverColor(player?.track?.derivedColors) : null

    const kinds: CharacterKind[] = layout.characterType === 'all'
        ? [
            'cat',
            'robot',
            'dino',
            'claude',
            'among',
            'creeper',
            'ghost',
            'panda',
            'duck',
            'penguin',
            'bee',
            'mushroom',
            'rocker',
        ]
        : [layout.characterType]

    const boosted: AudioLevels = {
        ...levels,
        energy: Math.min(1, levels.energy * (layout.intensity / 70)),
        bass: Math.min(1, levels.bass * (layout.intensity / 70)),
        mid: Math.min(1, levels.mid * (layout.intensity / 70)),
        treble: Math.min(1, levels.treble * (layout.intensity / 70)),
    }

    return (
        <div
            className="as-root"
            style={{
                left: `${layout.positionX}%`,
                top: `${layout.positionY}%`,
                '--as-scale': layout.scale / 100,
            } as CSSProperties}
        >
            <div className="as-stage">
                {kinds.map((kind, index) => (
                    <Character key={kind} kind={kind} levels={boosted} index={index} accentColor={coverColor} whiteFlash={layout.whiteFlash} />
                ))}
            </div>
        </div>
    )
}

function QuickSettingsButton({ api }: AddonComponentProps) {
    const typed = useTypedSettings(api)
    if (!typed.enabled) return null

    const onSettings = async () => {
        try {
            await openQuickSettings({
                positionX: typed.positionX,
                positionY: typed.positionY,
                scale: typed.scale,
                intensity: typed.intensity,
                characterType: typed.characterType,
                useCoverColor: typed.useCoverColor,
                whiteFlash: typed.whiteFlash,
            })
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') return
            api.logger.error('Не удалось открыть настройки персонажей', error)
            void notifications.error(`Не удалось открыть настройки: ${error instanceof Error ? error.message : String(error)}`)
        }
    }

    return (
        <Tooltip content="Настроить персонажей">
            <IconButton icon="settings" label="Настроить персонажей" variant="text" onClick={onSettings} />
        </Tooltip>
    )
}

export default defineAddon({
    id: addonConfig.id,
    name: addonConfig.name,
    settings,
    slots: {
        playerBarButton: QuickSettingsButton,
    },
    mounts: [
        {
            target: () => document.body,
            component: CharactersOverlay,
        },
    ],
    start(api) {
        api.logger.info('Animated Characters запущен', api.addon.id)
    },
})
