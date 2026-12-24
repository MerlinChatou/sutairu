// test/toaster.test.js
//
// lib/Toaster.js in a happy-dom page: live region, building toasts from a template,
// type filtering, text filling, actions, max, pause on hover and closeAll().

import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { page, setHidden, same } from "./dom.js";
import Toast from "../lib/Toast.js";
import Toaster from "../lib/Toaster.js";

const TEMPLATE = `
  <template>
    <div class="toast">
      <i data-type="success" class="icon i-check"></i>
      <i data-type="danger" class="icon i-times-solid"></i>
      <div>
        <p class="title"></p>
        <p class="content"></p>
        <div data-type="danger"><button data-action="retry" class="btn btn-danger">Retry</button></div>
      </div>
      <button class="btn-close" aria-label="Close"></button>
    </div>
  </template>`;

const TOASTER = `<div class="toaster" id="toaster">${TEMPLATE}</div>`;

const timers = (t) => t.mock.timers.enable({ apis: ["setTimeout", "Date"] });

const flush = () => new Promise((done) => setImmediate(done));

/** A toaster built on a fresh page */
const make = (options) => {
  page(TOASTER);
  return new Toaster("#toaster", options);
};

beforeEach(() => {
  setHidden(false);
  page("");
});

afterEach(() => {
  // Stop the timers of the toasts left in the page, so Node does not wait for them
  for (const el of document.querySelectorAll(".toast")) Toast.getOrCreate(el).pause("teardown");
  Toast.destroy();
});

// ::::::::::::::::::::::::::::: SETUP :::::::::::::::::::::::::::::

test("toaster: takes an element or a selector, throws when there is none", () => {
  page(TOASTER);
  const el = document.getElementById("toaster");
  same(new Toaster(el).el, el);
  same(new Toaster("#toaster").el, el);
  assert.throws(() => new Toaster("#missing"), /no element found/);
});

test("toaster: becomes a live region, keeping the attributes already set", () => {
  const toaster = make();
  assert.equal(toaster.el.getAttribute("aria-live"), "polite");
  assert.equal(toaster.el.getAttribute("role"), "region");
  assert.equal(toaster.el.getAttribute("aria-label"), "Notifications");

  page(`<div class="toaster" id="custom" aria-live="assertive" role="log" aria-label="Alerts"></div>`);
  const custom = new Toaster("#custom");
  assert.equal(custom.el.getAttribute("aria-live"), "assertive");
  assert.equal(custom.el.getAttribute("role"), "log");
  assert.equal(custom.el.getAttribute("aria-label"), "Alerts");
});

// ::::::::::::::::::::::::::::: BUILDING :::::::::::::::::::::::::::::

test("toaster: show() appends a toast built from its own template", () => {
  const toaster = make();
  const toast = toaster.show({ type: "success", title: "Saved" });

  assert.ok(toast instanceof Toast);
  same(toast.el.parentElement, toaster.el);
  assert.ok(toast.el.matches(".toast"));
  assert.equal(toaster.el.querySelector("template").content.querySelectorAll(".toast").length, 1, "the template is untouched");
});

test("toaster: keeps only the template parts of the toast's type", () => {
  const toaster = make();

  const success = toaster.show({ type: "success", title: "Saved" }).el;
  assert.equal(success.dataset.type, "success");
  assert.deepEqual([...success.querySelectorAll("[data-type]")].map((el) => el.dataset.type), ["success"]);
  assert.ok(success.querySelector("[data-action]") === null);

  const danger = toaster.show({ type: "danger", title: "Failed" }).el;
  assert.deepEqual([...danger.querySelectorAll("[data-type]")].map((el) => el.className), ["icon i-times-solid", ""]);
  assert.ok(danger.querySelector('[data-action="retry"]'));
});

test("toaster: without a type, every typed part goes and the toast has no data-type", () => {
  const el = make().show({ title: "Plain" }).el;
  assert.equal(el.querySelectorAll("[data-type]").length, 0);
  assert.ok(!el.hasAttribute("data-type"));
});

test("toaster: a custom type keeps no built-in part but is set on the toast", () => {
  const el = make().show({ type: "upload", title: "report.pdf" }).el;
  assert.equal(el.dataset.type, "upload");
  assert.equal(el.querySelectorAll("[data-type]").length, 0);
});

