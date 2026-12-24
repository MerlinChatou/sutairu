import Toast from "./Toast.js";

/**
 * Toaster: the container that stacks toasts.
 *
 *   <div class="toaster bottom-1rem right-1rem" id="toaster">
 *     <template>
 *       <div class="toast">
 *         <i data-type="success" class="icon i-check"></i>
 *         <i data-type="danger" class="icon i-times-solid"></i>
 *         <div>
 *           <p class="title"></p>
 *           <p class="content"></p>
 *         </div>
 *         <button class="btn-close" aria-label="Close"></button>
 *       </div>
 *     </template>
 *   </div>
 *
 *   const toaster = new Toaster("#toaster");
 *   const toast = toaster.show({ type: "success", title: "Saved", content: "Theme is now live." });
 *
 * show() clones the template, keeps only the [data-type] parts that match the type,
 * fills .title and .content as plain text, and wires [data-action] buttons.
 */

/** Element, or a selector for one */
const resolve = (target) => (typeof target === "string" ? document.querySelector(target) : target);

export default class Toaster {
  /**
   * @param {HTMLElement | string} el - the .toaster element, or a selector for it
   * @param {{ template?: HTMLTemplateElement | string, max?: number }} [options]
   *   template: default template (else the toaster's own <template> child)
   *   max: toasts kept at once; the oldest is closed beyond it (default: data-max, else 5)
   */
  constructor(el, options = {}) {
    const element = resolve(el);
    if (!(element instanceof HTMLElement)) throw new Error(`Toaster: no element found for ${el}`);

    this.el = element;
    this.template = options.template ?? this.el.querySelector(":scope > template");
    this.max = options.max ?? (Number(this.el.dataset.max) || 5);

    // Live region: must be in the page before the toasts are added to be announced
    if (!this.el.hasAttribute("aria-live")) this.el.setAttribute("aria-live", "polite");
    if (!this.el.hasAttribute("role")) this.el.setAttribute("role", "region");
    if (!this.el.hasAttribute("aria-label")) this.el.setAttribute("aria-label", "Notifications");

    // Close buttons, hidden-page pause
    Toast.init();

    // toaster-stack: the toasts behind take the height of the newest one
    this.observer = new MutationObserver(() => this.#measure());
    this.observer.observe(this.el, { childList: true });

    // Hovering or focusing the stack holds every timer (and expands toaster-stack)
    this.el.addEventListener("mouseenter", () => this.#each((t) => t.pause("toaster-hover")));
    this.el.addEventListener("mouseleave", () => this.#each((t) => t.resume("toaster-hover")));
    this.el.addEventListener("focusin", () => this.#each((t) => t.pause("toaster-focus")));
    this.el.addEventListener("focusout", (e) => {
      if (!this.el.contains(/** @type {Node | null} */ (e.relatedTarget))) this.#each((t) => t.resume("toaster-focus"));
    });
  }

  /** The toasts currently in the toaster, oldest first (closing ones excluded) */
  get toasts() {
    return [...this.el.querySelectorAll(":scope > .toast:not([data-closing])")].map((el) =>
      Toast.getOrCreate(/** @type {HTMLElement} */ (el)),
    );
  }

  /**
   * Builds a toast from a template and shows it.
   *
   * @param {{
   *   type?: string,
   *   title?: string,
   *   content?: string,
   *   duration?: number,
   *   template?: HTMLTemplateElement | string,
   *   actions?: Record<string, (toast: Toast, event: MouseEvent) => void>,
   * } | HTMLElement} options - or an existing .toast element to move into the toaster
   * @returns {Toast}
   */
  show(options = {}) {
    let el;
    let duration;
    if (options instanceof HTMLElement) {
      el = options;
    } else {
      el = this.#build(options);
      duration = options.duration;
    }

    const toast = Toast.getOrCreate(el, { duration });

    // Pause it straight away if the user is already over the stack
    if (this.el.matches(":hover")) toast.pause("toaster-hover");
    if (this.el.matches(":focus-within")) toast.pause("toaster-focus");

    toast.show(this.el);

    // Beyond max, close the oldest
    const extra = this.toasts.length - this.max;
    if (extra > 0) for (const old of this.toasts.slice(0, extra)) old.close();

    return toast;
  }

  /** Closes every toast of the toaster */
  closeAll() {
    return Promise.all(this.toasts.map((t) => t.close()));
  }

  /** Stops watching the toaster (its toasts stay) */
  destroy() {
    this.observer.disconnect();
  }

  #measure() {
    const front = [...this.el.querySelectorAll(":scope > .toast")].at(-1);
    if (front instanceof HTMLElement) this.el.style.setProperty("--su-toaster-front-height", `${front.offsetHeight}px`);
    else this.el.style.removeProperty("--su-toaster-front-height");
  }

  /** @param {(toast: Toast) => void} fn */
  #each(fn) {
    for (const toast of this.toasts) fn(toast);
  }

  #build({ type, title, content, template, actions = {} }) {
    const tpl = resolve(template ?? this.template);
    if (!(tpl instanceof HTMLTemplateElement)) throw new Error("Toaster: no <template> to build the toast from");

    const source = tpl.content.firstElementChild;
    if (!source) throw new Error("Toaster: the template is empty");
    const el = /** @type {HTMLElement} */ (source.cloneNode(true));

    // Keep only the parts written for this type
    for (const part of el.querySelectorAll("[data-type]")) {
      if (/** @type {HTMLElement} */ (part).dataset.type !== type) part.remove();
    }
    if (type) el.dataset.type = type;
    else delete el.dataset.type;

    // Text only: what the app passes is never parsed as HTML
    Toaster.#fill(el, ".title", title);
    Toaster.#fill(el, ".content", content);

    // Errors interrupt the screen reader, the others wait their turn
    if (!el.hasAttribute("role")) el.setAttribute("role", type === "danger" ? "alert" : "status");
    el.setAttribute("aria-atomic", "true");

    for (const button of el.querySelectorAll("[data-action]")) {
      const handler = actions[/** @type {HTMLElement} */ (button).dataset.action ?? ""];
      if (handler) button.addEventListener("click", (event) => handler(Toast.getOrCreate(el), /** @type {MouseEvent} */ (event)));
    }

    return el;
  }

  /** Sets the text of `selector`, or removes it when there is none */
  static #fill(el, selector, text) {
    const target = el.querySelector(selector);
    if (!target) return;
    if (text === undefined || text === null || text === "") target.remove();
    else target.textContent = String(text);
  }
}
