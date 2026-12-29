import { InstanceBase, InstanceStatus } from '@companion-module/base'
import { getActions } from './actions.js'
import { getConfigFields } from './config.js'
import { Smaart } from './smaart.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class SmaartInstance extends InstanceBase {
	/** @type {Smaart | undefined} */
	smaart

	async init(config, _isFirstInit, secrets) {
		this.setActionDefinitions(getActions(this))
		await this.configUpdated(config, secrets)
	}

	async configUpdated(config, secrets) {
		await this.destroy()

		if (!config.host || !config.port) {
			this.updateStatus(InstanceStatus.BadConfig, 'Enter the address and port of the Smaart API')
			return
		}
		this.smaart = new Smaart(
			{ host: config.host, port: config.port, password: secrets?.password },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
		this.smaart.connect()
	}

	async destroy() {
		this.smaart?.destroy()
		this.smaart = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
