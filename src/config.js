export const DEFAULT_PORT = 26000

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the Smaart computer',
			width: 8,
			default: '',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'port',
			label: 'Port',
			description: 'Shown in the API settings in Smaart',
			width: 4,
			default: DEFAULT_PORT,
			min: 1,
			max: 65535,
		},
		{
			type: 'secret-text',
			id: 'password',
			label: 'Password',
			description: 'Leave empty if the Smaart API has no password',
			width: 6,
		},
	]
}
