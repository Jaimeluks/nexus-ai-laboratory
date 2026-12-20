/* NEXUS Task Manager v0.9.0 — bounded local task queue */
(() => {
  "use strict";
  const MAX_HISTORY = 50;
  const MAX_PENDING = 20;
  const tasks = [];
  const listeners = new Set();
  let running = false;

  function snapshot() { return tasks.map(item => ({ ...item })); }
  function notify() {
    const state = snapshot();
    listeners.forEach(fn => { try { fn(state); } catch (error) { console.error(error); } });
  }
  function trim() {
    while (tasks.length > MAX_HISTORY) {
      const index = tasks.findIndex(item => item.status !== "queued" && item.status !== "running");
      if (index < 0) break;
      tasks.splice(index, 1);
    }
  }
  function enqueue(label, runner) {
    const name = String(label ?? "").trim();
    if (!name || name.length > 80) throw Error("A tarefa precisa ter um nome de até 80 caracteres.");
    if (typeof runner !== "function") throw Error("A tarefa precisa fornecer uma função de execução.");
    if (tasks.filter(item => item.status === "queued").length >= MAX_PENDING) throw Error("A fila atingiu o limite de 20 tarefas pendentes.");
    const item = {
      id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
      label: name, status: "queued", createdAt: new Date().toISOString(),
      startedAt: null, finishedAt: null, error: null
    };
    Object.defineProperty(item, "_runner", { value: runner, enumerable: false });
    tasks.unshift(item);
    trim(); notify(); processQueue();
    return item.id;
  }
  async function processQueue() {
    if (running) return;
    const next = [...tasks].reverse().find(item => item.status === "queued");
    if (!next) return;
    running = true;
    next.status = "running"; next.startedAt = new Date().toISOString(); notify();
    try {
      await Promise.resolve().then(() => next._runner());
      next.status = "completed";
    } catch (error) {
      next.status = "failed";
      next.error = String(error?.message || error || "Falha desconhecida").slice(0, 300);
    } finally {
      next.finishedAt = new Date().toISOString();
      running = false; trim(); notify();
      Promise.resolve().then(processQueue);
    }
  }
  function cancel(id) {
    const item = tasks.find(task => task.id === id);
    if (!item || item.status !== "queued") return false;
    item.status = "cancelled"; item.finishedAt = new Date().toISOString();
    notify(); return true;
  }
  function clearFinished() {
    for (let i = tasks.length - 1; i >= 0; i--) {
      if (["completed", "failed", "cancelled"].includes(tasks[i].status)) tasks.splice(i, 1);
    }
    notify(); return true;
  }
  window.NexusTaskManager = Object.freeze({
    enqueue, cancel, all: snapshot, subscribe(fn) { if (typeof fn !== "function") return () => {}; listeners.add(fn); return () => listeners.delete(fn); },
    clearFinished, isRunning: () => running, limits: Object.freeze({ history: MAX_HISTORY, pending: MAX_PENDING })
  });
})();