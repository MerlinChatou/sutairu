// test/toast.test.js
//
// lib/Toast.js in a happy-dom page: duration, timer, pause, close, events and init().

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { page, setHidden, recordEvents, same } from "./dom.js";
import Toast from "../lib/Toast.js";

const TOAST = `<div class="toast"><div><p class="title">Saved</p></div><button class="btn-close" aria-label="Close"></button></div>`;

const timers = (t) => t.mock.timers.enable({ apis: ["setTimeout", "Date"] });

/** Lets the promise callbacks run (close() removes the toast in one) */
const flush = () => new Promise((done) => setImmediate(done));

beforeEach(() => {
  setHidden(false);
  page("");
});

afterEach(() => {
  // Stop the timers of the toasts left in the page, so Node does not wait for them
  for (const el of document.querySelectorAll(".toast")) Toast.getOrCreate(el).pause("teardown");
  Toast.destroy();
});

// ::::::::::::::::::::::::::::: DURATION :::::::::::::::::::::::::::::

test("toast: the default duration is 5000 ms", () => {
  const el = page(TOAST, ".toast");
  assert.equal(new Toast(el).duration, 5000);
});

test("toast: data-duration sets the duration, the option wins over it", () => {
  const el = page(TOAST.replace('class="toast"', 'class="toast" data-duration="8000"'), ".toast");
  assert.equal(new Toast(el).duration, 8000);

  const other = page(TOAST.replace('class="toast"', 'class="toast" data-duration="8000"'), ".toast");
  assert.equal(new Toast(other, { duration: 1000 }).duration, 1000);
});

test("toast: a toast holding an action stays until it is closed", () => {
  const withButton = page(`<div class="toast"><button>Retry</button><button class="btn-close"></button></div>`, ".toast");
  assert.equal(new Toast(withButton).duration, 0);

  const withLink = page(`<div class="toast"><a href="/billing">Billing</a></div>`, ".toast");
  assert.equal(new Toast(withLink).duration, 0);

  // The close cross and [data-dismiss] are not actions
  const onlyClose = page(`<div class="toast"><button class="btn-close"></button><button data-dismiss>OK</button></div>`, ".toast");
  assert.equal(new Toast(onlyClose).duration, 5000);

  // An explicit duration still wins
  const forced = page(`<div class="toast"><button>Retry</button></div>`, ".toast");
  assert.equal(new Toast(forced, { duration: 3000 }).duration, 3000);
});

test("toast: a negative or invalid duration means no timer", () => {
  assert.equal(new Toast(page(TOAST, ".toast"), { duration: -5 }).duration, 0);
  assert.equal(new Toast(page(TOAST.replace('class="toast"', 'class="toast" data-duration="soon"'), ".toast")).duration, 0);
});

// ::::::::::::::::::::::::::::: INSTANCES :::::::::::::::::::::::::::::

test("toast: one instance per element", () => {
  const el = page(TOAST, ".toast");
  const toast = Toast.getOrCreate(el);
  same(new Toast(el), toast);
  same(Toast.getOrCreate(el), toast);
});

// ::::::::::::::::::::::::::::: SHOW AND CLOSE :::::::::::::::::::::::::::::

test("toast: show() appends the toast to the parent and emits its events", async () => {
  const target = page(`<div id="parent"></div>`, "#parent");
  const holder = document.createElement("div");
  holder.innerHTML = TOAST;
  const el = holder.firstElementChild;
  el.remove();
  assert.ok(!el.isConnected);

  const { seen: events, stop } = recordEvents();
  const toast = new Toast(el, { duration: 0 });
  const result = await toast.show(target);
  stop();

  same(result, toast);
  same(el.parentElement, target);
  assert.deepEqual(events, ["onToastShow", "onToastShown"]);
});

test("toast: the timer closes the toast after its duration", async (t) => {
  timers(t);
  const el = page(TOAST, ".toast");
  await new Toast(el, { duration: 3000 }).show();

  t.mock.timers.tick(2999);
  assert.ok(el.isConnected);
  t.mock.timers.tick(1);
  await flush();
  assert.ok(!el.isConnected);
});

test("toast: a duration of 0 keeps the toast", async (t) => {
  timers(t);
  const el = page(TOAST, ".toast");
  await new Toast(el, { duration: 0 }).show();
  t.mock.timers.tick(60_000);
  await flush();
  assert.ok(el.isConnected);
});

test("toast: close() marks the toast, emits its events and removes it", async () => {
  const el = page(TOAST, ".toast");
  const toast = new Toast(el, { duration: 0 });
  await toast.show();

  const { seen: events, stop } = recordEvents();
  const closing = toast.close();
  assert.ok(el.hasAttribute("data-closing"));
  assert.equal(toast.close(), closing, "a second close() returns the same promise");
  await closing;
  stop();

  assert.ok(!el.isConnected);
  assert.deepEqual(events, ["onToastClose", "onToastClosed"]);
  assert.ok(Toast.getOrCreate(el) !== toast, "the instance is forgotten once removed");
});

