import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpgradeScripts } from '../src/upgrades.js'

test('the password moves to the secrets and the port becomes a number', () => {
	const upgrade = (config) =>
		UpgradeScripts[0]({ currentConfig: {} }, { config, secrets: null, actions: [], feedbacks: [] })
	const { updatedConfig, updatedSecrets } = upgrade({ host: 'foh', port: '26000', password: 'pw' })
	assert.deepEqual(updatedConfig, { host: 'foh', port: 26000 })
	assert.deepEqual(updatedSecrets, { password: 'pw' })
	assert.equal(upgrade(updatedConfig).updatedConfig, null)
})
