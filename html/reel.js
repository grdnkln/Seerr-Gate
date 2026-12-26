/* Login-style backdrop reel: crossfade every 6s, same timing and scrim as Seerr. */
(function () {
  var BACKDROPS = [
    "/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg",
    "/s3TBrRGB1iav7gFOCNx3H31MoES.jpg",
    "/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg",
    "/nHf61UzkfFno5X1ofIhugCPus2R.jpg",
    "/rLb2cwF3Pazuxaj0sRXQ037tGI1.jpg",
    "/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg",
    "/AaV1YIdWKnjAIAOe8UUKBFm327v.jpg",
    "/jYEW5xZkZk2WTrdbMGAPFuBqbDc.jpg",
    "/s16H6tpK2utvwDtzZ8Qy4qm5Emw.jpg",
    "/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg",
    "/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg",
    "/9faGSFi5jam6pDWGNd0p8JcJgXQ.jpg",
    "/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
    "/620hnMVLu6RSZW6a5rwO8gqpt0t.jpg",
    "/t5zCBSB5xMDKcDqe91qahCOUYVV.jpg",
  ];

  var ROTATION_MS = 6000;
  var reel = document.getElementById("reel");
  if (!reel || !BACKDROPS.length) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wide = window.matchMedia("(min-width: 900px)").matches;
  var size = wide ? "w1280" : "w780";

  function src(path) {
    return "https://image.tmdb.org/t/p/" + size + path;
  }

  for (var i = BACKDROPS.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var swap = BACKDROPS[i];
    BACKDROPS[i] = BACKDROPS[j];
    BACKDROPS[j] = swap;
  }

  var layers = [0, 1].map(function () {
    var slide = document.createElement("div");
    slide.className = "slide";
    var img = document.createElement("img");
    img.alt = "";
    var shade = document.createElement("div");
    shade.className = "shade";
    slide.appendChild(img);
    slide.appendChild(shade);
    reel.appendChild(slide);
    return slide;
  });

  var cursor = 0;
  var shown = 1;
  var timer = 0;
  var attempts = 0;
  var loading = false;

  function show() {
    if (loading) return;
    loading = true;
    var incomingIndex = 1 - shown;
    var incoming = layers[incomingIndex];
    var img = incoming.querySelector("img");
    var loader = new Image();

    loader.onload = function () {
      attempts = 0;
      loading = false;
      img.src = loader.src;
      incoming.classList.add("is-active");
      layers[shown].classList.remove("is-active");
      shown = incomingIndex;
    };

    loader.onerror = function () {
      loading = false;
      attempts += 1;
      if (attempts >= BACKDROPS.length) return;
      cursor = (cursor + 1) % BACKDROPS.length;
      show();
    };

    loader.src = src(BACKDROPS[cursor]);
  }

  function schedule() {
    if (timer || reduce) return;
    timer = window.setInterval(function () {
      cursor = (cursor + 1) % BACKDROPS.length;
      show();
    }, ROTATION_MS);
  }

  show();
  schedule();

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      window.clearInterval(timer);
      timer = 0;
      return;
    }
    schedule();
  });
})();
