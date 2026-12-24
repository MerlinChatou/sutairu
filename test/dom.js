// test/dom.js
//
// A browser-like page for the tests of the lib/ runtime classes (Toast, Toaster…).
// Importing this file puts a happy-dom window's DOM globals on globalThis, the way
// the classes find them in a browser. Timers stay Node's own, so the tests can mock
// them with mock.timers.

import { Window } from "happy-dom";

export const window = new Window({ url: "http://localhost/" });

const GLOBALS = [
  "document",
  "Node",
  "Element",
  "HTMLElement",
  "HTMLTemplateElement",
  "Event",
  "CustomEvent",
  "MouseEvent",
  "FocusEvent",
  "MutationObserver",
];

for (const name of GLOBALS) globalThis[name] = window[name];

/** Sets the page's markup and returns the element matching `selector` in it, if one is given */
export const page = (html, selector) => {
  document.body.innerHTML = html;
  return selector ? document.querySelector(selector) : null;
};

/** Makes the page hidden or visible, and tells the listeners */
export const setHidden = (hidden) => {
  Object.defineProperty(document, "hidden", { value: hidden, configurable: true });
  document.dispatchEvent(new Event("visibilitychange"));
};

/**
 * Records the toast events dispatched on the page.
 * @returns {{ seen: string[], stop: () => void }}
 */
export const recordEvents = () => {
  const names = ["onToastShow", "onToastShown", "onToastClose", "onToastClosed"];
  const seen = [];
  const listener = (event) => seen.push(event.type);
  for (const name of names) document.addEventListener(name, listener);
  return { seen, stop: () => names.forEach((name) => document.removeEventListener(name, listener)) };
};

/**
 * Asserts that two values are the same object. Use it for DOM nodes and toasts:
 * assert.equal would print them on failure, and printing a happy-dom node never ends.
 */
export const same = (actual, expected, message = "not the same object") => {
  if (actual !== expected) throw new Error(message);
};
