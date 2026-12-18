/*!
 * Karma as a Service: drop-in impact card widget.
 *
 * <div data-kaas-impact="imp_..." data-kaas-side="attendee"></div>
 * <script src="https://YOUR-KAAS-HOST/embed/kaas-widget.js" async></script>
 *
 * Replaces each placeholder with an iframe of the shareable impact card.
 * data-kaas-impact is the `impactId` returned by POST /api/v1/events.
 * data-kaas-side is "attendee" (default) or "expert".
 */
(function () {
  var script = document.currentScript || document.querySelector('script[src*="kaas-widget.js"]');
  if (!script) return;
  var origin = new URL(script.src, location.href).origin;
  var ID = /^imp_[a-f0-9]{32}$/;

  function mount(el) {
    var id = el.getAttribute("data-kaas-impact");
    if (!ID.test(id || "") || el.getAttribute("data-kaas-mounted")) return;
    var side = el.getAttribute("data-kaas-side") === "expert" ? "expert" : "attendee";
    var frame = document.createElement("iframe");
    frame.src = origin + "/embed/impact/" + id + "?as=" + side;
    frame.title = "Karma as a Service impact card";
    frame.loading = "lazy";
    frame.style.cssText = "width:100%;max-width:560px;border:0;display:block;height:440px";
    frame.setAttribute("referrerpolicy", "no-referrer");
    el.appendChild(frame);
    el.setAttribute("data-kaas-mounted", "1");
    window.addEventListener("message", function (e) {
      if (e.origin === origin && e.source === frame.contentWindow && e.data && e.data.kaas === "resize" && typeof e.data.height === "number") {
        frame.style.height = Math.min(Math.max(e.data.height + 8, 200), 1200) + "px";
      }
    });
  }

  function scan() {
    var nodes = document.querySelectorAll("[data-kaas-impact]");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan);
  else scan();
  window.KAAS = { mount: mount, scan: scan };
})();
