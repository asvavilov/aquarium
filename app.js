// FIXME разобраться со связкой и сохранять авторизационный токен
const MY_AUTH = `Bearer ${process.env.MY_AUTH}`;


const express = require('express')
const app = express()
const port = 80
app.use(express.json());
var net = require('net');

function isMe(auth)
{
	return auth === MY_AUTH;
}

// документация:
//

// TODO настройки и тестирование
// https://dialogs.yandex.ru/developer/skills/70c699f2-1481-4e97-88b1-86a9efa83e05/draft/test

// TODO разобраться с типами устройств, умениями и состояниями
//      выбрать что наиболее подойдет

// FIXME проверять везде где нужно авторизацию
//       разобраться с авторизацией
//       https://oauth.yandex.ru/
//       как проверять?
//       там какой-то токен, котрый был получен при авторизации oauth, надо его сохранить и токен для обновления тоже и см. как обновлять его


app.get('/v1.0/', (req, res) => {
	res.send('Hello World!')
})

app.get('/v1.0/user/devices', (req, res) => {
	if (!isMe(req.header('authorization')))
	{
		return;
	}

	const devices = {
		"request_id": req.header('x-request-id'),
		"payload": {
			"user_id": "asvavilov",
			"devices": [
				{
					"id": "aquarium",
					"name": "аквариум",
					"description": "аквариум с фильтром, аэрацией и подсветкой",
					"room": "зал",
					"type": "devices.types.switch",
					/*"custom_data": {
						"foo": 1,
						"bar": "two",
						"baz": false,
						"qux": [1, "two", false],
						"quux": {
							"quuz": {
								"corge": []
							}
						}
					},*/
					"capabilities": [
						/*{
							"type": "devices.capabilities.range",
							"retrievable": true,
							"parameters": {
								"instance": "brightness",
								"unit": "unit.percent",
								"range": {
									"min": 0,
									"max": 100,
									"precision": 30
								}
							}
						},
						{
							"type": "devices.capabilities.color_setting",
							"parameters": {
								"color_model": "hsv",
								"temperature_k": {
									"min": 2700,
									"max": 9000,
									"precision": 1
								},
								"color_scene": {
									"scenes": [
										{
											"id": "rest"
										},
										{
												"id": "sunset"
										},
										{
												"id": "night"
										}
									]
								}
							}
						},*/
						{
							"type": "devices.capabilities.on_off"
						}
					]
				}
			]
		}
	};
	//console.log(req)
	res.send(devices);
})

app.post('/v1.0/user/devices/query', (req, res) => {
	if (!isMe(req.header('authorization')))
	{
		return;
	}

	// FIXME в запросе приходят устройства, надо ответить ими же
	//       req.body

	var client = new net.Socket();
	client.on('data', function(data) { // 'data' is an event handler for the client socket, what the server sent
		const str = (data && data.toString()) || '';
		const isOn = Number(str?.[0]) > 1 || Number(str?.[2]) > 1;

		const devices = {
			"request_id": req.header('x-request-id'),
			"payload": {
				"devices": [
					{
						"id": "aquarium",
						/*"custom_data": {
							"foo": 1,
							"bar": "two",
							"baz": false,
							"qux": [1, "two", false],
							"quux": {
								"quuz": {
									"corge": []
								}
							}
						},*/
						"capabilities": [
							/*{
								"type": "devices.capabilities.color_setting",
								"state": {
									"instance": "hsv",
									"value": {
										"h": 255,
										"s": 50,
										"v": 100
									}
								}
							},*/
							{
								"type": "devices.capabilities.on_off",
								"state": {
									"instance": "on",
									"value": isOn
								}
							}
						]
					}
				]
			}
		};

		res.send(devices);

		client.destroy(); // Close the client socket completely
	});
	// FIXME ip
	client.connect(80, '192.168.1.55', function() {
		var bytesToSend = [0x2],//[0x1, 0x1, 0x1],//[0x1, 0x2, 0x5],
			hexVal = new Uint8Array(bytesToSend);
		client.write(hexVal)
	});

	//console.log(req)
})

app.post('/v1.0/user/devices/action', (req, res) => {
	if (!isMe(req.header('authorization')))
	{
		return;
	}

	// FIXME в запросе приходят устройства, надо ответить ими же
	const isOn = req.body.payload.devices[0].capabilities[0].state.value;

	var client = new net.Socket();
	client.on('data', function(data) { // 'data' is an event handler for the client socket, what the server sent
		const str = (data && data.toString()) || '';
		const isOn = Number(str?.[0]) > 1 || Number(str?.[2]) > 1;

		const devices = {
			"request_id": req.header('x-request-id'),
			"payload": {
				"devices": [
					{
						"id": "aquarium",
						/*"custom_data": {
							"foo": 1,
							"bar": "two",
							"baz": false,
							"qux": [1, "two", false],
							"quux": {
								"quuz": {
									"corge": []
								}
							}
						},*/
						"capabilities": [
							/*{
								"type": "devices.capabilities.color_setting",
								"state": {
									"instance": "hsv",
									"action_result": {
										"status": "ERROR",
										"error_code": "INVALID_ACTION",
										"error_message": "the human readable error message"
									}
								}
							},*/
							{
								"type": "devices.capabilities.on_off",
								"state": {
									"instance": "on",
									"action_result": {
										"status": "DONE"
									}
								}
							}
						]
					}
				]
			}
		};

		res.send(devices);

		client.destroy(); // Close the client socket completely
	});
	// FIXME ip
	client.connect(80, '192.168.1.55', function() {
		var bytesToSend = isOn ? [0x1, 0x2, 0x3] : [0x1, 0x1, 0x1],
			hexVal = new Uint8Array(bytesToSend);
		client.write(hexVal)
	});

	//console.log(req)
})

app.listen(port, () => {
	console.log(`Example app listening on port ${port}`)
})
