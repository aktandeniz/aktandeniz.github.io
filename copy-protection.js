(() => {
  "use strict";
  const editable = target => target instanceof Element && !!target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])");
  const protect = event => { if (!editable(event.target)) event.preventDefault(); };
  for (const type of ["contextmenu", "copy", "cut", "dragstart", "selectstart"]) {
    document.addEventListener(type, protect);
  }
  document.addEventListener("keydown", event => {
    if (editable(event.target) || event.altKey) return;
    if ((event.ctrlKey || event.metaKey) && ["a", "c", "s", "x"].includes(event.key.toLowerCase())) {
      event.preventDefault();
    }
  });
})();
