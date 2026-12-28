// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the password moved to the secrets store, and the port was text
	(_context, { config, secrets }) => {
		const result = { updatedConfig: null, updatedSecrets: null, updatedActions: [], updatedFeedbacks: [] }
		if (!config) return result
		if (config.password !== undefined) {
			result.updatedSecrets = { ...secrets, password: secrets?.password || config.password }
			delete config.password
			result.updatedConfig = config
		}
		if (typeof config.port === 'string') {
			config.port = Number(config.port) || undefined
			result.updatedConfig = config
		}
		return result
	},
]