test("toast: preventDefault() on onToastClose keeps the toast", async () => {
  const el = page(TOAST, ".toast");
  const toast = new Toast(el, { duration: 0 });
  await toast.show();

  el.addEventListener("onToastClose", (event) => event.preventDefault(), { once: true });
  await toast.close();
  assert.ok(el.isConnected);
  assert.ok(!el.hasAttribute("data-closing"));

  await toast.close();
  assert.ok(!el.isConnected, "the next close() works");
});

test("toast: the events carry the toast and bubble", async () => {
  const el = page(TOAST, ".toast");
  const toast = new Toast(el, { duration: 0 });
  let detail;
  document.addEventListener("onToastShow", (event) => (detail = event.detail), { once: true });
  await toast.show();
  same(detail.toast, toast);
});

// ::::::::::::::::::::::::::::: PAUSE :::::::::::::::::::::::::::::

test("toast: hovering pauses the timer and keeps the time left", async (t) => {
  timers(t);
  const el = page(TOAST, ".toast");
  await new Toast(el, { duration: 5000 }).show();

  t.mock.timers.tick(3000);
  el.dispatchEvent(new MouseEvent("mouseenter"));
  t.mock.timers.tick(10_000);
  assert.ok(el.isConnected, "paused while hovered");

  el.dispatchEvent(new MouseEvent("mouseleave"));
  t.mock.timers.tick(1999);
  assert.ok(el.isConnected, "2000 ms were left");
  t.mock.timers.tick(1);
  await flush();
  assert.ok(!el.isConnected);
});

test("toast: the timer runs again only once every hold is released", async (t) => {
  timers(t);
  const el = page(TOAST, ".toast");
  const toast = new Toast(el, { duration: 1000 });
  await toast.show();

  toast.pause("hover");
  toast.pause("focus");
  toast.resume("hover");
  t.mock.timers.tick(5000);
  assert.ok(el.isConnected, "still held by focus");

  toast.resume("focus");
  t.mock.timers.tick(1000);
  await flush();
  assert.ok(!el.isConnected);
});

test("toast: focus inside the toast pauses it until focus leaves the toast", async (t) => {
  timers(t);
  const el = page(`<div class="toast"><button class="btn-close"></button><button data-dismiss>OK</button></div>`, ".toast");
  const [close, ok] = el.querySelectorAll("button");
  const toast = new Toast(el, { duration: 1000 });
  await toast.show();

  close.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  // Focus moves to another button of the same toast: still paused
  close.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: ok }));
  t.mock.timers.tick(5000);
  assert.ok(el.isConnected);

  // Focus leaves the toast
  ok.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: document.body }));
  t.mock.timers.tick(1000);
  await flush();
  assert.ok(!el.isConnected);
});

test("toast: a hidden page pauses the toasts after init()", async (t) => {
  timers(t);
  Toast.init();
  const el = page(TOAST, ".toast");
  await new Toast(el, { duration: 1000 }).show();

  setHidden(true);
  t.mock.timers.tick(5000);
  assert.ok(el.isConnected, "paused while hidden");

  setHidden(false);
  t.mock.timers.tick(1000);
  await flush();
  assert.ok(!el.isConnected);
});

test("toast: a toast shown while the page is hidden waits for it to be visible", async (t) => {
  timers(t);
  Toast.init();
  setHidden(true);
  const el = page(TOAST, ".toast");
  await new Toast(el, { duration: 1000 }).show();
  t.mock.timers.tick(5000);
  assert.ok(el.isConnected);

  setHidden(false);
  t.mock.timers.tick(1000);
  await flush();
  assert.ok(!el.isConnected);
});

// ::::::::::::::::::::::::::::: INIT :::::::::::::::::::::::::::::

test("toast: after init(), .btn-close and [data-dismiss] close their toast", async () => {
  Toast.init();
  page(`${TOAST}<div class="toast" id="second"><button data-dismiss>Got it</button></div>`);
  const [first, second] = document.querySelectorAll(".toast");

  first.querySelector(".btn-close").click();
  second.querySelector("[data-dismiss]").click();
  await flush();
  assert.ok(!first.isConnected);
  assert.ok(!second.isConnected);
});

test("toast: a click outside a toast closes nothing", async () => {
  Toast.init();
  page(`<button class="btn-close" id="lonely"></button>${TOAST}`);
  document.getElementById("lonely").click();
  await flush();
  assert.equal(document.querySelectorAll(".toast").length, 1);
});

test("toast: init() starts the timer of the toasts with a data-duration only", async (t) => {
  timers(t);
  page(`<div class="toast" data-duration="2000" id="timed"></div><div class="toast" id="static"></div>`);
  Toast.init();

  t.mock.timers.tick(10_000);
  await flush();
  assert.ok(document.getElementById("timed") === null);
  assert.ok(document.getElementById("static"), "no data-duration: not started by init()");
});

test("toast: destroy() removes the click listener", async () => {
  Toast.init();
  Toast.destroy();
  const el = page(TOAST, ".toast");
  el.querySelector(".btn-close").click();
  await flush();
  assert.ok(el.isConnected);
});
