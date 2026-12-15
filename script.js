const form = document.getElementById("transaction-form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const filterCategory = document.getElementById("filter-category");
const transactionList = document.getElementById("transaction-list");

const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const ratioText = document.getElementById("ratio-text");
const progressFill = document.getElementById("progress-fill");

let transactions = JSON.parse(localStorage.getItem("pulse_transactions")) || [];

function formatMoney(num) {
  return "₦" + Number(num).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function saveAndRender() {
  localStorage.setItem("pulse_transactions", JSON.stringify(transactions));
  updateSummary();
  renderTransactions();
}

function updateSummary() {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  balanceEl.textContent = formatMoney(balance);
  incomeEl.textContent = "+" + formatMoney(income);
  expenseEl.textContent = "-" + formatMoney(expense);

  
  let ratio = 0;
  if (income > 0) {
    ratio = Math.min(Math.round((expense / income) * 100), 100);
  } else if (expense > 0) {
    ratio = 100;
  }

  ratioText.textContent = `${ratio}% of income spent`;
  progressFill.style.width = `${ratio}%`;
  progressFill.style.backgroundColor = ratio > 80 ? "#dc2626" : "#2563eb";
}

function renderTransactions() {
  const selectedCategory = filterCategory.value;
  const filtered = selectedCategory === "All"
    ? transactions
    : transactions.filter((t) => t.category === selectedCategory);

  transactionList.innerHTML = "";

  if (filtered.length === 0) {
    transactionList.innerHTML = `<li class="empty-state">No transactions found.</li>`;
    return;
  }

  filtered.forEach((item) => {
    const li = document.createElement("li");
    li.className = "transaction-item";

    const isIncome = item.type === "income";
    const sign = isIncome ? "+" : "-";
    const amountClass = isIncome ? "amount-plus" : "amount-minus";

    li.innerHTML = `
      <div class="item-info">
        <strong>${item.title}</strong>
        <small>${item.category} • ${item.date}</small>
      </div>
      <div class="item-right">
        <span class="${amountClass}">${sign}${formatMoney(item.amount)}</span>
        <button class="delete-btn" onclick="deleteTransaction(${item.id})" title="Delete">&times;</button>
      </div>
    `;

    transactionList.appendChild(li);
  });
}

function addTransaction(e) {
  e.preventDefault();

  const newTransaction = {
    id: Date.now(),
    title: titleInput.value.trim(),
    amount: parseFloat(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: new Date().toLocaleDateString("en-NG", { day: "numeric", month: "short" })
  };

  transactions.unshift(newTransaction);
  form.reset();
  saveAndRender();
}

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  saveAndRender();
}

form.addEventListener("submit", addTransaction);
filterCategory.addEventListener("change", renderTransactions);

// Initial render
saveAndRender();
