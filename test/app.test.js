const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("../src/app");

let server, base;
test.before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const json = (method, url, body) =>
  fetch(base + url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });

test("GET /health renvoie ok", async () => {
  const res = await fetch(base + "/health");
  assert.strictEqual(res.status, 200);
  assert.strictEqual((await res.json()).status, "ok");
});

test("création, modification et suppression d'une tâche", async () => {
  const created = await json("POST", "/api/tasks", {
    title: "Écrire le rapport",
  });
  assert.strictEqual(created.status, 201);
  const task = await created.json();

  const updated = await json("PUT", "/api/tasks/" + task.id, { done: true });
  assert.strictEqual((await updated.json()).done, true);

  const del = await json("DELETE", "/api/tasks/" + task.id);
  assert.strictEqual(del.status, 204);
});

test("titre vide refusé", async () => {
  const res = await json("POST", "/api/tasks", { title: "  " });
  assert.strictEqual(res.status, 400);
});

test("changement de statut", async () => {
  const task = await (await json("POST", "/api/tasks", { title: "T" })).json();
  assert.strictEqual(task.status, "todo");
  const res = await json("PUT", "/api/tasks/" + task.id, {
    status: "in_progress",
  });
  assert.strictEqual((await res.json()).status, "in_progress");
});

test("statut invalide refusé", async () => {
  const task = await (await json("POST", "/api/tasks", { title: "T2" })).json();
  const res = await json("PUT", "/api/tasks/" + task.id, {
    status: "nimporte",
  });
  assert.strictEqual(res.status, 400);
});
