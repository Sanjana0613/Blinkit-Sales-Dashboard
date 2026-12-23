"use strict";
const number = new Intl.NumberFormat("en-US");
const decimal = new Intl.NumberFormat("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
const compact = new Intl.NumberFormat("en-US", {notation: "compact", maximumFractionDigits: 2});
const byId = id => document.getElementById(id);
const filters = ["location", "size", "category"].map(byId);
const reset = byId("reset");
const chartList = [["locationChart", 0], ["sizeChart", 1], ["storeChart", 3], ["categoryChart", 2]];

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
  const active = filters.map(select => select.value);
  const filtered = rows.filter(row => active.every((value, i) => !value || value === row[i]));
  const total = filtered.reduce((sum, row) => sum + row[4], 0);
  const ratings = filtered.filter(row => row[5] !== null);
  byId("total").textContent = compact.format(total);
  byId("total").title = decimal.format(total);
  byId("average").textContent = filtered.length ? decimal.format(total / filtered.length) : "—";
  byId("count").textContent = number.format(filtered.length);
  byId("rating").textContent = ratings.length ? decimal.format(ratings.reduce((sum, row) => sum + row[5], 0) / ratings.length) : "—";
  byId("selection").textContent = number.format(filtered.length) + " of " + number.format(rows.length) + " records";
  reset.disabled = active.every(value => !value);
  byId("charts").hidden = filtered.length === 0;
  byId("empty").hidden = filtered.length > 0;
  if (!filtered.length) return;
  for (const [id, dimension] of chartList) renderBars(byId(id), aggregate(filtered, dimension));
  renderScatter(aggregate(filtered, 2));
}

async function start() {
  const response = await fetch("sales.json");
  if (!response.ok) throw new Error("Dataset unavailable");
  const rows = await response.json();
  filters.forEach((select, index) => {
    const values = [...new Set(rows.map(row => row[index]))].sort((a,b) => a.localeCompare(b));
    select.append(...values.map(value => new Option(value, value)));
    select.addEventListener("change", () => render(rows));
  });
  reset.addEventListener("click", () => {
    filters.forEach(select => { select.value = ""; });
    render(rows);
    filters[0].focus();
  });
  render(rows);
}

start().catch(() => { byId("selection").textContent = "Could not load sales data. Refresh to try again."; });
