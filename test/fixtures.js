// test/fixtures.js
export const sampleClasses = [
  // :::::::::::::: BACKGROUND ::::::::::::::

  // /background/background-color.js
  "bg-green",
  "bg-white-200",
  "bg-gray/50",
  "bg-black-800/80",
  "bg-transparent",
  "!bg-transparent",
  "!bg-red-500",
  "sm:bg-blue-200/50",
  "dark:landscape:bg-purple-800/80",
  "hover:bg-yellow-200/50",
  "focus:bg-orange-800/80",
  "active:bg-pink-200/50",
  "disabled:bg-cyan-800/80",
  "group-hover:bg-green-200/50",
  "!bg-page",
  "sm:bg-subtle",

  // /background/dotted.js
  "dotted-green",
  "dotted-white-200",
  "dotted-gray/50",
  "dotted-black-800/80",
  "!dotted-page",
  "sm:dotted-subtle",

  // /background/hatching.js
  "hatching-green",
  "hatching-white-200",
  "hatching-gray/50",
  "hatching-black-800/80",
  "!hatching-page",
  "sm:hatching-subtle",

  // /background/pattern-angle.js
  "!pa-1/4",
  "pattern-angle-35deg",
  "pattern-angle-0.5turn",
  "pattern-angle-3.14rad",
  "pattern-angle-90",

  // /background/pattern-period.js
  "pp-5",
  "pattern-period-20px",
  "pattern-period-20%",
  "pattern-period-1/3",

  // /background/pattern-width.js
  "pw-5",
  "pattern-width-20px",
  "pattern-width-20%",
  "pattern-width-1/3",

  // /background/stripes.js
  "stripes-green",
  "stripes-white-200",
  "stripes-gray/50",
  "stripes-black-800/80",
  "!stripes-page",
  "sm:stripes-subtle",

  // :::::::::::::: BORDER ::::::::::::::

  // /border/border-color.js
  "b-yellow",
  "b-orange-800",
  "b-red/50",
  "b-pink-200/30",
  "b-purple-200/60",
  "!b-blue-133/12",
  "b-transparent",
  "bs-transparent",
  "!b-transparent",
  "dark:landscape:b-cyan-1000/1",
  "bb-red-200/50",
  "bx-blue",
  "bs-purple",

  // /border/border-radius.js
  "r-2",
  "r-3/2",
  "!r-2.5",
  "is-first:rb-2",

  // /border/border-radius-unit.js
  "r-5px",
  "rb-12rem",
  "r-100%",
  "r-0.5rem",

  // /border/border-style.js
  "b-solid",
  "!b-groove",

  // /border/border-width.js
  "border",
  "!border",
  "b-1",
  "!b-3/2",
  "b-0.5",
  "even:b-7",

  // /border/border-width-unit.js
  "b-1px",
  "!b-1.5rem",
  "b-1/3cqw",
  "even:b-7vw",

  // :::::::::::::: COMPONENTS ::::::::::::::

  // /components/badge.js
  "badge",
  "badge-pill",
  "badge-outline",
  "!badge-dot",

  // /components/btn-close.js
  "btn-close",
  "btn-close-red",
  "btn-close-red-800",
  "btn-close-red-800/50",

  // /components/btn-outline.js
  "btn-primary-outline",
  "btn-secondary-outline",
  "btn-dark-outline",
  "hover:btn-danger-outline",
  "md:btn-success-outline",

  // /components/button.js
  "btn-link",
  "btn-danger",
  "btn-dark",

  // /components/card.js
  "card",

  // /components/icons.js
  "icon",
  "i-twitter",

  // /components/input-group.js
  "input-group",

  // /components/masonry.js
  "masonry",
  "!masonry",

  // /components/prose.js
  "prose",
  "prose-sm",
  "prose-lg",
  "prose-xl",
  "md:prose-lg",

  // /components/modal.js
  "modal",
  "modal-content",

  // /components/toast.js
  "toast",

  // /components/toaster.js
  "toaster",
  "toaster-top",
  "toaster-stack",

  // :::::::::::::: EFFECTS ::::::::::::::

  // /effects/blur.js
  "blur-50",
  "blur-2rem",
  "!blur-3/2rem",
  "blur-12.5px",

  // /effects/brightness.js
  "brightness-50",
  "brightness-2/3",
  "!brightness-0.6",

  // /effects/contrast.js
  "contrast-50",
  "contrast-0.7",
  "contrast-0.33333333",
  "contrast-2/3",
  "!contrast-60",

  // /effects/grayscale.js
  "grayscale-50",
  "grayscale-5/2",
  "grayscale-0.6",
  "sm:!grayscale-80",

  // /effects/hue-rotate.js
  "hue-rotate-90",
  "!hue-rotate-90deg",
  "hue-rotate-3.6rad",
  "hue-rotate-180/2",
  "hue-rotate-1/4turn",

  // /effects/invert.js
  "invert-80",
  "invert-0.8333333",
  "!invert-1/2",

  // /effects/opacity.js
  "opacity-0.5",
  "opacity-50",
  "!opacity-1/2",

  // /effects/saturate.js
  "saturate-200",
  "saturate-0.2",
  "!saturate-3/2",

  // /effects/sepia.js
  "sepia-200",
  "sepia-0.2",
  "!sepia-3/2",

  // /effects/transitions.js
  "tr-colors",
  "tr-colors-200-ease-out",
  "tr-opacity-200-150-ease-in",
  "tr-bg-500-ease-in",
  "tr-opacity-200-cubic(0.1,0.7,1.0,0.1)",
  "tr-shadow-step(1,end)",
  "tr-transform-500ms",
  "tr-all-5.2s",

  // :::::::::::::: INTERACTIVITY ::::::::::::::

  // /interactivity/cursor.js
  "cur-wait",
  "!cur-grab",
  "md:!cur-copy",

  // /interactivity/outline-color.js
  "ol-red",
  "!ol-transparent",
  "!ol-blue/50",
  "ol-green-200",
  "ol-cyan-600/80",

  // /interactivity/outline-style.js
  "ol-solid",
  "!ol-groove",
  "focus:ol-dashed",

  // /interactivity/outline-width.js
  "outline",
  "!outline",
  "ol-5",
  "!ol-12",

  // /interactivity/outline-width-unit.js
  "ol-5rem",
  "!ol-12px",

  // /interactivity/pointer-events.js
  "pe-none",
  "!pe-all",
  "pe-visible",
  "pe-visible-painted",
  "!pe-visible-fill",
  "hover:pe-visible-stroke",

  // /interactivity/resize.js
  "resize-none",
  "!resize-vertical",

  // :::::::::::::: LAYOUT ::::::::::::::

  // /layout/align-content.js
  "ac-start",
  "!ac-center",
  "group-hover:!ac-evenly",

  // /layout/align-items.js
  "ai-start",
  "!ai-flex-start",
  "md:ai-center",
  "ai-stretch",

  // /layout/alignment.js
  "align-cc",
  "!align-tr",
  "!align-bottom-left",

  // /layout/align-self.js
  "as-auto",
  "as-flex-start",
  "!as-center",
  "disabled:as-stretch",

  // /layout/aspect-ratio.js
  "ar-1",
  "ar-1/2",
  "ar-0.5",
  "!ar-2/3",
  "ar-auto",
  "ar-cinema",

  // /layout/coordinate.js
  "left-100",
  "top-50%",
  "top-middle",
  "!-left-20rem",
  "inset-middle",
  "right-full",
  "-left-full",
  "bottom-auto",
  "top-1/2",
  "!-left-1/3",
  "inset-x-1/4",
  "top-1/2rem",
  "inset-x-20%",
  "!inset-y-20vw",

  // /layout/display.js
  "!d-flex",
  "d-hidden",
  "!d-none",
  "d-grid",
  "dark:sm:d-block",

  // /layout/flex-basis-static.js
  "fb-auto",
  "fb-full",
  "!fb-full",
  "fb-max",
  "fb-fit",
  "!fb-content",

  // /layout/flex-basis-dynamic.js
  "fb-1/2",
  "fb-200",
  "fb-150rem",
  "fb-0",
  "!fb-50vw",

  // /layout/flex-grow.js
  "grow-initial",
  "grow-0",
  "!grow-1",

  // /layout/flex.js
  "flex-y",
  "flex-y",
  "fd-row",
  "!flex-row",
  "fw-wrap",
  "active:fw-nowrap",
  "flex-1",
  "!flex-1",
  "flex-3",
  "flex-auto",
  "flex-initial",
  "!flex-none",
  "md:flex-1",
  "hover:!flex-auto",

  // /layout/flex-shrink.js
  "shrink-0",
  "shrink-inherit",
  "!shrink-5",
  "xl:!shrink-2",

  // /layout/grid.js
  "grid-y",
  "hover:grid-x",
  "!grid-col",

  // /layout/grid-cols.js
  "grid-cols-12",
  "!grid-cols-2",
  "grid-cols-subgrid",
  "!grid-cols-none",
  "grid-fit-16rem",
  "!grid-fit-16rem",
  "grid-fill-240",
  "grid-fit-12.5ch",
  "grid-fit-50%",
  "md:grid-fill-20rem",
  "dark:lg:!grid-fit-18rem",

  // /layout/grid-rows.js
  "grid-rows-3",
  "grid-rows-none",
  "!grid-cols-subgrid",

  // /layout/grid-span.js
  "gc-span-2",
  "gr-span-full",

  // /layout/justify-content.js
  "jc-start",
  "!jc-flex-start",
  "focus-visible:jc-center",
  "jc-evenly",
  "jc-between",
  "jc-stretch",

  // /layout/justify-items.js
  "ji-center",
  "!ji-start",
  "ji-self-end",
  "md:ji-stretch",

  // /layout/place-content.js
  "pc-center",
  "!pc-between",
  "pc-flex-start",
  "hover:pc-stretch",

  // /layout/place-items.js
  "pi-center",
  "!pi-start",

  // /layout/justify-self.js
  "js-auto",
  "js-start",
  "hover:!js-center",

  // /layout/object-fit.js
  "of-cover",
  "!object-none",
  "object-cover",

  // /layout/order.js
  "order-1",
  "order-12",
  "-order-1",
  "order-first",
  "order-last",
  "order-none",
  "order-initial",
  "!order-2",
  "md:order-first",
  "hover:!order-last",

  // /layout/overflow.js
  "ov-hidden",
  "!ov-x-clip",
  "odd:!ov-visible",

  // /layout/position.js
  "pos-static",
  "!pos-rel",
  "md:!pos-sticky",

  // /layout/size.js
  "w-4",
  "min-w-3",
  "w-2/3",
  "w-2.5",
  "!max-w-sm",
  "w-fit",
  "w-full",
  "w-screen",
  "!w-screen-h",
  "!w-4",
  "!w-1/2",
  "!h-[3px]",
  "md:!w-4",
  "h-screen",
  "!h-screen",
  "min-h-screen",
  "md:max-h-screen",
  "max-w-screen",
  "h-screen-w",
  "is-last:h-12",

  // /layout/size-unit.js
  "w-48px",
  "!min-w-12vw",
  "group-selected:!max-h-26cm",

  // /layout/stack.js
  "stack",
  "!stack",

  // /layout/visibility.js
  "visible",
  "invisible",
  "collapse",
  "v-collapse",
  "v-visible",
  "v-hidden",

  // /layout/z-index.js
  "z-base",
  "z-raised",
  "z-sticky",
  "z-10",
  "-z-10",
  "z-auto",
  "!z-modal",
  "even:!z-100",

  // :::::::::::::: SPACING ::::::::::::::

  // /spacing/gap.js
  "gap-0",
  "!gap-2",
  "gap-4",
  "gap-x-2.5",
  "lg:gap-5/2",

  // /spacing/gap-unit.js
  "gap-0px",
  "gap-53mm",
  "gap-x-12vw",
  "!gap-y-5%",
  "xxl:hover:gap-3",

  // /spacing/margin-unit.js
  "m-2px",
  "m-4.2px",
  "m-3/2px",
  "hover:m-3rem",
  "dark:md:hover:m-2.5em",

  // /spacing/margin.js
  "m-0",
  "!m-0",
  "md:m-auto",
  "hover:m-auto",
  "dark:md:hover:!m-auto",
  "m-1",
  "!m-2",
  "!-m-4",
  "dark:md:hover:!m-8",
  "m-2.5",
  "m-12/3",

  // /spacing/paddding-unit.js
  "p-4px",
  "p-3.2px",
  "p-3/2px",
  "!p-2",
  "dark:md:hover:p-4vw",

  // /spacing/padding.js
  "p-0",
  "!p-0",
  "dark:md:hover:!px-0",
  "p-1",
  "dark:md:hover:!p-2",
  "!py-2.5",
  "p-2/3",
  "ps-0",

  // :::::::::::::: TRANSFORM ::::::::::::::

  // /transform/rotate.js
  "rot-45",
  "rot-1/4turn",
  "-rot-180/3deg",
  "!rot-1/3",

  // /transform/scale.js
  "sc-110",
  "sc-15",
  "sc-x-12",
  "!sc-y-50.5",
  "sc-x-3/2",

  // /transform/translate.js
  "mv-x-10",
  "mv-y-20px",
  "-mv-x-10%",
  "!mv-x-50%",
  "mv-x-2px",
  "mv-2px",
  "mv-middle",
  "mv-x-middle",
  "-mv-middle",
  "!-mv-y-middle",
  "mv-1/2",
  "-mv-x-1/2",
  "!mv-y-1/3",
  "mv-x-1/2rem",

  // :::::::::::::: TYPOGRAPHY ::::::::::::::

  // /typography/font-family.js
  "ff-mono",
  "!ff-handwritten",

  // /typography/font-size-fluid.js
  "fs-fluid-1-2",
  "fs-fluid-0.8-1.5",
  "!fs-fluid-2-4rem",

  // /typography/font-size.js
  "fs-sm",
  "!fs-xl",
  "md:!fs-5xl",
  "fs-10px",
  "fs-5/2",
  "fs-5/2px",

  // /typography/font-style.js
  "italic",
  "not-italic",

  // /typography/font-weight.js
  "fw-thin",
  "!fw-350",
  "selected:!fw-bold",
  "bold",

  // /typography/heading.js
  "h1",
  "h2",
  "h3",
  "!h4",
  "hover:h5",
  "dark:portrait:hover:!h6",

  // /typography/letter-spacing.js
  "ls-md",
  "-ls-xl",
  "ls-12rem",
  "!ls-5.2px",
  "ls-5",
  "ls-3/2",
  "ls-0.5",
  "ls-12.3rem",

  // /typography/line-height.js
  "lh-none",
  "lh-5",
  "lh-2%",
  "lh-2/3",
  "!lh-xs",
  "md:lh-12px",

  // /typography/text-alignment.js
  "text-center",
  "text-start",
  "text-justify",
  "!text-end",

  // /typography/text-color.js
  "text-red",
  "text-transparent",
  "!text-transparent",
  "text-orange-800",
  "text-yellow/50",
  "text-title/50",
  "text-body-200",
  "!text-container-300/10",

  // /typography/text-decoration.js
  "td-u",
  "!td-s",
  "td-w-2",
  "!td-w-5.5",
  "td-w-3/2rem",
  "td-y-12",
  "!td-y-3.6",
  "!td-y-3.6vw",

  // /typography/text-transform.js
  "tt-capitalize",
  "tt-none",
  "!tt-lower",
  "tt-upper",

  // /typography/text-wrap.js
  "text-nowrap",
  "text-wrap",
  "!text-pretty",

  // /typography/vertical-align.js
  "va-baseline",
  "va-top",
  "va-middle",
  "va-bottom",
  "va-text-top",
  "va-text-bottom",
  "va-sub",
  "va-super",
  "va-0",
  "va-0.2em",
  "va-2px",
  "-va-0.1em",
  "!va-middle",
  "!-va-2px",
  "md:va-top",
  "hover:va-super",

  // /typography/white-space.js
  "ws-normal",
  "!ws-pre",

  // /typography/break-word.js
  "wb-normal",
  "wb-all",
  "wb-keep",
  "wb-word",

  // /typography/hyphens.js
  "hy-none",
  "hy-manual",
  "hy-auto",
  "!hy-auto",
  "md:hy-none",

  // /typography/overflow-wrap.js
  "ow-normal",
  "ow-break",
  "ow-anywhere",
  "!ow-anywhere",
  "md:ow-break",

  // /typography/list-style.js
  "list-none",
  "!list-none",
  "list-disc",
  "list-decimal",
  "list-inside",
  "!list-outside",
  "md:list-disc",

  // :::::::::::::: VARIANTS ::::::::::::::

  // /variants/children.js
  "*:mb-4",
  "*:!mb-4",
  "md:*:mb-4",
  "*:hover:mb-4",
  "hover:*:mb-4",
  "*:dark:mb-4",
];
