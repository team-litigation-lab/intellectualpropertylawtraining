// data/course.js assigns window.COURSE; in the Worker, window is the global scope
globalThis.window = globalThis.window || globalThis;
