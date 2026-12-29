const IN_OUT = [
	{ id: '+', label: 'In' },
	{ id: '-', label: 'Out' },
]
const UP_DOWN = [
	{ id: 'up', label: 'Up' },
	{ id: 'down', label: 'Down' },
]
const LEFT_RIGHT = [
	{ id: 'left', label: 'Left' },
	{ id: 'right', label: 'Right' },
]
const FORWARD_BACKWARD = [
	{ id: 'forward', label: 'Forward' },
	{ id: 'backward', label: 'Backward' },
]
const ZOOM_PRESETS = [
	{ id: '5', label: 'Default zoom' },
	...[1, 2, 3, 4].map((n) => ({ id: String(n), label: `Zoom ${n}` })),
]
const VIEW_PRESETS = [
	{ id: 'S', label: 'Spectrum' },
	{ id: 'T', label: 'Transfer' },
	...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: String(n), label: `User View ${n}` })),
	{ id: '0', label: 'Multi-Spectrum' },
]
const BARS = [
	{ id: 'O', label: 'Control' },
	{ id: 'U', label: 'Command' },
	{ id: 'B', label: 'Data' },
]

const dropdown = (id, label, choices) => [{ type: 'dropdown', id, label, default: choices[0].id, choices }]
const direction = (choices) => dropdown('selectedDirection', 'Direction', choices)

/** Actions that press one of Smaart's keyboard shortcuts */
const KEY_ACTIONS = {
	zoomX: ['Zoom X Axis', direction(IN_OUT), (o) => `option + command${o.selectedDirection}`],
	zoomY: ['Zoom Y Axis', direction(IN_OUT), (o) => o.selectedDirection],
	zoomXY: ['Zoom X and Y Axis', direction(IN_OUT), (o) => `command${o.selectedDirection}`],
	setZoomPreset: ['Set Zoom Preset', dropdown('zoomPreset', 'Preset', ZOOM_PRESETS), (o) => `option + ${o.zoomPreset}`],
	arrowKeys: [
		'Send Arrow Keys',
		direction([...UP_DOWN, ...LEFT_RIGHT]),
		(o) => `cursor ${o.selectedDirection}`,
		'Smaart must be the active window',
	],
	cycleZOrder: [
		'Cycle Z Order',
		direction(FORWARD_BACKWARD),
		(o) => (o.selectedDirection === 'backward' ? 'shift + Z' : 'Z'),
	],
	hideTrace: ['Hide Trace', [], 'H'],
	hideAllTraces: ['Hide All Traces', [], 'shift + command + H'],
	togglePeakHold: ['Toggle Peak Hold', [], 'P'],
	toggleInputMeters: ['Toggle Input Meters', [], 'shift + E'],
	toggleInputMeterOrientation: ['Toggle Input Meter Orientation', [], 'shift + option + E'],
	RealTimeMode: ['Real-Time Mode', [], 'R'],
	ImpulseMode: ['Impulse Mode', [], 'I'],
	SPLMode: ['SPL Mode', [], 'option + H'],
	toggleMeters: ['Toggle SPL Meters', [], 'E'],
	selectViewPreset: ['Select View Preset', dropdown('viewPreset', 'Preset', VIEW_PRESETS), (o) => String(o.viewPreset)],
	moveFrontTrace: ['Top Trace Y Offset', direction(UP_DOWN), (o) => `command + cursor ${o.selectedDirection}`],
	clearTraceOffset: ['Clear Top Trace Y Offset', [], 'Y'],
	clearAllTraceOffset: ['Clear All Y Offsets', [], 'command + Y'],
	toggleBar: ['Toggle Bar', dropdown('selectedBar', 'Bar', BARS), (o) => o.selectedBar],
	lockCursorToPeak: ['Lock Cursor To Peak', [], 'command + P'],
	clearLockedCursor: ['Clear Locked Cursor', [], 'command + X'],
	moveLockedCursor: ['Move Locked Cursor', direction(LEFT_RIGHT), (o) => `command + cursor ${o.selectedDirection}`],
	cyclePlot: ['Cycle Preferred Plot', [], 'M'],
}

/** @param {import('./main.js').default} self */
export function getActions(self) {
	const simple = (name, run) => ({ name, options: [], callback: () => self.smaart && run(self.smaart) })

	const actions = {
		resetAvg: simple('Reset Average', (smaart) => smaart.resetAverages()),
		startGenerator: simple('Start signal generator', (smaart) => smaart.setGenerator(true)),
		stopGenerator: simple('Stop signal generator', (smaart) => smaart.setGenerator(false)),
		setGeneratorLevel: {
			name: 'Set Generator Level',
			options: [{ type: 'number', id: 'level', label: 'Level (dB FS)', default: 0, min: -200, max: 0 }],
			callback: ({ options }) => self.smaart?.setGeneratorLevel(Number(options.level)),
		},
		startTrackingAll: simple('Start delay tracking for current tab', (smaart) => smaart.setDelayTracking(true)),
		stopTrackingAll: simple('Stop delay tracking for current tab', (smaart) => smaart.setDelayTracking(false)),
	}
	for (const [id, [name, options, key, description]] of Object.entries(KEY_ACTIONS))
		actions[id] = {
			name,
			description,
			options,
			callback: ({ options }) => self.smaart?.pressKey(typeof key === 'function' ? key(options) : key),
		}
	return actions
}
