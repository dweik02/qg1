const SHOW_LOG = /[?&]log=1(?:&|$)/.test(location.search);

const logger = {
  verbose: SHOW_LOG,

  init() {
    this.console = document.getElementById('console');
    // Hide console completely. Enable with ?log=1
    if (!SHOW_LOG) {
      try {
        if (this.console) {
          this.console.setAttribute(
            'style',
            'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;' +
              'overflow:hidden;opacity:0;pointer-events:none;',
          );
        }
      } catch (e) {}
    }
  },
  info(msg) {
    this.log('[+]', String(msg));
  },
  error(msg) {
    this.log('[-]', String(msg));
  },
  debug(msg) {
    if (this.verbose) this.log('[*]', String(msg));
  },
  log(prefix, msg) {
    if (!SHOW_LOG || !this.console) return;
    this.console.append(prefix + ' ' + String(msg).replace(/\n/g, '\n' + prefix + ' ') + '\n');
    this.console.scrollTop = this.console.scrollHeight;
  },
};

function hostOk() {
  var m = document.getElementById("msgs") || document.getElementById("msg");
  if (m) m.innerHTML = "GoldHEN v2.4b19.2 Loaded ...";
}
function hostFail() {
  var m = document.getElementById("msgs") || document.getElementById("msg");
  if (m) {
    m.innerHTML = "Failed to Load! Restart Your Console ...";
    m.style.color = "yellow";
  }
}
function hostAlready() {
  var m = document.getElementById("msgs") || document.getElementById("msg");
  if (m) m.innerHTML = "GoldHEN is Already Loaded ...";
}

window.onerror = function (message, source, line, column, error) {
  var msg = message;
  if (error && error.stack) msg += '\n' + error.stack;
  else msg += '\n@' + source + ':' + line + ':' + column;
  logger.error(msg);
  hostFail();
  return true;
};

window.onunhandledrejection = function (event) {
  var err = event.reason;
  var msg = err && err.message ? err.message : String(err);
  if (err && err.stack) msg += '\n' + err.stack;
  logger.error(msg);
  hostFail();
};

function load_script(src) {
  return new Promise(function (resolve, reject) {
    var script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = function () {
      reject(new Error('Failed to load script: ' + src));
    };
    document.head.appendChild(script);
  });
}

async function load_file(src) {
  var res = await fetch(src);
  if (!res.ok) {
    throw new Error('HTTP ' + res.status + ': ' + src);
  }
  var buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

async function main() {
  try {
    await new Promise(function (r) { setTimeout(r, 100); });
    await load_script('wobkot/misc.js');

    version.init();

    switch (version.console) {
      case 4:
        await load_script('wobkot/ps4/impl.js');
        break;
      case 5:
        await load_script('wobkot/ps5/impl.js');
        break;
      default:
        throw new Error('Unsupported console ' + version.console);
    }

    await load_script('wobkot/userland.js');
    await userland_main();

    await load_script('wobkot/kernel.js');
    await kernel_main();
  } catch (e) {
    logger.error((e && e.message) || String(e));
    hostFail();
  }
}

logger.init();
main();


/* Persistent logo watermark: injected by customization; safe in Worker contexts. */
(function () {
  if (typeof document === "undefined") return;
  function keepLogoWatermark() {
    if (!document.body || document.getElementById("qg-logo-watermark")) return;
    var mark = document.createElement("div");
    mark.id = "qg-logo-watermark";
    mark.setAttribute("aria-hidden", "true");
    mark.style.cssText =
      "position:fixed;inset:0;z-index:0;pointer-events:none;" +
      "background-image:url('logo.webp');background-position:center center;" +
      "background-repeat:no-repeat;background-size:min(48vw,48vh,520px);" +
      "opacity:.30;filter:drop-shadow(0 0 24px rgba(190,28,48,.45));";
    document.body.appendChild(mark);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", keepLogoWatermark, { once: true });
  } else {
    keepLogoWatermark();
  }
  if (typeof MutationObserver !== "undefined" && document.documentElement) {
    new MutationObserver(keepLogoWatermark).observe(document.documentElement, {
      childList: true, subtree: true
    });
  }
})();

