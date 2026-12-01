/** Whether this is a developer's own machine: the kit's drawing board and the "Run a Check now" button exist only there. */
export const isLocal = typeof location !== "undefined" && location.hostname === "localhost";
