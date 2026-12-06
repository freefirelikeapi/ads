// +-------------------------------------------------------------------------+
// |                    REMOTE ADS CONFIGURATION FILE                        |
// |                                                                         |
// |   Hosted at: https://adscode-12u.pages.dev/ads.js                       |
// |   Every page loads only this one file:                                  |
// |     <script src="https://adscode-12u.pages.dev/ads.js" defer></script>  |
// |                                                                         |
// |   Edit here to update ads across all connected websites.                |
// |   Set any ..._ON = false to switch that unit off everywhere.            |
// +-------------------------------------------------------------------------+

// =========================================================================
//  AD CODES - ONLY CHANGE THE VALUES BELOW        Updated = v7
// =========================================================================

// Screens at or below this width get the mobile units, wider screens the
// desktop units. Only the matching pair is ever requested, so hidden ads
// never count as unseen impressions.
var MOBILE_BREAKPOINT = 768;

// 0  POPUNDER / POP-AD  (AdCash - aclib)
var POPUNDER_ON      = true;
var POPUNDER_LIB     = "//acscdn.com/script/aclib.js";
var POPUNDER_ZONE_ID = "12530542";

// 2️⃣ TOP BANNER — DESKTOP (728x90)
var BANNER_DESKTOP_ON = true;
var BANNER_DESKTOP_CODE = `
<script>
  atOptions = {
    'key' : '5f7417b0ba08a2c9d2ec5c1cff416499',
    'format' : 'iframe',
    'height' : 90,
    'width' : 728,
    'params' : {}
  };
</script>
<script src="https://avegogglerequest.com/5f7417b0ba08a2c9d2ec5c1cff416499/invoke.js"></script>
`;
// 3️⃣ TOP BANNER — MOBILE (320x50) 
var BANNER_MOBILE_ON = true;
var BANNER_MOBILE_CODE = `
<script>
  atOptions = {
    'key' : '26c683905a6a1b2103e2f8ad860fc75a',
    'format' : 'iframe',
    'height' : 50,
    'width' : 320,
    'params' : {}
  };
</script>
<script src="https://avegogglerequest.com/26c683905a6a1b2103e2f8ad860fc75a/invoke.js"></script>
`;

// 4️⃣ SIDEBAR AD 1 (300x250)
var SIDEBAR_1_ON = true;
var SIDEBAR_1_CODE = `
<script>
  atOptions = {
    'key' : '8e6bd034bb97d2b38f6bd48068232100',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script src="https://avegogglerequest.com/8e6bd034bb97d2b38f6bd48068232100/invoke.js"></script>
`;

// 5️⃣ SIDEBAR AD 2 (160x300)
var SIDEBAR_2_ON = true;
var SIDEBAR_2_CODE = `
<script>
  atOptions = {
    'key' : '2a713fdd512352506edcd2ce5c48e785',
    'format' : 'iframe',
    'height' : 300,
    'width' : 160,
    'params' : {}
  };
</script>
<script src="https://avegogglerequest.com/2a713fdd512352506edcd2ce5c48e785/invoke.js"></script>
`;

// 6️⃣ STICKY BOTTOM — DESKTOP (728x90) (Uses Top Banner Desktop Code)
var STICKY_DESKTOP_ON = true;

// 7️⃣ STICKY BOTTOM — MOBILE (320x50) (Uses Top Banner Mobile Code)
var STICKY_MOBILE_ON = true;

// =========================================================================
//  DO NOT MODIFY THE CODE BELOW! (Injection Logic)
// =========================================================================


