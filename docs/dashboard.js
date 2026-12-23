"use strict";
const number = new Intl.NumberFormat("en-US");
const decimal = new Intl.NumberFormat("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const compact = new Intl.NumberFormat("en-US", {notation: "compact", maximumFractionDigits: 2});
const byId = id => document.getElementById(id);
const filters = ["location", "size", "category"].map(byId);
const reset = byId("reset");


function aggregate(rows, dimension) {
  const groups = new Map();
  for (const row of rows) {
    const key = row[dimension];
    const totals = groups.get(key) ?? {sales: 0, visibility: 0};
    totals.sales += row[4];
    totals.visibility += row[6];
    groups.set(key, totals);
  }
  return [...groups].sort((a,b) => b[1].sales - a[1].sales);
}

const originalColors = ["#17269a", "#2c76cd", "#168eee", "#f7cd57"];

function renderPie(element, groups, donut) {
  const colors = donut ? originalColors : ["#168eee", "#17269a", "#f7cd57"];
  const total = groups.reduce((sum, [, value]) => sum + value.sales, 0);
  let end = 0;
  const view = document.createElement("div");
  view.className = "pie-view";
  const pie = document.createElement("div");
  pie.className = donut ? "pie donut" : "pie";
  pie.setAttribute("aria-hidden", "true");
  pie.style.background = "conic-gradient(" + groups.map(([, value], index) => {
    const start = end;
    end += value.sales / total * 100;
    return colors[index] + " " + start + "% " + end + "%";
  }).join(", ") + ")";
  const legend = document.createElement("ul");
  legend.className = "legend";
  for (const [index, [label, value]] of groups.entries()) {
    const item = document.createElement("li");
    const swatch = document.createElement("i");
    swatch.style.background = colors[index];
    const name = document.createElement("span");
    name.textContent = label;
    const detail = document.createElement("small");
    detail.textContent = compact.format(value.sales) + " (" + (value.sales / total * 100).toFixed(1) + "%)";
    item.append(swatch, name, detail);
    legend.append(item);
  }
  view.append(pie, legend);
  element.replaceChildren(view);
}

function renderColumns(element, groups) {
  const columns = document.createElement("ul");
  columns.className = "columns";
  for (const [label, value] of groups) {
    const item = document.createElement("li");
    const number = document.createElement("strong");
    number.textContent = compact.format(value.sales);
    const bar = document.createElement("i");
    bar.setAttribute("aria-hidden", "true");
    bar.style.height = (value.sales / groups[0][1].sales * 105) + "px";
    const name = document.createElement("span");
    name.textContent = label.replace("Supermarket Type", "Supermarket ");
    item.append(number, bar, name);
    columns.append(item);
  }
  element.replaceChildren(columns);
}

function renderBars(element, groups) {
  const max = groups[0]?.[1].sales || 1;
  element.replaceChildren(...groups.map(([label, data]) => {
    const item = document.createElement("li");
    const header = document.createElement("div");
    header.className = "bar-head";
    const name = document.createElement("span");
    name.textContent = label;
    const value = document.createElement("strong");
    value.textContent = compact.format(data.sales);
    value.title = decimal.format(data.sales);
    header.append(name, value);
    const track = document.createElement("span");
    track.className = "track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.className = "fill";
    fill.style.width = (data.sales / max * 100) + "%";
    track.append(fill);
    item.append(header, track);
    return item;
  }));
}

function renderScatter(groups) {
  const plot = document.createElement("div");
  plot.className = "plot";
  const maxSales = Math.max(...groups.map(([,v]) => v.sales)) * 1.08 || 1;
  const maxVisibility = Math.max(...groups.map(([,v]) => v.visibility)) * 1.08 || 1;
  const info = byId("pointInfo");
  info.textContent = "";
  for (const [className, value] of [["axis-top", compact.format(maxSales)], ["axis-zero", "0"]]) {
    const tick = document.createElement("span");
    tick.className = "axis " + className;
    tick.textContent = value;
    plot.append(tick);
  }
  for (const [name, value] of groups) {
    const dot = document.createElement("button");
    dot.type = "button";
    const size = 9 + Math.sqrt(value.sales / maxSales) * 14;
    dot.style.width = size + "px";
    dot.style.height = size + "px";
    dot.className = "dot";
    dot.style.left = (value.visibility / maxVisibility * 100) + "%";
    dot.style.bottom = (value.sales / maxSales * 100) + "%";
    const detail = name + " · Visibility " + decimal.format(value.visibility) + " · Sales " + decimal.format(value.sales);
    dot.title = detail;
    dot.setAttribute("aria-label", detail);
    dot.addEventListener("click", () => { info.textContent = detail; });
    plot.append(dot);
  }
  const caption = document.createElement("span");
  caption.className = "axis axis-x";
  caption.textContent = "Sum of item visibility (horizontal) · Total sales (vertical)";
  byId("scatter").replaceChildren(plot, caption);
}

function render(rows) {
  const active = filters.map(group => new Set([...group.querySelectorAll("input:checked")].map(input => input.value)));
  const filtered = rows.filter(row => active.every((values, i) => !values.size || values.has(row[i])));
  const total = filtered.reduce((sum, row) => sum + row[4], 0);
  const ratings = filtered.filter(row => row[5] !== null);
  byId("total").textContent = total >= 1e6 ? decimal.format(total / 1e6) + "M" : compact.format(total);
  byId("total").title = decimal.format(total);
  byId("average").textContent = filtered.length ? decimal.format(total / filtered.length) : "—";
  byId("count").textContent = number.format(filtered.length);
  byId("rating").textContent = ratings.length ? decimal.format(ratings.reduce((sum, row) => sum + row[5], 0) / ratings.length) : "—";
  byId("selection").textContent = number.format(filtered.length) + " of " + number.format(rows.length) + " records";
  reset.disabled = active.every(values => !values.size);
  byId("charts").hidden = filtered.length === 0;
  byId("empty").hidden = filtered.length > 0;
  if (!filtered.length) return;
  renderPie(byId("locationChart"), aggregate(filtered, 0), true);
  renderPie(byId("sizeChart"), aggregate(filtered, 1), false);
  renderColumns(byId("storeChart"), aggregate(filtered, 3));
  const categories = aggregate(filtered, 2);
  renderBars(byId("categoryChart"), categories);
  renderScatter(categories);
}

async function start() {
  const response = await fetch("sales.json?v=powerbi");
  if (!response.ok) throw new Error("Dataset unavailable");
  const rows = await response.json();
  filters.forEach((group, index) => {
    const values = [...new Set(rows.map(row => row[index]))].sort((a,b) => a.localeCompare(b));
    group.append(...values.map(value => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = value;
      label.append(input, document.createTextNode(value));
      return label;
    }));
    group.addEventListener("change", () => render(rows));
  });
  reset.addEventListener("click", () => {
    filters.forEach(group => group.querySelectorAll("input:checked").forEach(input => { input.checked = false; }));
    render(rows);
    filters[0].querySelector("input").focus();
  });
  render(rows);
}

start().catch(() => { byId("selection").textContent = "Could not load sales data. Refresh to try again."; });
