/* 🛡 lsh-no-copy-wire.js — tells js/lsh-no-copy.js who is signed in on this course.
   A trainee's session (state.traineeId from js/ip-session.js, not an admin) turns the trainee protections on, with the
   trainee's name in the watermark; a trainer (state.isAdmin, the admin password or the Portal's admin ticket, including
   Switch View's trainee view) and nobody signed in leave the page unrestricted.
   js/ip-session.js draws every page through IPApp.route() (its render(): a sign-in, a restored session, a Portal ticket,
   Sign out and a revoked access all end there), so this follows IPApp.route. Load it after index.html's main script. */
(function () {
  "use strict";
  if (!window.lshNoCopy || !window.IPApp || typeof window.IPApp.route !== "function") return;
  var last = "";
  function sync() {
    var s = window.state || {}, role = "", name = "";
    if (s.isAdmin) role = "trainer";
    else if (s.traineeId && s.authToken) {
      role = "trainee";
      name = (s.trainee && (s.trainee.fullName || s.trainee.name)) || String(s.traineeId).split("--")[0];
    }
    var key = role + "|" + name;
    if (key === last) return;
    last = key;
    window.lshNoCopy.setUser(role ? { role: role, name: name } : null);
  }
  var route0 = window.IPApp.route;
  window.IPApp.route = function () {
    var r = route0.apply(this, arguments);
    sync();
    return r;
  };
  addEventListener("hashchange", sync);
  sync();
})();