test("toaster: title and content are plain text", () => {
  const el = make().show({ type: "success", title: "<b>Bold?</b>", content: '<img src=x onerror="alert(1)">' }).el;
  assert.equal(el.querySelector(".title").textContent, "<b>Bold?</b>");
  assert.equal(el.querySelector(".title").children.length, 0);
  assert.equal(el.querySelector(".content").textContent, '<img src=x onerror="alert(1)">');
  assert.ok(el.querySelector("img") === null);
});

test("toaster: an empty title or content is removed", () => {
  const toaster = make();

  const titleOnly = toaster.show({ type: "success", title: "Saved" }).el;
  assert.ok(titleOnly.querySelector(".content") === null);

  const empty = toaster.show({ type: "success", title: "", content: "Only text" }).el;
  assert.ok(empty.querySelector(".title") === null);
  assert.equal(empty.querySelector(".content").textContent, "Only text");

  const numbers = toaster.show({ title: 42, content: 0 }).el;
  assert.equal(numbers.querySelector(".title").textContent, "42");
  assert.equal(numbers.querySelector(".content").textContent, "0", "0 is a value, not an empty text");
});

test("toaster: danger toasts are alerts, the others are statuses", () => {
  const toaster = make();
  const danger = toaster.show({ type: "danger", title: "Failed" }).el;
  const success = toaster.show({ type: "success", title: "Saved" }).el;

  assert.equal(danger.getAttribute("role"), "alert");
  assert.equal(success.getAttribute("role"), "status");
  assert.equal(danger.getAttribute("aria-atomic"), "true");
});

test("toaster: a role written in the template is kept", () => {
  page(`<div class="toaster" id="toaster"><template><div class="toast" role="log"><p class="title"></p></div></template></div>`);
  const el = new Toaster("#toaster").show({ type: "danger", title: "Failed" }).el;
  assert.equal(el.getAttribute("role"), "log");
});

test("toaster: another template can be given by element or selector", () => {
  page(`${TOASTER}<template id="upload"><div class="toast upload"><p class="title"></p><progress></progress></div></template>`);
  const toaster = new Toaster("#toaster");

  const bySelector = toaster.show({ title: "a.pdf", template: "#upload" }).el;
  assert.ok(bySelector.matches(".upload"));
  assert.ok(bySelector.querySelector("progress"));

  const byElement = toaster.show({ title: "b.pdf", template: document.getElementById("upload") }).el;
  assert.ok(byElement.matches(".upload"));

  const defaults = new Toaster("#toaster", { template: "#upload" }).show({ title: "c.pdf" }).el;
  assert.ok(defaults.matches(".upload"), "the constructor's template is the default");
});

test("toaster: show() throws without a template, or with an empty one", () => {
  page(`<div class="toaster" id="bare"></div><template id="empty"></template>`);
  const toaster = new Toaster("#bare");
  assert.throws(() => toaster.show({ title: "x" }), /no <template>/);
  assert.throws(() => toaster.show({ title: "x", template: "#empty" }), /template is empty/);
});

test("toaster: show() moves an existing toast element into the toaster", () => {
  page(`${TOASTER}<div class="toast" id="mine"><p class="title">Mine</p></div>`);
  const toaster = new Toaster("#toaster");
  const mine = document.getElementById("mine");
  const toast = toaster.show(mine);
  same(toast.el, mine);
  same(mine.parentElement, toaster.el);
});

// ::::::::::::::::::::::::::::: ACTIONS :::::::::::::::::::::::::::::

test("toaster: [data-action] buttons call the action of the same name", () => {
  const toaster = make();
  const calls = [];
  const toast = toaster.show({
    type: "danger",
    title: "Failed",
    actions: { retry: (t, event) => calls.push([t, event.type]) },
  });

  toast.el.querySelector('[data-action="retry"]').click();
  assert.equal(calls.length, 1);
  same(calls[0][0], toast);
  assert.equal(calls[0][1], "click");
});

test("toaster: a [data-action] with no matching action does nothing", () => {
  const toast = make().show({ type: "danger", title: "Failed", actions: { other: () => assert.fail("wrong action") } });
  toast.el.querySelector('[data-action="retry"]').click();
  assert.ok(toast.el.isConnected);
});

