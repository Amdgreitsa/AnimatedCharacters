import { defineAddonSettings, SettingType } from '@pulsesync/addon-sdk'

export const settings = defineAddonSettings([
    {
        title: 'Персонажи',
        items: {
            enabled: {
                type: SettingType.BOOLEAN,
                name: 'Показывать персонажей',
                description: 'Включает и выключает отображение анимированных персонажей поверх интерфейса плеера.',
                default: true,
            },
            characterType: {
                type: SettingType.SELECT,
                name: 'Персонаж',
                description:
                    'Кого показывать: всех сразу (в одну строку перенесётся при нехватке места) или одного — кота, робота, динозавра, Claude Code, Among Us, крипера, призрака, панду, утку, пингвина, пчелу, гриб или рокера с гитарой.',
                default: 'all',
                options: [
                    { value: 'all', label: 'Все персонажи' },
                    { value: 'cat', label: 'Кот' },
                    { value: 'robot', label: 'Робот' },
                    { value: 'dino', label: 'Динозавр' },
                    { value: 'claude', label: 'Claude Code' },
                    { value: 'among', label: 'Among Us' },
                    { value: 'creeper', label: 'Крипер' },
                    { value: 'ghost', label: 'Призрак' },
                    { value: 'panda', label: 'Панда' },
                    { value: 'duck', label: 'Утка' },
                    { value: 'penguin', label: 'Пингвин' },
                    { value: 'bee', label: 'Пчела' },
                    { value: 'mushroom', label: 'Гриб' },
                    { value: 'rocker', label: 'Рокер' },
                ],
            },
            intensity: {
                type: SettingType.NUMBER,
                name: 'Энергичность',
                description: 'Насколько сильно персонажи прыгают, качаются и реагируют на громкость, бас и удары. 0 — почти спокойно, 100 — максимум движения.',
                default: 70,
                min: 0,
                max: 100,
                step: 5,
            },
            useCoverColor: {
                type: SettingType.BOOLEAN,
                name: 'Цвет обложки',
                description: 'Окрашивать персонажей и их свечение в акцентный цвет обложки текущего трека. Если выключить, у каждого персонажа остаётся свой цвет.',
                default: false,
            },
            whiteFlash: {
                type: SettingType.BOOLEAN,
                name: 'Белая вспышка',
                description: 'Добавлять белый проблеск поверх цветного свечения на громких моментах. Можно отключить, если вспышки мешают.',
                default: true,
            },
        },
    },
    {
        title: 'Расположение',
        items: {
            positionX: {
                type: SettingType.NUMBER,
                name: 'Горизонтально',
                description: 'Положение сцены по ширине экрана в процентах: 0 — левый край, 50 — центр, 100 — правый край.',
                default: 50,
                min: 0,
                max: 100,
                step: 1,
            },
            positionY: {
                type: SettingType.NUMBER,
                name: 'Вертикально',
                description: 'Положение сцены по высоте экрана в процентах: 0 — верх, 100 — низ.',
                default: 72,
                min: 0,
                max: 100,
                step: 1,
            },
            scale: {
                type: SettingType.NUMBER,
                name: 'Размер',
                description: 'Масштаб персонажей в процентах от размера по умолчанию (50% — вдвое меньше, 200% — вдвое больше).',
                default: 100,
                min: 50,
                max: 200,
                step: 5,
            },
        },
    },
])
