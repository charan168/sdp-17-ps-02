const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { once } = require('node:events');
const { randomUUID } = require('node:crypto');
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = randomUUID();
const app = require('../server');
let io, server, url, owner, other, id, project;
const dbName = 'flowpilot_test_' + randomUUID().replaceAll('-', '');
async function call(user, path, method = 'GET', body, status = 200) {
	const r = await fetch(url + path, {
		method,
		headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + user?.token },
		body: JSON.stringify(body),
	});
	const data = await r.json();
	assert.equal(r.status, status, method + ' ' + path + ' ' + (data.message || r.status));
	return data;
}
before(async () => {
	await mongoose.connect('mongodb://127.0.0.1:27017/' + dbName);
	server = app.listen(0, '127.0.0.1');
	io = require('../live')(server, app);
	await once(server, 'listening');
	url = 'http://127.0.0.1:' + server.address().port;
	const register = (username) =>
		call(
			null,
			'/auth/register',
			'POST',
			{ username, email: username + '@example.com', password: randomUUID() },
			201,
		);
	owner = await register('pilot');
	other = await register('member');
});
after(async () => {
	io?.close();
	server?.close();
	if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
	await mongoose.disconnect();
});
test('health reports a connected database', async () => {
	assert.deepEqual(await call(null, '/api/health'), { status: 'ok' });
});
test('personal task, dates, checklist, updates, all moves, delete', async () => {
	const task = await call(
		owner,
		'/task/add',
		'POST',
		{ task: 'QA', priority: 'Urgent', due: '2027-01-01', subtasks: [{ text: 'Ship', done: true }] },
		201,
	);
	assert.equal(task.subtasks[0].done, true);
	assert.equal(task.priority, 'Urgent');
	const path = '/task/' + task._id;
	for (const from of ['todo', 'doing', 'backlog', 'done']) {
		for (const to of ['todo', 'doing', 'backlog', 'done']) {
			await call(owner, path, 'PUT', { status: from });
			await call(owner, path, 'PUT', { status: to });
			assert.equal((await call(owner, '/task/tasks'))[0].status, to);
		}
	}
	await call(owner, path, 'PUT', { status: 'other' }, 400);
	await call(owner, '/task/edit/' + task._id, 'PUT', { task: 'Revised', version: 0 }, 409);
	await call(owner, '/task/edit/' + task._id, 'PUT', { task: 'Revised', label: 'Design' });
	assert.equal((await call(owner, '/task/tasks'))[0].label, 'Design');
	assert.deepEqual(await call(other, '/task/tasks'), []);
	await call(owner, path, 'DELETE');
	assert.deepEqual(await call(owner, '/task/tasks'), []);
});
test('project board remains separate from Personal', async () => {
	project = (await call(owner, '/task/projects', 'POST', { name: 'Release' }, 201))._id;
	const q = '?project=' + project;
	id = (await call(owner, '/task/add' + q, 'POST', { task: 'Test launch', status: 'doing' }, 201))
		._id;
	assert.deepEqual(await call(owner, '/task/tasks'), []);
	assert.equal((await call(owner, '/task/tasks' + q))[0]._id, id);
	assert.deepEqual(await call(other, '/task/projects'), []);
});
test('team membership, assignment, live notification and comments', { timeout: 8000 }, async () => {
	const client = require('../../client/node_modules/socket.io-client').io(url, {
		auth: { token: other.token },
	});
	try {
		await once(client, 'connect');
		const added = once(client, 'projects');
		await call(owner, '/task/projects/' + project + '/members', 'POST', { email: other.email });
		await added;
		const q = '?project=' + project;
		assert.equal((await call(other, '/task/tasks' + q))[0]._id, id);
		const changed = once(client, 'tasks');
		await call(owner, '/task/edit/' + id + q, 'PUT', { task: 'Review launch', assignee: other.id });
		assert.deepEqual(await changed, [project]);
		const task = await call(other, '/task/comment/' + id + q, 'POST', { text: 'Reviewed' });
		assert.equal(task.assignee, other.id);
		assert.equal(task.comments[0].by, other.username);
		await call(other, '/task/' + id + q, 'PUT', { status: 'done' });
		assert.equal((await call(owner, '/task/tasks' + q))[0].status, 'done');
	} finally {
		client.disconnect();
	}
});
test('demo workspace is seeded and every demo record has an expiry', async () => {
	const demo = await call(null, '/auth/demo', 'POST', {}, 201);
	const projects = await call(demo, '/task/projects');
	assert.equal(projects.length, 1);
	assert.ok(projects[0].expiresAt);
	const q = '?project=' + demo.project;
	const tasks = await call(demo, '/task/tasks' + q);
	assert.equal(tasks.length, 8);
	assert.ok(tasks.every((t) => t.expiresAt));
	const added = await call(demo, '/task/add' + q, 'POST', { task: 'Demo card' }, 201);
	assert.ok(added.expiresAt);
});
test('timeline stores valid ranges and rejects inverted dates', async () => {
	const task = await call(
		owner,
		'/task/add',
		'POST',
		{ task: 'Schedule review', start: '2027-02-26', due: '2027-03-02' },
		201,
	);
	assert.equal(task.start, '2027-02-26');
	const path = '/task/edit/' + task._id;
	await call(owner, path, 'PUT', { task: task.task, start: '2027-03-03' }, 400);
	await call(owner, path, 'PUT', { task: task.task, start: '2027-02-27', due: '2027-03-04' });
	const saved = (await call(owner, '/task/tasks')).find((t) => t._id === task._id);
	assert.equal(saved.start, '2027-02-27');
	assert.equal(saved.due, '2027-03-04');
	await call(owner, '/task/' + task._id, 'DELETE');
});
