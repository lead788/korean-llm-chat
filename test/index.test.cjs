'use strict';

const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const lib = require('../src/index.cjs');

function serve(handler) {
	return new Promise(function (resolve) {
		const seen = [];
		const server = http.createServer(function (req, res) {
			let body = "";
			req.on("data", function (c) { body += c; });
			req.on("end", function () { seen.push({ method: req.method, url: req.url, auth: req.headers.authorization, body: body ? JSON.parse(body) : null }); handler(req, res, seen.length); });
		});
		server.listen(0, "127.0.0.1", function () { resolve({ server: server, seen: seen, base: "http://127.0.0.1:" + server.address().port }); });
	});
}
function ok(res) { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ data: { success: 1 }, api: { success: true, cost: 1 } })); }

test("chat 은(는) 인증 헤더와 경로로 호출한다", async function () {
	const s = await serve(function (req, res) { ok(res); });
	try {
		const result = await lib.chat({"model":"sample-model"}, { apiKey: "KEY", baseUrl: s.base });
		assert.strictEqual(result.api.success, true);
		assert.strictEqual(s.seen[0].method, "POST");
		assert.strictEqual(s.seen[0].url, "/rest/llm/chat");
		assert.strictEqual(s.seen[0].auth, "Bearer KEY");
		assert.deepStrictEqual(s.seen[0].body, {"model":"sample-model"});
	} finally { s.server.close(); }
});

test("listModels 은(는) 인증 헤더와 경로로 호출한다", async function () {
	const s = await serve(function (req, res) { ok(res); });
	try {
		const result = await lib.listModels({}, { apiKey: "KEY", baseUrl: s.base });
		assert.strictEqual(result.api.success, true);
		assert.strictEqual(s.seen[0].method, "POST");
		assert.strictEqual(s.seen[0].url, "/rest/llm/models");
		assert.strictEqual(s.seen[0].auth, "Bearer KEY");
		assert.deepStrictEqual(s.seen[0].body, {});
	} finally { s.server.close(); }
});

test("test 옵션은 /test 경로를 호출한다", async function () {
	const s = await serve(function (req, res) { ok(res); });
	try {
		await lib.chat({"model":"sample-model"}, { apiKey: "KEY", baseUrl: s.base, test: true });
		assert.ok(s.seen[0].url.endsWith("/test"));
	} finally { s.server.close(); }
});

test("오류 응답은 ApickError 로 던진다", async function () {
	const s = await serve(function (req, res) { res.statusCode = 400; res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ data: { success: 0, error: "입력 오류", error_code: "BAD_INPUT" }, api: { success: true, cost: 0 } })); });
	try {
		await assert.rejects(lib.chat({"model":"sample-model"}, { apiKey: "KEY", baseUrl: s.base }), function (e) { return e instanceof lib.ApickError && e.code === "BAD_INPUT" && e.status === 400; });
	} finally { s.server.close(); }
});

test("인증키가 없으면 호출 전에 실패한다", async function () {
	const saved = process.env.APICK_API_KEY; delete process.env.APICK_API_KEY;
	try {
		await assert.rejects(lib.chat({"model":"sample-model"}, { baseUrl: "http://127.0.0.1:1" }), function (e) { return e.code === "API_KEY_MISSING"; });
	} finally { if (saved) process.env.APICK_API_KEY = saved; }
});
