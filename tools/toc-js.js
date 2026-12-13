// "On this page" as a native disclosure: closed on phones and tablets, open as a rail from 1024px. The script sits
// just after its <details> and opens or closes it with the screen width (Phase 2 page templates, December 2026).
"use strict";
module.exports = `(function(){var d=document.currentScript.previousElementSibling,m=matchMedia("(min-width:1024px)");if(!d||d.tagName!=="DETAILS")return;function f(){d.open=m.matches}f();if(m.addEventListener)m.addEventListener("change",f)})()`;
