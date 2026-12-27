const PAGE_SIZE = 25;
let orders = [];
let filtered = [];
let page = 1;

const rows = document.querySelector("#order-rows");
const chart = document.querySelector("#chart");
const search = document.querySelector("#search");
const statusFilter = document.querySelector("#status-filter");
const prev = document.querySelector("#prev");
const next = document.querySelector("#next");

const money = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
});

const total = (list) => list.reduce((sum, o) => sum + o.amount, 0);

function renderKpis(list) {
  const valid = list.filter((o) => o.status !== "Cancelled");
  const revenue = total(valid);
  document.querySelector("#revenue").textContent = money.format(revenue);
  document.querySelector("#count").textContent = list.length;
  document.querySelector("#average").textContent =
    money.format(valid.length ? revenue / valid.length : 0);
}

function renderChart(list) {
  const data = ["Paid", "Pending", "Cancelled"].map((status) => ({
    status,
    value: total(list.filter((o) => o.status === status)),
  }));
  const max = Math.max(...data.map((d) => d.value), 1);

  chart.replaceChildren();
  for (const { status, value } of data) {
    const bar = document.createElement("div");
    bar.className = "bar";
    const label = document.createElement("span");
    const track = document.createElement("div");
    const fill = document.createElement("div");
    const amount = document.createElement("span");

    label.textContent = status;
    fill.className = "fill";
    fill.style.width = `${(value / max) * 100}%`;
    amount.textContent = money.format(value);

    track.append(fill);
    bar.append(label, track, amount);
    chart.append(bar);
  }
}

function showMessage(text) {
  rows.replaceChildren();
  const cell = rows.insertRow().insertCell();
  cell.colSpan = 4;
  cell.textContent = text;
}

function renderTable(list) {
  if (!list.length) {
    showMessage("No matching orders.");
    return;
  }
  rows.replaceChildren();
  for (const o of list) {
    const row = rows.insertRow();
    for (const value of [o.id, o.customer, o.status, money.format(o.amount)]) {
      row.insertCell().textContent = value;
    }
  }
}

function renderPage() {
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  renderTable(filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
  document.querySelector("#page-info").textContent = `Page ${page} of ${pages}`;
  prev.disabled = page === 1;
  next.disabled = page === pages;
}

function update() {
  const term = search.value.trim().toLowerCase();
  filtered = orders.filter(
    (o) =>
      o.customer.toLowerCase().includes(term) &&
      (statusFilter.value === "all" || o.status === statusFilter.value)
  );
  page = 1;
  renderKpis(filtered);
  renderChart(filtered);
  renderPage();
}

async function loadOrders() {
  search.disabled = statusFilter.disabled = true;
  showMessage("Loading orders…");
  try {
    const response = await fetch("data/orders.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    orders = await response.json();
    search.disabled = statusFilter.disabled = false;
    update();
  } catch (error) {
    console.error(error);
    showMessage("Couldn't load orders.");
  }
}

prev.addEventListener("click", () => { page--; renderPage(); });
next.addEventListener("click", () => { page++; renderPage(); });
search.addEventListener("input", update);
statusFilter.addEventListener("change", update);
loadOrders();