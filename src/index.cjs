'use strict';

const { ApickError, request, pollUntilDone } = require('./client.cjs');

const OPS = {
	chat: { path: "/rest/llm/chat", method: "POST" },
	listModels: { path: "/rest/llm/models", method: "POST" },
};

/** LLM 채팅 호출 */
function chat(input, options) {
	return request(OPS.chat, input, options);
}

/** LLM 모델 목록·가격·컨텍스트 조회 */
function listModels(input, options) {
	return request(OPS.listModels, input, options);
}

function createClient(defaults) {
	const base = defaults || {};
	function bind(fn) { return function (input, options) { return fn(input, Object.assign({}, base, options)); }; }
	return {
		chat: bind(chat),
		listModels: bind(listModels),
	};
}

module.exports = chat;
module.exports.default = chat;
Object.assign(module.exports, { chat, listModels, createClient, ApickError });
