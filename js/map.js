document.addEventListener("DOMContentLoaded", () => {
  initWorldMap();
});

function createTooltip(container) {
  return d3.select(container)
    .append("div")
    .attr("class", "viz-tooltip");
}

function positionTooltip(tooltip, event, container) {
  const [x, y] = d3.pointer(event, container);
  const bounds = container.getBoundingClientRect();
  const left = Math.min(x + 12, bounds.width - 220);
  tooltip
    .style("left", Math.max(8, left) + "px")
    .style("top", Math.max(8, y - 52) + "px");
}

function getCarbonClass(val) {
  if (val == null) return "carbon-nodata";
  if (val < 100)   return "carbon-low";
  if (val < 250)   return "carbon-midlow";
  if (val < 400)   return "carbon-mid";
  if (val < 550)   return "carbon-high";
  return "carbon-vhigh";
}

function initWorldMap() {
  // Average electricity grid carbon intensity (gCO2/kWh) keyed by ISO numeric ID
  const carbonByCountry = {
    "840": { name: "United States", val: 385 },
    "124": { name: "Canada", val: 120 },
    "076": { name: "Brazil", val: 88 },
    "826": { name: "United Kingdom", val: 215 },
    "250": { name: "France", val: 58 },
    "276": { name: "Germany", val: 365 },
    "380": { name: "Italy", val: 315 },
    "724": { name: "Spain", val: 175 },
    "528": { name: "Netherlands", val: 295 },
    "372": { name: "Ireland", val: 280 },
    "578": { name: "Norway", val: 28 },
    "752": { name: "Sweden", val: 42 },
    "246": { name: "Finland", val: 68 },
    "616": { name: "Poland", val: 645 },
    "352": { name: "Iceland", val: 15 },
    "156": { name: "China", val: 540 },
    "356": { name: "India", val: 635 },
    "392": { name: "Japan", val: 465 },
    "410": { name: "South Korea", val: 415 },
    "036": { name: "Australia", val: 515 },
    "702": { name: "Singapore", val: 408 },
    "458": { name: "Malaysia", val: 560 },
    "360": { name: "Indonesia", val: 620 },
    "784": { name: "United Arab Emirates", val: 440 },
    "682": { name: "Saudi Arabia", val: 585 },
    "710": { name: "South Africa", val: 690 },
    "643": { name: "Russia", val: 425 },
    "398": { name: "Kazakhstan", val: 610 },
    "484": { name: "Mexico", val: 430 },
    "032": { name: "Argentina", val: 310 },
    "152": { name: "Chile", val: 295 }
  };

  // Major global AI & cloud data centre hubs (lon, lat, est. capacity MW)
  const hubs = [
    { name: "Northern Virginia (Ashburn)", coords: [-77.49, 39.04], mw: 4200, grid: "385 gCO2/kWh (US East)" },
    { name: "Silicon Valley / Bay Area",   coords: [-121.95, 37.35], mw: 1150, grid: "210 gCO2/kWh (California)" },
    { name: "Dallas-Fort Worth",           coords: [-96.80, 32.78], mw: 1450, grid: "375 gCO2/kWh (ERCOT)" },
    { name: "Phoenix / Mesa",              coords: [-112.07, 33.45], mw: 1100, grid: "390 gCO2/kWh (High WUE)" },
    { name: "Dublin",                      coords: [-6.26, 53.35],  mw: 1350, grid: "280 gCO2/kWh (Ireland)" },
    { name: "Frankfurt",                   coords: [8.68, 50.11],   mw: 1200, grid: "365 gCO2/kWh (Germany)" },
    { name: "London",                      coords: [-0.12, 51.51],  mw: 1400, grid: "215 gCO2/kWh (UK)" },
    { name: "Amsterdam",                   coords: [4.90, 52.37],   mw: 950,  grid: "295 gCO2/kWh (Netherlands)" },
    { name: "Nordics (Stockholm / Oslo)",  coords: [14.5, 60.5],    mw: 680,  grid: "28–42 gCO2/kWh (Hydro/Wind)" },
    { name: "Milan",                       coords: [9.19, 45.46],   mw: 420,  grid: "315 gCO2/kWh (Italy)" },
    { name: "Singapore",                   coords: [103.82, 1.35],  mw: 1050, grid: "408 gCO2/kWh (Tropical WUE)" },
    { name: "Tokyo",                       coords: [139.69, 35.69], mw: 1300, grid: "465 gCO2/kWh (Japan)" },
    { name: "Beijing / Zhangjiakou",       coords: [116.40, 39.90], mw: 2600, grid: "540 gCO2/kWh (China)" },
    { name: "Mumbai",                      coords: [72.88, 19.08],  mw: 850,  grid: "635 gCO2/kWh (India)" }
  ];

  const container = document.getElementById("chart-world-map");
  const tooltip = createTooltip(container);

  const width = 920, height = 470;
  const svg = d3.select(container).append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("role", "img")
    .attr("aria-label", "World choropleth map of electricity grid carbon intensity with proportional bubbles for major data centre hubs");

  const spherePath = svg.append("path").datum({ type: "Sphere" }).attr("class", "map-sphere");
  const graticulePath = svg.append("path").datum(d3.geoGraticule10()).attr("class", "map-graticule");
  const countriesG = svg.append("g");
  const hubsG = svg.append("g");

  const rScale = d3.scaleSqrt().domain([0, 4500]).range([0, 18]);

  function getProjection(type) {
  if (type === "equalEarth") {
    return d3.geoEqualEarth().fitSize([width - 20, height - 20], { type: "Sphere" });
  }
  if (type === "mercator") {
    return d3.geoMercator()
      .scale(138)
      .translate([width / 2, height / 1.52])
      .clipExtent([[10, 10], [width - 10, height - 10]]);
  }
  return d3.geoNaturalEarth1().fitSize([width - 20, height - 20], { type: "Sphere" });
  }

  d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then(world => {
    const countries = topojson.feature(world, world.objects.countries).features;

    function draw(projType) {
      const projection = getProjection(projType);
      const path = d3.geoPath().projection(projection);

      spherePath.attr("d", path);
      graticulePath.attr("d", path);

      countriesG.selectAll("path")
        .data(countries)
        .join("path")
        .attr("d", path)
        .attr("class", d => {
          const entry = carbonByCountry[d.id];
          return `map-country ${getCarbonClass(entry ? entry.val : null)}`;
        })
        .on("mousemove", (event, d) => {
          const entry = carbonByCountry[d.id];
          const label = entry
            ? `<strong>${entry.name}</strong><br>Grid intensity: ${entry.val} gCO2/kWh`
            : `<strong>${d.properties.name || "Country"}</strong><br>Grid intensity: No data`;
          tooltip.classed("visible", true).html(label);
          positionTooltip(tooltip, event, container);
        })
        .on("mouseleave", () => tooltip.classed("visible", false));

      hubsG.selectAll("circle")
        .data(hubs)
        .join("circle")
        .attr("class", "hub-bubble")
        .attr("cx", d => {
          const p = projection(d.coords);
          return p ? p[0] : -100;
        })
        .attr("cy", d => {
          const p = projection(d.coords);
          return p ? p[1] : -100;
        })
        .attr("r", d => rScale(d.mw))
        .on("mousemove", (event, d) => {
          tooltip.classed("visible", true)
            .html(`<strong>${d.name}</strong><br>Est. capacity: ${d.mw.toLocaleString()} MW<br>Grid: ${d.grid}`);
          positionTooltip(tooltip, event, container);
        })
        .on("mouseleave", () => tooltip.classed("visible", false));
    }

    draw("naturalEarth");

    document.getElementById("projection-select").addEventListener("change", (e) => {
      draw(e.target.value);
    });

    document.getElementById("toggle-hubs").addEventListener("change", (e) => {
      hubsG.style("display", e.target.checked ? null : "none");
    });
  }).catch(() => {
    container.innerHTML = `<p class="chart-note">Unable to load world map boundaries. Please check your internet connection or serve via a local server.</p>`;
  });
}