test("toaster: a toast with an action stays until it is closed", async (t) => {
  timers(t);
  const toaster = make();
  const danger = toaster.show({ type: "danger", title: "Failed" });
  const success = toaster.show({ type: "success", title: "Saved" });
  assert.equal(danger.duration, 0, "the Retry button is an action");
  assert.equal(success.duration, 5000);

  t.mock.timers.tick(5000);
  await flush();
  assert.ok(danger.el.isConnected);
  assert.ok(!success.el.isConnected);
});

// ::::::::::::::::::::::::::::: TIMERS :::::::::::::::::::::::::::::

test("toaster: the duration option reaches the toast", async (t) => {
  timers(t);
  const el = make().show({ type: "success", title: "Saved", duration: 1500 }).el;
  t.mock.timers.tick(1500);
  await flush();
  assert.ok(!el.isConnected);
});

test("toaster: hovering the toaster pauses every toast", async (t) => {
  timers(t);
  const toaster = make();
  const first = toaster.show({ type: "success", title: "One", duration: 1000 }).el;
  const second = toaster.show({ type: "success", title: "Two", duration: 1000 }).el;

  toaster.el.dispatchEvent(new MouseEvent("mouseenter"));
  t.mock.timers.tick(5000);
  await flush();
  assert.ok(first.isConnected && second.isConnected);

  toaster.el.dispatchEvent(new MouseEvent("mouseleave"));
  t.mock.timers.tick(1000);
  await flush();
  assert.ok(!first.isConnected && !second.isConnected);
});

test("toaster: focus inside the toaster pauses every toast until it leaves", async (t) => {
  timers(t);
  const toaster = make();
  const first = toaster.show({ type: "success", title: "One", duration: 1000 }).el;
  const second = toaster.show({ type: "success", title: "Two", duration: 1000 }).el;
  const closeFirst = first.querySelector(".btn-close");
  const closeSecond = second.querySelector(".btn-close");

  closeFirst.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  closeFirst.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: closeSecond }));
  t.mock.timers.tick(5000);
  await flush();
  assert.ok(first.isConnected && second.isConnected, "focus moved within the toaster");

  closeSecond.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget: document.body }));
  t.mock.timers.tick(1000);
  await flush();
  assert.ok(!first.isConnected && !second.isConnected);
});

test("toaster: its close buttons work without calling Toast.init()", async () => {
  const el = make().show({ type: "success", title: "Saved" }).el;
  el.querySelector(".btn-close").click();
  await flush();
  assert.ok(!el.isConnected);
});

// ::::::::::::::::::::::::::::: MAX AND CLOSEALL :::::::::::::::::::::::::::::

test("toaster: beyond max, the oldest toasts close", async () => {
  const toaster = make({ max: 2 });
  const titles = () => toaster.toasts.map((toast) => toast.el.querySelector(".title").textContent);

  toaster.show({ title: "1", duration: 0 });
  toaster.show({ title: "2", duration: 0 });
  toaster.show({ title: "3", duration: 0 });
  assert.deepEqual(titles(), ["2", "3"], "a closing toast is no longer listed");
  await flush();
  assert.equal(toaster.el.querySelectorAll(".toast").length, 2);
});

test("toaster: max defaults to data-max, else 5", () => {
  page(`<div class="toaster" id="toaster" data-max="3">${TEMPLATE}</div>`);
  assert.equal(new Toaster("#toaster").max, 3);
  assert.equal(new Toaster("#toaster", { max: 7 }).max, 7);
  assert.equal(make().max, 5);
});

test("toaster: toasts lists the toasts oldest first, without the template", () => {
  const toaster = make();
  assert.equal(toaster.toasts.length, 0);
  const a = toaster.show({ title: "a" });
  const b = toaster.show({ title: "b" });
  assert.equal(toaster.toasts.length, 2);
  same(toaster.toasts[0], a);
  same(toaster.toasts[1], b);
});

test("toaster: closeAll() closes every toast", async () => {
  const toaster = make();
  toaster.show({ title: "a", duration: 0 });
  toaster.show({ title: "b", duration: 0 });
  await toaster.closeAll();
  assert.equal(toaster.el.querySelectorAll(".toast").length, 0);
  assert.ok(toaster.el.querySelector("template"), "the template stays");
});
