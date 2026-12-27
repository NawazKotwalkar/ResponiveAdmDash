const PAGE_SIZE = 25;
const prev = document.querySelector("#prev");
const next = document.querySelector("#next");
let filtered = [];
let page = 1;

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

prev.addEventListener("click", () => { page--; renderPage(); });
next.addEventListener("click", () => { page++; renderPage(); });