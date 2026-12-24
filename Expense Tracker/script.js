const form = document.getElementById("transaction-form");
const tableBody = document.getElementById("transaction-table");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const balanceEl = document.getElementById("balance");
const monthFilter = document.getElementById("month-filter");
const darkToggle = document.getElementById("darkModeToggle");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editing = null; // transaction currently being edited
let barChart = null;
let pieChart = null;

// Show user text as plain text, never as HTML
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// "YYYY-MM" in the user's own time zone (same format as the month filter)
function monthKey(isoDate) {
  const d = new Date(isoDate);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const description = document.getElementById("description").value.trim();

  if (!type || !category || isNaN(amount)) return;

  if (editing) {
    // Update in place and keep the original date
    Object.assign(editing, { type, category, amount, description });
    stopEditing();
  } else {
    transactions.push({
      type,
      category,
      amount,
      description,
      date: new Date().toISOString()
    });
  }

  localStorage.setItem("transactions", JSON.stringify(transactions));
  form.reset();
  renderTransactions();
});

monthFilter.addEventListener("change", renderTransactions);

function renderTransactions() {
  const selectedMonth = monthFilter.value;
  tableBody.innerHTML = "";

  let totalIncome = 0;
  let totalExpense = 0;
  let filtered = transactions;

  if (selectedMonth) {
    filtered = transactions.filter(t => monthKey(t.date) === selectedMonth);
  }

  filtered.forEach((t) => {
    // Position in the full list, so buttons stay correct while a filter is on
    const index = transactions.indexOf(t);
    const row = document.createElement("tr");
    const date = new Date(t.date);
    row.innerHTML = `
      <td>${date.toLocaleDateString()}</td>
      <td>${t.type}</td>
      <td>${escapeHTML(t.category)}</td>
      <td>₹${t.amount.toFixed(2)}</td>
      <td>${escapeHTML(t.description)}</td>
      <td class="actions">
        <button class="edit" onclick="editTransaction(${index})">Edit</button>
        <button class="delete" onclick="deleteTransaction(${index})">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);

    if (t.type === "Income") totalIncome += t.amount;
    else totalExpense += t.amount;
  });

  incomeEl.textContent = totalIncome.toFixed(2);
  expenseEl.textContent = totalExpense.toFixed(2);
  balanceEl.textContent = (totalIncome - totalExpense).toFixed(2);

  renderCharts(filtered);
}

function deleteTransaction(index) {
  if (confirm("Are you sure you want to delete this transaction?")) {
    const [removed] = transactions.splice(index, 1);
    if (removed === editing) {
      form.reset();
      stopEditing();
    }
    localStorage.setItem("transactions", JSON.stringify(transactions));
    renderTransactions();
  }
}

function editTransaction(index) {
  const t = transactions[index];
  document.getElementById("type").value = t.type;
  document.getElementById("category").value = t.category;
  document.getElementById("amount").value = t.amount;
  document.getElementById("description").value = t.description;

  // The entry stays saved until the user submits the change
  editing = t;
  form.querySelector("button[type=submit]").textContent = "Save Changes";
}

function stopEditing() {
  editing = null;
  form.querySelector("button[type=submit]").textContent = "Add Transaction";
}

function renderCharts(data) {
  const monthlyTotals = {};
  const categoryTotals = {};

  data.forEach(t => {
    const month = new Date(t.date).toLocaleString('default', { month: 'short' });
    monthlyTotals[month] = (monthlyTotals[month] || 0) + t.amount;
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  const barCtx = document.getElementById("barChart").getContext("2d");
  const pieCtx = document.getElementById("pieChart").getContext("2d");

  if (barChart) barChart.destroy();
  if (pieChart) pieChart.destroy();

  barChart = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: Object.keys(monthlyTotals),
      datasets: [{
        label: '₹ Amount',
        data: Object.values(monthlyTotals),
        backgroundColor: '#27ae60'
      }]
    }
  });

  pieChart = new Chart(pieCtx, {
    type: 'pie',
    data: {
      labels: Object.keys(categoryTotals),
      datasets: [{
        data: Object.values(categoryTotals),
        backgroundColor: ['#3498db', '#e74c3c', '#9b59b6', '#f1c40f', '#2ecc71']
      }]
    }
  });
}

// Quote a CSV value so commas, quotes and new lines stay in one column
function csvCell(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function exportCSV() {
  let csv = "Date,Type,Category,Amount,Description\n";
  transactions.forEach(t => {
    const date = new Date(t.date).toLocaleDateString();
    csv += [date, t.type, t.category, t.amount, t.description].map(csvCell).join(",") + "\n";
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "expense_tracker.csv";
  link.click();
}

// Dark Mode
if (localStorage.getItem("darkMode") === "enabled") {
  document.body.classList.add("dark");
  darkToggle.checked = true;
}

darkToggle.addEventListener("change", () => {
  if (darkToggle.checked) {
    document.body.classList.add("dark");
    localStorage.setItem("darkMode", "enabled");
  } else {
    document.body.classList.remove("dark");
    localStorage.setItem("darkMode", "disabled");
  }
});

renderTransactions();
