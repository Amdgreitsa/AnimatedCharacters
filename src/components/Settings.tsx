import { useEffect, useState } from 'react'

import { notifications, openModal, storage } from '@pulsesync/addon-sdk'
import type { AddonApi } from '@pulsesync/addon-sdk'

export type Layout = {
    positionX: number
    positionY: number
    scale: number
    characterType:
        | 'all'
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
    intensity: number
    useCoverColor: boolean
    whiteFlash: boolean
}

export type TypedSettings = Layout & { enabled: boolean }

export const LAYOUT_EVENT = 'animated-characters:layout'
const STORAGE_KEY = 'layout'

const CHARACTER_TYPES: Layout['characterType'][] = [
    'all',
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

const isNumber = (value: unknown, min: number, max: number): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max

const unwrap = (value: unknown): unknown => {
    if (value && typeof value === 'object' && 'value' in value) {
        return (value as { value: unknown }).value
    }
    return value
}

export function normalizeLayout(value: unknown): Partial<Layout> | null {
    if (!value || typeof value !== 'object') return null
    const raw = value as Record<string, unknown>
    const layout: Partial<Layout> = {}
    if (isNumber(raw.positionX, 0, 100)) layout.positionX = raw.positionX
    if (isNumber(raw.positionY, 0, 100)) layout.positionY = raw.positionY
    if (isNumber(raw.scale, 50, 200)) layout.scale = raw.scale
    if (isNumber(raw.intensity, 0, 100)) layout.intensity = raw.intensity
    if (typeof raw.useCoverColor === 'boolean') layout.useCoverColor = raw.useCoverColor
    if (typeof raw.whiteFlash === 'boolean') layout.whiteFlash = raw.whiteFlash
    if (CHARACTER_TYPES.includes(raw.characterType as Layout['characterType'])) {
        layout.characterType = raw.characterType as Layout['characterType']
    }
    return Object.keys(layout).length ? layout : null
}

/** Читает настройки напрямую из клиента — работает даже без onChange. */
export function readTypedSettings(api: AddonApi): TypedSettings {
    let raw: Record<string, unknown> = {}
    try {
        raw = api.settings.getCurrent() as Record<string, unknown>
    } catch {
        raw = {}
    }
    const value = (key: string) => unwrap(raw[key])

    const characterType = value('characterType')
    const positionX = value('positionX')
    const positionY = value('positionY')
    const scale = value('scale')
    const intensity = value('intensity')
    const useCoverColor = value('useCoverColor')
    const whiteFlash = value('whiteFlash')

    return {
        enabled: value('enabled') !== false,
        positionX: isNumber(positionX, 0, 100) ? positionX : 50,
        positionY: isNumber(positionY, 0, 100) ? positionY : 72,
        scale: isNumber(scale, 50, 200) ? scale : 100,
        intensity: isNumber(intensity, 0, 100) ? intensity : 70,
        characterType: CHARACTER_TYPES.includes(characterType as Layout['characterType'])
            ? characterType as Layout['characterType']
            : 'all',
        useCoverColor: useCoverColor === true,
        whiteFlash: whiteFlash !== false,
    }
}

export function useTypedSettings(api: AddonApi): TypedSettings {
    const [current, setCurrent] = useState<TypedSettings>(() => readTypedSettings(api))

    useEffect(() => {
        const read = () => setCurrent(readTypedSettings(api))
        read()
        return api.setInterval(read, 500)
    }, [api])

    return current
}

export async function readSavedLayout(): Promise<Partial<Layout> | null> {
    try {
        return normalizeLayout(await storage.get(STORAGE_KEY))
    } catch {
        return null
    }
}

export async function clearSavedLayout() {
    try {
        await storage.remove(STORAGE_KEY)
    } catch {
        // Хранилище может быть недоступно в старой версии мода — игнорируем.
    }
}

export function publishLayout(layout: Layout) {
    window.dispatchEvent(new CustomEvent<Layout>(LAYOUT_EVENT, { detail: layout }))
}

type QuickSettingsModalProps = {
    initial: Layout
    onApply: (layout: Layout) => Promise<void> | void
    onCancel: () => void
}

function QuickSettingsModal({ initial, onApply, onCancel }: QuickSettingsModalProps) {
    const [draft, setDraft] = useState<Layout>(initial)
    const [busy, setBusy] = useState(false)

    const update = <K extends keyof Layout>(key: K, value: Layout[K]) => {
        setDraft(previous => ({ ...previous, [key]: value }))
    }

    const apply = async () => {
        setBusy(true)
        try {
            await onApply(draft)
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="as-modal">
            <h3 className="as-modal__title">Настройки персонажей</h3>
            <p className="as-modal__hint">Положение, размер, персонаж и реакция под музыку. Настройки сохраняются отдельно от системных.</p>

            <label className="as-modal__field" title="Положение сцены по ширине экрана: 0 — левый край, 100 — правый край">
                <span className="as-modal__label">Горизонтально <b>{draft.positionX}%</b></span>
                <input type="range" min={0} max={100} step={1} value={draft.positionX}
                    onChange={event => update('positionX', Number(event.target.value))} />
            </label>

            <label className="as-modal__field" title="Положение сцены по высоте экрана: 0 — верх, 100 — низ">
                <span className="as-modal__label">Вертикально <b>{draft.positionY}%</b></span>
                <input type="range" min={0} max={100} step={1} value={draft.positionY}
                    onChange={event => update('positionY', Number(event.target.value))} />
            </label>

            <label className="as-modal__field" title="Масштаб персонажей относительно размера по умолчанию">
                <span className="as-modal__label">Размер <b>{draft.scale}%</b></span>
                <input type="range" min={50} max={200} step={5} value={draft.scale}
                    onChange={event => update('scale', Number(event.target.value))} />
            </label>

            <label className="as-modal__field" title="Сила реакции на громкость, бас и удары">
                <span className="as-modal__label">Энергичность <b>{draft.intensity}%</b></span>
                <input type="range" min={0} max={100} step={5} value={draft.intensity}
                    onChange={event => update('intensity', Number(event.target.value))} />
            </label>

            <label className="as-modal__check" title="Красить персонажей и свечение в акцентный цвет обложки трека">
                <input type="checkbox" checked={draft.useCoverColor}
                    onChange={event => update('useCoverColor', event.target.checked)} />
                Красить в цвет обложки
            </label>

            <label className="as-modal__check" title="Белый проблеск поверх цветного свечения на громких моментах">
                <input type="checkbox" checked={draft.whiteFlash}
                    onChange={event => update('whiteFlash', event.target.checked)} />
                Белая вспышка
            </label>

            <label className="as-modal__field" title="Все персонажи сразу или один выбранный">
                <span className="as-modal__label">Персонаж</span>
                <select value={draft.characterType}
                    onChange={event => update('characterType', event.target.value as Layout['characterType'])}>
                    <option value="all">Все</option>
                    <option value="cat">Кот</option>
                    <option value="robot">Робот</option>
                    <option value="dino">Динозавр</option>
                    <option value="claude">Claude Code</option>
                    <option value="among">Among Us</option>
                    <option value="creeper">Крипер</option>
                    <option value="ghost">Призрак</option>
                    <option value="panda">Панда</option>
                    <option value="duck">Утка</option>
                    <option value="penguin">Пингвин</option>
                    <option value="bee">Пчела</option>
                    <option value="mushroom">Гриб</option>
                    <option value="rocker">Рокер</option>
                </select>
            </label>

            <div className="as-modal__actions">
                <button type="button" className="as-modal__button" onClick={onCancel}>Отмена</button>
                <button type="button" className="as-modal__button as-modal__button--primary" disabled={busy} onClick={() => void apply()}>
                    Применить
                </button>
            </div>
        </div>
    )
}

/**
 * Открывает собственную модалку на обычных React-элементах.
 * Не зависит от FormModal / showForm, которых может не быть в старом моде.
 */
export async function openQuickSettings(defaults: Layout) {
    const saved = await readSavedLayout()
    const current = { ...defaults, ...saved }

    await openModal(props => (
        <QuickSettingsModal
            initial={current}
            onCancel={() => props.controller.close(false)}
            onApply={async layout => {
                try {
                    await storage.set(STORAGE_KEY, layout)
                    if (!props.controller.signal.aborted) {
                        publishLayout(layout)
                        await notifications.info('Настройки персонажей сохранены')
                        props.controller.close(true)
                    }
                } catch (error) {
                    props.controller.fail(error)
                }
            }}
        />
    ))
}
