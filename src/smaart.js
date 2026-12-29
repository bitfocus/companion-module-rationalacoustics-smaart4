import { InstanceStatus } from '@companion-module/base'

const RECONNECT_DELAY = 10_000

/** Client for version 4 of the Smaart API */
export class Smaart {
	#options
	#events
	#socket
	#timer

	/**
	 * @param {{ host: string, port: number, password?: string }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor(options, events) {
		this.#options = options
		this.#events = events
	}

	connect() {
		this.destroy()
		this.#events.onStatus(InstanceStatus.Connecting)

		const { host, port } = this.#options
		let socket
		try {
			socket = new WebSocket(`ws://${host}:${port}/api/v4/`)
		} catch (err) {
			this.#events.onStatus(InstanceStatus.BadConfig, err.message)
			return
		}
		this.#socket = socket

		const on = (type, handler) =>
			socket.addEventListener(type, (event) => {
				if (this.#socket === socket) handler(event)
			})
		on('open', () => {
			this.#events.onStatus(InstanceStatus.Ok)
			this.#send({ sequenceNumber: 1, action: 'get' })
		})
		on('message', ({ data }) => this.#receive(data))
		on('close', () => {
			this.#socket = undefined
			this.#events.onStatus(InstanceStatus.ConnectionFailure, 'Not connected to Smaart')
			this.#timer = setTimeout(() => this.connect(), RECONNECT_DELAY)
		})
	}

	destroy() {
		clearTimeout(this.#timer)
		const socket = this.#socket
		this.#socket = undefined
		socket?.close()
	}

	resetAverages() {
		this.#set(10, 'activeMeasurements', { runningAverage: 0 })
	}

	setGenerator(active) {
		this.#set(13, 'signalGenerator', { active })
	}

	setGeneratorLevel(gain) {
		this.#set(14, 'signalGenerator', { gain })
	}

	setDelayTracking(trackingDelay) {
		this.#set(15, { measurementName: 'allTransferFunctionMeasurements' }, { trackingDelay })
	}

	pressKey(keypress) {
		this.#send({ sequenceNumber: 16, action: 'issueCommand', properties: [{ keypress }] })
	}

	#set(sequenceNumber, target, properties) {
		this.#send({ sequenceNumber, action: 'set', target, properties: [properties] })
	}

	#send(message) {
		if (this.#socket?.readyState !== WebSocket.OPEN) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#socket.send(JSON.stringify(message))
	}

	#receive(data) {
		let message
		try {
			message = JSON.parse(data)
		} catch {
			this.#events.onLog('debug', `Unexpected message: ${data}`)
			return
		}
		const { sequenceNumber, response } = message ?? {}
		if (response?.error !== undefined) {
			// Smaart spells this "incorect password"
			if (/password/i.test(response.error)) this.#retryLogin()
			else this.#events.onLog('warn', `Smaart reported: ${response.error}`)
		} else if (sequenceNumber === 1 && response?.authenticationRequired) {
			this.#send({ action: 'set', properties: [{ password: this.#options.password ?? '' }] })
		}
	}

	#retryLogin() {
		this.destroy()
		this.#events.onStatus(InstanceStatus.AuthenticationFailure, 'Wrong password')
		this.#timer = setTimeout(() => this.connect(), RECONNECT_DELAY)
	}
}