function initAds() {
    var isMobile = window.matchMedia("(max-width: " + MOBILE_BREAKPOINT + "px)").matches;
    var adQueue = [];

    // Some pop networks drop a transparent full-screen catcher (#dontfoid) at
    // the highest possible z-index and never remove it, which swallows every
    // click on the host page. Let clicks through if one ever appears.
    function allowClicksThrough() {
        var st = document.createElement("style");
        st.textContent = "#dontfoid{pointer-events:none !important}";
        document.head.appendChild(st);
    }

    // AdCash needs two things the other networks did not: the aclib library
    // must finish loading before runPop() can be called, and the library looks
    // itself up by id="aclib". Loading it twice would fire two pops, so bail
    // out if the tag is already on the page.
    function runPopunder() {
        if (!POPUNDER_ON || !POPUNDER_ZONE_ID) return;
        if (document.getElementById("aclib")) return;

        var s = document.createElement("script");
        s.id = "aclib";
        s.type = "text/javascript";
        s.src = POPUNDER_LIB;
        s.async = true;

        s.onload = function () {
            try {
                if (window.aclib && typeof window.aclib.runPop === "function") {
                    window.aclib.runPop({ zoneId: POPUNDER_ZONE_ID });
                }
            } catch (e) {
                // A pop failure must never stop the banners below.
            }
        };
        s.onerror = function () {
            // Blocked by an adblocker. Nothing to do.
        };

        document.head.appendChild(s);
    }

    function queueAd(containerId, htmlContent, isOn) {
        if (!isOn || !htmlContent) return;
        if (!document.getElementById(containerId)) return;
        adQueue.push({ containerId: containerId, htmlContent: htmlContent });
    }

    async function processQueue() {
        for (var i = 0; i < adQueue.length; i++) {
            await injectAdPromise(adQueue[i].containerId, adQueue[i].htmlContent);
        }
    }
    // Sequentially injects ads to prevent global 'atOptions' conflicts
    function injectAdPromise(containerId, htmlContent) {
        return new Promise((resolve) => {
            var container = document.getElementById(containerId);
            if (!container) {
                resolve();
                return;
            }

            var temp = document.createElement('div');
            temp.innerHTML = htmlContent.trim();
            
            var scriptsToLoad = 0;
            var scriptsLoaded = 0;

            var originalWrite = document.write;
            var originalWriteln = document.writeln;

            function checkDone() {
                if (scriptsLoaded >= scriptsToLoad) {
                    // Restore document.write after this ad is loaded
                    document.write = originalWrite;
                    document.writeln = originalWriteln;
                    resolve();
                }
            }

            // Hijack document.write so ad networks don't overwrite the entire page
            document.write = function(content) {
                var writeTemp = document.createElement('div');
                writeTemp.innerHTML = content;
                while (writeTemp.firstChild) {
                    container.appendChild(writeTemp.firstChild);
                }
            };
            document.writeln = function(content) {
                document.write(content + '\\n');
            };

            var children = Array.from(temp.childNodes);
            for (let i = 0; i < children.length; i++) {
                let child = children[i];
                if (child.tagName === 'SCRIPT') {
                    let newScript = document.createElement('script');
                    Array.from(child.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
                    
                    if (child.src) {
                        scriptsToLoad++;
                        newScript.onload = () => { scriptsLoaded++; checkDone(); };
                        newScript.onerror = () => { scriptsLoaded++; checkDone(); };
                        container.appendChild(newScript);
                    } else if (child.innerHTML) {
                        newScript.innerHTML = child.innerHTML;
                        container.appendChild(newScript);
                    }
                } else {
                    container.appendChild(child);
                }
            }
            
            if (scriptsToLoad === 0) {
                document.write = originalWrite;
                document.writeln = originalWriteln;
                resolve();
            }
        });
    }

    // ---- run everything -------------------------------------------------
    allowClicksThrough();
    runPopunder();

    // Only the pair that matches this screen is requested.
    queueAd("ad-banner-desktop", BANNER_DESKTOP_CODE, BANNER_DESKTOP_ON && !isMobile);
    queueAd("ad-banner-mobile",  BANNER_MOBILE_CODE,  BANNER_MOBILE_ON  &&  isMobile);
    queueAd("ad-sidebar-1",      SIDEBAR_1_CODE,      SIDEBAR_1_ON);
    queueAd("ad-sidebar-2",      SIDEBAR_2_CODE,      SIDEBAR_2_ON);
    queueAd("ad-sticky-desktop", BANNER_DESKTOP_CODE, STICKY_DESKTOP_ON && !isMobile);
    queueAd("ad-sticky-mobile",  BANNER_MOBILE_CODE,  STICKY_MOBILE_ON  &&  isMobile);

    processQueue();
}

// Runs whether the file lands before or after DOMContentLoaded.
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAds);
} else {
    initAds();
}
