/**
 * Toast: one notification.
 *
 * It only handles what every toast has: its type, title, content, close cross and duration.
 * Everything else (icon, avatar, actions, progress bar…) is the user's own markup.
 *
 *   const toast = new Toast(element, { duration: 5000 });
 *   await toast.show();     // resolves when the entry animation ends
 *   await toast.close();    // resolves when the toast is removed
 *
 * Events, dispatched on the toast element and bubbling:
 *   onToastShow, onToastShown, onToastClose (cancelable), onToastClosed
 */

/** Duration (ms) used when neither the options nor data-duration give one */
const DEFAULT_DURATION = 5000;

/** Clickable children that close their toast */
const DISMISS_SELECTOR = ".btn-close, [data-dismiss]";

/** @type {WeakMap<HTMLElement, Toast>} */
const instances = new WeakMap();

/** Live toasts, paused together while the page is hidden */
const live = new Set();

let listenersAttached = false;

/**
 * Resolves once every running animation of the element has ended.
 * A timer backs it up: a hidden tab may never finish its animations.
 */
const animationsDone = (el) => {
  const animations = el.getAnimations();
  if (animations.length === 0) return Promise.resolve();
  const longest = Math.max(...animations.map((a) => Number(a.effect?.getComputedTiming().endTime) || 0));
  return Promise.race([
    Promise.all(animations.map((a) => a.finished.catch(() => {}))),
    new Promise((done) => setTimeout(done, longest + 100)),
  ]);
};

export default class Toast {
  /**
   * @param {HTMLElement} el - the .toast element
   * @param {{ duration?: number }} [options]
   *   duration in ms, 0 = stays until closed. Default: data-duration, else 5000,
   *   or 0 when the toast holds actions (a disappearing button can't be reached by keyboard).
   */
  constructor(el, options = {}) {
    const existing = instances.get(el);
    if (existing) return existing;

    this.el = el;
    this.duration = Toast.#readDuration(el, options.duration);

    /** @type {Set<string>} reasons the timer is on hold (hover, focus, hidden page…) */
    this.holds = new Set();
    this.remaining = this.duration;
    this.timer = null;
    this.startedAt = 0;
    this.closing = null;

    instances.set(el, this);

    // Pause while the user reads or uses the toast
    el.addEventListener("mouseenter", () => this.pause("hover"));
    el.addEventListener("mouseleave", () => this.resume("hover"));
    el.addEventListener("focusin", () => this.pause("focus"));
    el.addEventListener("focusout", (e) => {
      if (!el.contains(/** @type {Node | null} */ (e.relatedTarget))) this.resume("focus");
    });
  }

  /**
   * Returns the instance of a toast element, creating it if needed.
   * @param {HTMLElement} el
   */
  static getOrCreate(el, options) {
    return instances.get(el) ?? new Toast(el, options);
  }

  /**
   * Closes toasts on a click on their .btn-close or [data-dismiss], and starts the
   * timer of the toasts already in the page that have a data-duration.
   * Call it once, after the DOM is ready. Not needed for toasts shown by a Toaster.
   */
  static init() {
    if (!listenersAttached) {
      listenersAttached = true;
      document.addEventListener("click", Toast.#handleClick);
      document.addEventListener("visibilitychange", Toast.#handleVisibility);
    }
    for (const el of document.querySelectorAll(".toast[data-duration]")) {
      if (el instanceof HTMLElement && el.isConnected && !instances.has(el)) Toast.getOrCreate(el).show();
    }
  }

  /** Removes the listeners added by init() */
  static destroy() {
    document.removeEventListener("click", Toast.#handleClick);
    document.removeEventListener("visibilitychange", Toast.#handleVisibility);
    listenersAttached = false;
  }

  /** @param {MouseEvent} event */
  static #handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const trigger = event.target.closest(DISMISS_SELECTOR);
    const el = trigger?.closest(".toast");
    if (el instanceof HTMLElement) Toast.getOrCreate(el).close();
  }

  static #handleVisibility() {
    for (const toast of live) document.hidden ? toast.pause("hidden") : toast.resume("hidden");
  }

  /**
   * @param {HTMLElement} el
   * @param {number | undefined} duration
   */
  static #readDuration(el, duration) {
    if (duration !== undefined) return Math.max(0, Number(duration) || 0);
    if (el.dataset.duration !== undefined) return Math.max(0, Number(el.dataset.duration) || 0);
    const hasActions = el.querySelector(`button:not(${DISMISS_SELECTOR}), a[href], input, select, textarea`);
    return hasActions ? 0 : DEFAULT_DURATION;
  }

  /**
   * Shows the toast: appends it to `parent` if it is not in the page yet, then starts its timer.
   * @param {HTMLElement} [parent]
   * @returns {Promise<Toast>} resolves when the entry animation ends
   */
  async show(parent) {
    if (parent && !this.el.isConnected) parent.append(this.el);
    this.#emit("onToastShow");
    this.el.hidden = false;
    live.add(this);
    if (listenersAttached && document.hidden) this.holds.add("hidden");
    this.#start();
    await animationsDone(this.el);
    this.#emit("onToastShown");
    return this;
  }

  /**
   * Plays the exit animation, then removes the toast from the page.
   * @returns {Promise<void>}
   */
  close() {
    if (this.closing) return this.closing;
    if (!this.#emit("onToastClose", true)) return Promise.resolve();

    this.#stop();
    live.delete(this);
    this.el.dataset.closing = "";
    this.closing = animationsDone(this.el).then(() => {
      this.#emit("onToastClosed");
      this.el.remove();
      instances.delete(this.el);
    });
    return this.closing;
  }

  /**
   * Holds the timer. Each reason must be released with resume() before it runs again.
   * @param {string} [reason]
   */
  pause(reason = "manual") {
    this.holds.add(reason);
    if (this.timer === null) return;
    clearTimeout(this.timer);
    this.timer = null;
    this.remaining -= Date.now() - this.startedAt;
  }

  /** @param {string} [reason] */
  resume(reason = "manual") {
    this.holds.delete(reason);
    this.#start();
  }

  #start() {
    if (!this.duration || this.closing || this.timer !== null || this.holds.size > 0 || !live.has(this)) return;
    this.startedAt = Date.now();
    this.timer = setTimeout(() => this.close(), Math.max(0, this.remaining));
  }

  #stop() {
    clearTimeout(this.timer ?? undefined);
    this.timer = null;
  }

  /**
   * @param {string} name
   * @param {boolean} [cancelable]
   * @returns {boolean} false if a listener called preventDefault()
   */
  #emit(name, cancelable = false) {
    return this.el.dispatchEvent(new CustomEvent(name, { bubbles: true, cancelable, detail: { toast: this } }));
  }
}
