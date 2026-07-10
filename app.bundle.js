(() => {
  // node_modules/@vercel/analytics/dist/index.mjs
  var initQueue = () => {
    if (window.va) return;
    window.va = function a(...params) {
      if (!window.vaq) window.vaq = [];
      window.vaq.push(params);
    };
  };
  var name = "@vercel/analytics";
  var version = "2.0.1";
  function isBrowser() {
    return typeof window !== "undefined";
  }
  function detectEnvironment() {
    try {
      const env = "development";
      if (env === "development" || env === "test") {
        return "development";
      }
    } catch {
    }
    return "production";
  }
  function setMode(mode = "auto") {
    if (mode === "auto") {
      window.vam = detectEnvironment();
      return;
    }
    window.vam = mode;
  }
  function getMode() {
    const mode = isBrowser() ? window.vam : detectEnvironment();
    return mode || "production";
  }
  function isDevelopment() {
    return getMode() === "development";
  }
  function getScriptSrc(props) {
    if (props.scriptSrc) {
      return makeAbsolute(props.scriptSrc);
    }
    if (isDevelopment()) {
      return "https://va.vercel-scripts.com/v1/script.debug.js";
    }
    if (props.basePath) {
      return makeAbsolute(`${props.basePath}/insights/script.js`);
    }
    return "/_vercel/insights/script.js";
  }
  function loadProps(explicitProps, confString) {
    var _a;
    let props = explicitProps;
    if (confString) {
      try {
        props = {
          ...(_a = JSON.parse(confString)) == null ? void 0 : _a.analytics,
          ...explicitProps
        };
      } catch {
      }
    }
    setMode(props.mode);
    const dataset = {
      sdkn: name + (props.framework ? `/${props.framework}` : ""),
      sdkv: version
    };
    if (props.disableAutoTrack) {
      dataset.disableAutoTrack = "1";
    }
    if (props.viewEndpoint) {
      dataset.viewEndpoint = makeAbsolute(props.viewEndpoint);
    }
    if (props.eventEndpoint) {
      dataset.eventEndpoint = makeAbsolute(props.eventEndpoint);
    }
    if (props.sessionEndpoint) {
      dataset.sessionEndpoint = makeAbsolute(props.sessionEndpoint);
    }
    if (isDevelopment() && props.debug === false) {
      dataset.debug = "false";
    }
    if (props.dsn) {
      dataset.dsn = props.dsn;
    }
    if (props.endpoint) {
      dataset.endpoint = props.endpoint;
    } else if (props.basePath) {
      dataset.endpoint = makeAbsolute(`${props.basePath}/insights`);
    }
    return {
      beforeSend: props.beforeSend,
      src: getScriptSrc(props),
      dataset
    };
  }
  function makeAbsolute(url) {
    return url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/") ? url : `/${url}`;
  }
  function inject(props = {
    debug: true
  }, confString) {
    var _a;
    if (!isBrowser()) return;
    const { beforeSend, src, dataset } = loadProps(props, confString);
    initQueue();
    if (beforeSend) {
      (_a = window.va) == null ? void 0 : _a.call(window, "beforeSend", beforeSend);
    }
    if (document.head.querySelector(`script[src*="${src}"]`)) return;
    const script = document.createElement("script");
    script.src = src;
    for (const [key, value] of Object.entries(dataset)) {
      script.dataset[key] = value;
    }
    script.defer = true;
    script.onerror = () => {
      const errorMessage = isDevelopment() ? "Please check if any ad blockers are enabled and try again." : "Be sure to enable Web Analytics for your project and deploy again. See https://vercel.com/docs/analytics/quickstart for more information.";
      console.log(
        `[Vercel Web Analytics] Failed to load script from ${src}. ${errorMessage}`
      );
    };
    document.head.appendChild(script);
  }

  // app.js
  inject();
  var $ = (q) => document.querySelector(q);
  var statusEl = $("#status");
  var banner = $("#demoBanner");
  var map = L.map("map", { zoomControl: true }).setView([38.235, -85.73], 11);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);
  var palette = ["#ff4fa3", "#21d4e8", "#ffd447", "#7cff72", "#8f5cff"];
  var layers = {};
  var fileMap = {
    routes: "data/proposed_routes.geojson",
    stations: "data/proposed_stations.geojson",
    vehicles: "data/tarc_vehicle_snapshot.json",
    stops: "data/tarc_bus_stops.geojson",
    shelters: "data/tarc_bus_shelters.geojson",
    injury: "data/high_injury_network.geojson",
    railroads: "data/railroads.geojson",
    development: "data/development_zones.geojson",
    cameras: "data/traffic_cameras.geojson",
    roads: "data/major_roads.geojson",
    circulator: "data/urban_core_circulator.geojson",
    brt: "data/proposed_brt.geojson"
  };
  function safeName(p = {}) {
    return p.name || p.NAME || p.StopName || p.STOP_NAME || p.corridor || p.route || p.description || p.DESCRIPTION || "Louisville feature";
  }
  function pointMarker(color, radius = 5) {
    return (feature, latlng) => L.circleMarker(latlng, {
      radius,
      color: "#111",
      weight: 1,
      fillColor: color,
      fillOpacity: 0.9
    });
  }
  function popup(feature, layer) {
    const p = feature.properties || {};
    const details = Object.entries(p).slice(0, 5).map(([k, v]) => `<div><b>${k}:</b> ${String(v)}</div>`).join("");
    layer.bindPopup(`<h3>${safeName(p)}</h3>${details}`);
  }
  function lineStyle(key, feature) {
    if (key === "routes") {
      const phase = Number(feature?.properties?.phase || 1);
      return { color: palette[(phase - 1) % palette.length], weight: 7, opacity: 0.95 };
    }
    if (key === "circulator") return { color: "#ffd447", weight: 6, opacity: 0.95, dashArray: "3 5" };
    if (key === "brt") return { color: "#21d4e8", weight: 5, opacity: 0.88, dashArray: "10 6" };
    if (key === "injury") return { color: "#ff5b5b", weight: 4, opacity: 0.72 };
    if (key === "railroads") return { color: "#9d8aac", weight: 2, opacity: 0.65, dashArray: "5 6" };
    if (key === "roads") return { color: "#74697c", weight: 1, opacity: 0.35 };
    if (key === "development") return { color: "#ffd447", weight: 2, fillColor: "#ffd447", fillOpacity: 0.1 };
    return { color: "#fff", weight: 2 };
  }
  async function loadLayer(key) {
    try {
      const res = await fetch(fileMap[key]);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      let geo = await res.json();
      if (key === "vehicles" && !geo.type) {
        const rows = Array.isArray(geo) ? geo : geo.vehicles || geo.entity || [];
        geo = {
          type: "FeatureCollection",
          features: rows.map((v, i) => {
            const pos = v.position || v.vehicle?.position || v;
            return {
              type: "Feature",
              geometry: { type: "Point", coordinates: [Number(pos.longitude), Number(pos.latitude)] },
              properties: { name: `TARC vehicle ${v.id || v.vehicle?.vehicle?.id || i + 1}`, ...v }
            };
          }).filter((f) => Number.isFinite(f.geometry.coordinates[0]) && Number.isFinite(f.geometry.coordinates[1]))
        };
      }
      const options = {
        style: (f) => lineStyle(key, f),
        pointToLayer: key === "vehicles" ? pointMarker("#21d4e8", 6) : key === "stations" ? pointMarker("#ffd447", 7) : key === "stops" ? pointMarker("#ffffff", 2.5) : key === "shelters" ? pointMarker("#7cff72", 4) : key === "cameras" ? pointMarker("#8f5cff", 4) : void 0,
        onEachFeature: popup
      };
      layers[key] = L.geoJSON(geo, options);
      const checked = document.querySelector(`[data-layer="${key}"]`)?.checked;
      if (checked) layers[key].addTo(map);
      return geo.features?.length || 0;
    } catch (err) {
      console.error(`Could not load ${key}`, err);
      return -1;
    }
  }
  async function boot() {
    const keys = Object.keys(fileMap);
    const results = await Promise.all(keys.map(loadLayer));
    const ok = results.filter((n) => n >= 0).length;
    const features = results.filter((n) => n > 0).reduce((a, b) => a + b, 0);
    statusEl.textContent = `${ok}/${keys.length} layers loaded \u2022 ${features.toLocaleString()} mapped features`;
    if (layers.routes) {
      try {
        map.fitBounds(layers.routes.getBounds(), { padding: [20, 20] });
      } catch {
      }
    }
  }
  boot();
  document.querySelectorAll("[data-layer]").forEach((box) => {
    box.addEventListener("change", () => {
      const layer = layers[box.dataset.layer];
      if (!layer) return;
      box.checked ? layer.addTo(map) : map.removeLayer(layer);
    });
  });
  var stories = {
    west: {
      title: "West Louisville is a core anchor",
      text: "Shawnee, Portland, Russell, California, Park DuValle, and nearby neighborhoods deserve direct, frequent access to downtown, healthcare, education, airport jobs, and east-side employment\u2014not a token branch.",
      center: [38.258, -85.807],
      zoom: 12
    },
    tourism: {
      title: "Tourism without parking stress",
      text: "Downtown, Waterfront, NuLu, Baxter Avenue, and the Highlands work as one easy visitor district, while the same service supports restaurant workers, artists, students, and residents.",
      center: [38.245, -85.715],
      zoom: 12
    },
    airport: {
      title: "A reliable line to major jobs",
      text: "The airport, Expo Center, Churchill Downs, UofL, and UPS form a powerful employment and visitor corridor connected to frequent neighborhood buses.",
      center: [38.195, -85.735],
      zoom: 12
    },
    access: {
      title: "Accessibility is the default",
      text: "Level boarding, tactile guidance, audible information, shade, seating, safer crossings, and timed transfers make the whole network easier for disabled riders, families, seniors, and travelers with luggage.",
      center: [38.235, -85.73],
      zoom: 11
    }
  };
  document.querySelectorAll(".story").forEach((btn) => btn.addEventListener("click", () => {
    const s = stories[btn.dataset.story];
    $("#storyCard").innerHTML = `<h2>${s.title}</h2><p>${s.text}</p>`;
    map.flyTo(s.center, s.zoom, { duration: 1.2 });
  }));
  var demoTimer;
  var demoSteps = [
    { msg: "1/6 \u2014 Start with today\u2019s TARC network and real vehicle positions.", center: [38.24, -85.76], zoom: 11, layer: "vehicles" },
    { msg: "2/6 \u2014 Make West Louisville a primary network anchor.", center: [38.258, -85.807], zoom: 12, story: "west" },
    { msg: "3/6 \u2014 Link Downtown, NuLu, and the Highlands as a visitor and local-business district.", center: [38.245, -85.715], zoom: 12, story: "tourism" },
    { msg: "4/6 \u2014 Connect workers to UofL, Churchill, the airport, Expo, and UPS.", center: [38.195, -85.735], zoom: 12, story: "airport" },
    { msg: "5/6 \u2014 Pair transit with safer High Injury Network streets.", center: [38.22, -85.74], zoom: 11, layer: "injury" },
    { msg: "6/6 \u2014 One accessible, frequent bus-and-train network. Louisville\u2019s future is boarding.", center: [38.235, -85.73], zoom: 11, story: "access" }
  ];
  $("#demoBtn").addEventListener("click", () => {
    clearInterval(demoTimer);
    let i = 0;
    banner.classList.remove("hidden");
    const show = () => {
      const d = demoSteps[i];
      banner.textContent = d.msg;
      map.flyTo(d.center, d.zoom, { duration: 1.1 });
      if (d.layer && layers[d.layer] && !map.hasLayer(layers[d.layer])) layers[d.layer].addTo(map);
      if (d.story) {
        const s = stories[d.story];
        $("#storyCard").innerHTML = `<h2>${s.title}</h2><p>${s.text}</p>`;
      }
      i++;
      if (i >= demoSteps.length) {
        clearInterval(demoTimer);
        setTimeout(() => banner.classList.add("hidden"), 3500);
      }
    };
    show();
    demoTimer = setInterval(show, 4500);
  });
  $("#screenshotBtn").addEventListener("click", () => {
    document.body.classList.toggle("screenshot");
    setTimeout(() => map.invalidateSize(), 200);
  });
})();
