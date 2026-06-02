const DRINK_CATEGORIES = [
  "Soft Drinks",
  "Energy Drinks",
  "Bottled Water",
  "Juice",
  "Wine",
  "Beer",
  "Spirits",
  "Malt Drinks",
  "Dairy Drinks",
  "Cocktail Drinks"
];

const DEFAULT_PRODUCTS = [
  {
    id: makeId(),
    name: "Citrus Spark 50cl",
    sku: "DRK-1001",
    category: "Soft Drinks",
    supplier: "FreshSip Ltd",
    cost: 280,
    price: 450,
    qty: 96,
    reorder: 30,
    description: "Carbonated citrus drink in 50cl bottles."
  },
  {
    id: makeId(),
    name: "Blue Rush Energy",
    sku: "DRK-1002",
    category: "Energy Drinks",
    supplier: "Metro Beverages",
    cost: 520,
    price: 850,
    qty: 24,
    reorder: 25,
    description: "High-caffeine energy drink for retail sales."
  },
  {
    id: makeId(),
    name: "PureDrop Water 75cl",
    sku: "DRK-1003",
    category: "Bottled Water",
    supplier: "AquaSource",
    cost: 120,
    price: 250,
    qty: 140,
    reorder: 50,
    description: "Still bottled water, carton-ready stock."
  },
  {
    id: makeId(),
    name: "Tropical Mango Juice",
    sku: "DRK-1004",
    category: "Juice",
    supplier: "Orchard House",
    cost: 650,
    price: 1100,
    qty: 18,
    reorder: 20,
    description: "One litre mango juice pack."
  },
  {
    id: makeId(),
    name: "Classic Malt Can",
    sku: "DRK-1005",
    category: "Malt Drinks",
    supplier: "Metro Beverages",
    cost: 360,
    price: 600,
    qty: 42,
    reorder: 24,
    description: "Non-alcoholic malt drink in cans."
  }
];

const DEFAULT_SALES = [
  {
    id: makeId(),
    date: new Date().toISOString(),
    productName: "Citrus Spark 50cl",
    qty: 4,
    customer: "Walk-in customer",
    payment: "Cash",
    total: 1800,
    profit: 680
  }
];

const DEFAULT_ACCOUNTS = [
  {
    id: makeId(),
    name: "Main Admin",
    role: "Admin",
    password: "admin123"
  },
  {
    id: makeId(),
    name: "Default Manager",
    role: "Manager",
    password: "manager123"
  },
  {
    id: makeId(),
    name: "Default Sales Staff",
    role: "Sales Staff",
    password: "sales123"
  },
  {
    id: makeId(),
    name: "Default Inventory Staff",
    role: "Inventory Staff",
    password: "inventory123"
  }
];

let products = readStore("drinkstock_products", DEFAULT_PRODUCTS);
let sales = readStore("drinkstock_sales", DEFAULT_SALES);
let accounts = readStore("spicity_accounts", DEFAULT_ACCOUNTS);
let currentRole = "";
let currentAccount = null;
let selectedLoginRole = "";
let activeView = "dashboard";
let saleCart = {};

const formatMoney = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0
});

function makeId() {
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const pageTitle = document.querySelector("#pageTitle");
const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");
const loginScreen = document.querySelector("#loginScreen");
const appShell = document.querySelector("#appShell");
const loginRoleButtons = document.querySelectorAll(".login-role");
const loginForm = document.querySelector("#loginForm");
const loginAccount = document.querySelector("#loginAccount");
const loginPassword = document.querySelector("#loginPassword");
const loginMessage = document.querySelector("#loginMessage");
const currentRoleName = document.querySelector("#currentRoleName");
const roleHint = document.querySelector("#roleHint");
const logoutBtn = document.querySelector("#logoutBtn");
const globalSearch = document.querySelector("#globalSearch");
const resetDataBtn = document.querySelector("#resetDataBtn");

const productForm = document.querySelector("#productForm");
const showProductFormBtn = document.querySelector("#showProductFormBtn");
const cancelProductFormBtn = document.querySelector("#cancelProductFormBtn");
const productCategory = document.querySelector("#productCategory");
const categoryStrip = document.querySelector("#categoryStrip");
const productGrid = document.querySelector("#productGrid");

const saleForm = document.querySelector("#saleForm");
const saleProductList = document.querySelector("#saleProductList");
const cartTotal = document.querySelector("#cartTotal");
const receiptBox = document.querySelector("#receiptBox");

const accountForm = document.querySelector("#accountForm");
const accountName = document.querySelector("#accountName");
const accountRole = document.querySelector("#accountRole");
const accountPassword = document.querySelector("#accountPassword");
const accountList = document.querySelector("#accountList");
const accountCount = document.querySelector("#accountCount");

function readStore(key, fallback) {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
}

function writeStore() {
  localStorage.setItem("drinkstock_products", JSON.stringify(products));
  localStorage.setItem("drinkstock_sales", JSON.stringify(sales));
  localStorage.setItem("spicity_accounts", JSON.stringify(accounts));
}

function canManageProducts() {
  return currentRole === "Admin" || currentRole === "Manager";
}

function canManageAccounts() {
  return currentRole === "Admin" || currentRole === "Manager";
}

function getManageableRoles() {
  if (currentRole === "Admin") {
    return ["Manager", "Sales Staff", "Inventory Staff"];
  }
  if (currentRole === "Manager") {
    return ["Sales Staff", "Inventory Staff"];
  }
  return [];
}

function renderAll() {
  renderAccess();
  renderDashboard();
  renderCategories();
  renderProducts();
  renderSaleList();
  renderInventory();
  renderReports();
  renderAccounts();
}

function renderAccess() {
  const allowed = canManageProducts();
  currentRoleName.textContent = currentAccount
    ? `${currentAccount.name} (${currentRole})`
    : "Not logged in";
  document.querySelectorAll(".admin-only").forEach((element) => {
    element.style.display = allowed ? "" : "none";
  });
  document.querySelectorAll(".account-only").forEach((element) => {
    element.style.display = canManageAccounts() ? "" : "none";
  });

  if (canManageAccounts()) {
    roleHint.textContent = currentRole === "Admin"
      ? "Admin can manage manager, sales staff, and inventory staff passwords."
      : "Manager can manage sales staff and inventory staff passwords.";
  } else {
    roleHint.textContent = `${currentRole} can view product details, sales, inventory, and reports.`;
  }

  if (!allowed) {
    productForm.classList.add("hidden");
  }
}

function renderLoginAccounts() {
  const roleAccounts = accounts.filter((account) => account.role === selectedLoginRole);
  loginAccount.innerHTML = roleAccounts.map((account) => (
    `<option value="${account.id}">${account.name}</option>`
  )).join("");
  loginMessage.textContent = roleAccounts.length
    ? ""
    : `No ${selectedLoginRole} password has been created yet.`;
}

function renderDashboard() {
  const totalStock = products.reduce((sum, product) => sum + product.qty, 0);
  const today = new Date().toDateString();
  const todaysSales = sales
    .filter((sale) => new Date(sale.date).toDateString() === today)
    .reduce((sum, sale) => sum + sale.total, 0);
  const lowStock = products.filter((product) => product.qty <= product.reorder);

  document.querySelector("#metricStock").textContent = totalStock;
  document.querySelector("#metricSales").textContent = formatMoney.format(todaysSales);
  document.querySelector("#metricLowStock").textContent = lowStock.length;
  document.querySelector("#metricProducts").textContent = products.length;

  document.querySelector("#lowStockList").innerHTML = lowStock.length
    ? lowStock.map((product) => `
      <div class="list-item">
        <div>
          <strong>${product.name}</strong>
          <small>${product.category} - reorder at ${product.reorder}</small>
        </div>
        <strong>${product.qty} left</strong>
      </div>
    `).join("")
    : `<p class="disabled-note">All drink stock levels are healthy.</p>`;

  document.querySelector("#recentSalesList").innerHTML = sales.slice(0, 5).map((sale) => `
    <div class="list-item">
      <div>
        <strong>${sale.productName}</strong>
        <small>${sale.customer} - ${sale.payment}</small>
      </div>
      <strong>${formatMoney.format(sale.total)}</strong>
    </div>
  `).join("") || `<p class="disabled-note">No sales yet.</p>`;
}

function renderCategories() {
  productCategory.innerHTML = DRINK_CATEGORIES.map((category) => (
    `<option value="${category}">${category}</option>`
  )).join("");

  categoryStrip.innerHTML = DRINK_CATEGORIES.map((category) => {
    const count = products.filter((product) => product.category === category).length;
    return `<span class="category-chip">${category} (${count})</span>`;
  }).join("");
}

function getFilteredProducts() {
  const query = globalSearch.value.trim().toLowerCase();
  if (!query) return products;

  return products.filter((product) => {
    return [product.name, product.sku, product.category, product.supplier]
      .some((value) => value.toLowerCase().includes(query));
  });
}

function renderProducts() {
  const allowed = canManageProducts();
  const filteredProducts = getFilteredProducts();

  productGrid.innerHTML = filteredProducts.map((product) => `
    <article class="product-card">
      <div class="product-top">
        <div>
          <h3>${product.name}</h3>
          <span class="pill neutral">${product.category}</span>
        </div>
        <span class="product-icon">${product.name.charAt(0)}</span>
      </div>
      <p>${product.description || "No description added."}</p>
      <div class="detail-grid">
        <div class="detail"><span>SKU</span><strong>${product.sku}</strong></div>
        <div class="detail"><span>Supplier</span><strong>${product.supplier}</strong></div>
        <div class="detail"><span>Price</span><strong>${formatMoney.format(product.price)}</strong></div>
        <div class="detail"><span>Stock</span><strong>${product.qty} units</strong></div>
      </div>
      ${allowed ? `
        <div class="card-actions">
          <button class="edit-btn" type="button" onclick="editProduct('${product.id}')">Edit</button>
          <button class="danger-btn" type="button" onclick="removeProduct('${product.id}')">Remove</button>
        </div>
      ` : `<p class="disabled-note">Management actions are only available to Admin and Manager.</p>`}
    </article>
  `).join("") || `<p class="disabled-note">No matching drink products found.</p>`;
}

function renderSaleList() {
  saleProductList.innerHTML = products.map((product) => {
    const selectedQty = saleCart[product.id] || 0;
    return `
      <div class="sale-product-row">
        <div>
          <h3>${product.name}</h3>
          <p>${product.category} - ${formatMoney.format(product.price)} - ${product.qty} available</p>
        </div>
        <div class="qty-control" aria-label="${product.name} quantity control">
          <button class="qty-btn" type="button" onclick="changeCartQty('${product.id}', -1)" ${selectedQty === 0 ? "disabled" : ""}>-</button>
          <span class="qty-count">${selectedQty}</span>
          <button class="qty-btn" type="button" onclick="changeCartQty('${product.id}', 1)" ${selectedQty >= product.qty ? "disabled" : ""}>+</button>
        </div>
      </div>
    `;
  }).join("") || `<p class="disabled-note">No products available for sale.</p>`;

  cartTotal.textContent = formatMoney.format(getCartItems().reduce((sum, item) => {
    return sum + item.product.price * item.qty;
  }, 0));
}

function renderInventory() {
  document.querySelector("#inventoryTable").innerHTML = getFilteredProducts().map((product) => {
    const status = product.qty === 0 ? "Out of stock" : product.qty <= product.reorder ? "Low stock" : "In stock";
    const statusClass = product.qty === 0 ? "out" : product.qty <= product.reorder ? "low" : "ok";
    return `
      <tr>
        <td>${product.name}<br><small>${product.sku}</small></td>
        <td>${product.category}</td>
        <td>${product.supplier}</td>
        <td>${product.qty}</td>
        <td>${product.reorder}</td>
        <td>${formatMoney.format(product.qty * product.cost)}</td>
        <td><span class="status ${statusClass}">${status}</span></td>
      </tr>
    `;
  }).join("");
}

function renderReports() {
  const revenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const profit = sales.reduce((sum, sale) => sum + sale.profit, 0);
  const units = sales.reduce((sum, sale) => sum + sale.qty, 0);
  const topDrink = getTopDrink();

  document.querySelector("#reportRevenue").textContent = formatMoney.format(revenue);
  document.querySelector("#reportProfit").textContent = formatMoney.format(profit);
  document.querySelector("#reportUnits").textContent = units;
  document.querySelector("#reportTopDrink").textContent = topDrink;

  document.querySelector("#salesTable").innerHTML = sales.map((sale) => `
    <tr>
      <td>${new Date(sale.date).toLocaleString()}</td>
      <td>${sale.customer}</td>
      <td>${sale.productName}</td>
      <td>${sale.qty}</td>
      <td>${sale.payment}</td>
      <td>${formatMoney.format(sale.total)}</td>
    </tr>
  `).join("") || `
    <tr>
      <td colspan="6">No sales recorded yet.</td>
    </tr>
  `;
}

function renderAccounts() {
  if (!accountForm) return;
  const manageableRoles = getManageableRoles();
  const manageableAccounts = accounts.filter((account) => manageableRoles.includes(account.role));

  accountRole.innerHTML = manageableRoles.map((role) => (
    `<option value="${role}">${role}</option>`
  )).join("");

  accountForm.style.display = manageableRoles.length ? "" : "none";
  accountCount.textContent = `${manageableAccounts.length} account${manageableAccounts.length === 1 ? "" : "s"}`;

  accountList.innerHTML = manageableAccounts.map((account) => `
    <div class="account-item">
      <div>
        <strong>${account.name}</strong>
        <span>${account.role}</span>
        <small>Password saved</small>
      </div>
      <button class="danger-btn" type="button" onclick="deleteAccount('${account.id}')">Delete</button>
    </div>
  `).join("") || `<p class="disabled-note">No managed accounts yet.</p>`;
}

function getTopDrink() {
  if (!sales.length) return "None";
  const totals = {};
  sales.forEach((sale) => {
    if (sale.items) {
      sale.items.forEach((item) => {
        totals[item.name] = (totals[item.name] || 0) + item.qty;
      });
      return;
    }
    totals[sale.productName] = (totals[sale.productName] || 0) + sale.qty;
  });
  return Object.entries(totals).sort((a, b) => b[1] - a[1])[0][0];
}

function getCartItems() {
  return Object.entries(saleCart)
    .map(([productId, qty]) => ({
      product: products.find((item) => item.id === productId),
      qty
    }))
    .filter((item) => item.product && item.qty > 0);
}

function changeCartQty(productId, change) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const currentQty = saleCart[productId] || 0;
  const nextQty = Math.max(0, Math.min(product.qty, currentQty + change));

  if (nextQty === 0) {
    delete saleCart[productId];
  } else {
    saleCart[productId] = nextQty;
  }

  renderSaleList();
}

function deleteAccount(id) {
  const account = accounts.find((item) => item.id === id);
  if (!account || !getManageableRoles().includes(account.role)) return;

  const confirmed = confirm(`Delete password for ${account.name}?`);
  if (!confirmed) return;

  accounts = accounts.filter((item) => item.id !== id);
  writeStore();
  renderAll();
}

function editProduct(id) {
  if (!canManageProducts()) return;
  const product = products.find((item) => item.id === id);
  if (!product) return;

  document.querySelector("#productId").value = product.id;
  document.querySelector("#productName").value = product.name;
  document.querySelector("#productSku").value = product.sku;
  document.querySelector("#productCategory").value = product.category;
  document.querySelector("#productSupplier").value = product.supplier;
  document.querySelector("#productCost").value = product.cost;
  document.querySelector("#productPrice").value = product.price;
  document.querySelector("#productQty").value = product.qty;
  document.querySelector("#productReorder").value = product.reorder;
  document.querySelector("#productDescription").value = product.description;
  productForm.classList.remove("hidden");
}

function removeProduct(id) {
  if (!canManageProducts()) return;
  const product = products.find((item) => item.id === id);
  if (!product) return;

  const confirmed = confirm(`Remove ${product.name} from products?`);
  if (!confirmed) return;

  products = products.filter((item) => item.id !== id);
  writeStore();
  renderAll();
}

function clearProductForm() {
  productForm.reset();
  document.querySelector("#productId").value = "";
}

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    activeView = item.dataset.view;
    navItems.forEach((nav) => nav.classList.toggle("active", nav === item));
    views.forEach((view) => view.classList.toggle("active", view.id === activeView));
    pageTitle.textContent = item.textContent;
  });
});

loginRoleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectedLoginRole = button.dataset.role;
    loginRoleButtons.forEach((roleButton) => {
      roleButton.classList.toggle("selected", roleButton === button);
    });
    loginPassword.value = "";
    loginForm.classList.remove("hidden");
    renderLoginAccounts();
    loginPassword.focus();
  });
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const account = accounts.find((item) => item.id === loginAccount.value);

  if (!account || account.password !== loginPassword.value) {
    loginMessage.textContent = "Incorrect password. Please try again.";
    return;
  }

  currentAccount = account;
  currentRole = account.role;
  loginMessage.textContent = "";
  loginPassword.value = "";
  loginScreen.classList.add("hidden");
  appShell.classList.remove("hidden");
  renderAll();
});

logoutBtn.addEventListener("click", () => {
  currentRole = "";
  currentAccount = null;
  selectedLoginRole = "";
  saleCart = {};
  loginForm.classList.add("hidden");
  loginPassword.value = "";
  loginMessage.textContent = "";
  loginRoleButtons.forEach((button) => button.classList.remove("selected"));
  appShell.classList.add("hidden");
  loginScreen.classList.remove("hidden");
  renderAll();
});

globalSearch.addEventListener("input", () => {
  renderProducts();
  renderInventory();
});

showProductFormBtn.addEventListener("click", () => {
  clearProductForm();
  productForm.classList.remove("hidden");
});

cancelProductFormBtn.addEventListener("click", () => {
  clearProductForm();
  productForm.classList.add("hidden");
});

productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!canManageProducts()) return;

  const id = document.querySelector("#productId").value || makeId();
  const nextProduct = {
    id,
    name: document.querySelector("#productName").value.trim(),
    sku: document.querySelector("#productSku").value.trim(),
    category: document.querySelector("#productCategory").value,
    supplier: document.querySelector("#productSupplier").value.trim(),
    cost: Number(document.querySelector("#productCost").value),
    price: Number(document.querySelector("#productPrice").value),
    qty: Number(document.querySelector("#productQty").value),
    reorder: Number(document.querySelector("#productReorder").value),
    description: document.querySelector("#productDescription").value.trim()
  };

  const existingIndex = products.findIndex((product) => product.id === id);
  if (existingIndex >= 0) {
    products[existingIndex] = nextProduct;
  } else {
    products.unshift(nextProduct);
  }

  writeStore();
  clearProductForm();
  productForm.classList.add("hidden");
  renderAll();
});

accountForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const role = accountRole.value;
  if (!getManageableRoles().includes(role)) return;

  accounts.unshift({
    id: makeId(),
    name: accountName.value.trim(),
    role,
    password: accountPassword.value
  });

  writeStore();
  accountForm.reset();
  renderAll();
});

saleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const cartItems = getCartItems();

  if (!cartItems.length) {
    alert("Please add at least one product to the sale.");
    return;
  }

  const unavailableItem = cartItems.find((item) => item.qty > item.product.qty);
  if (unavailableItem) {
    alert(`Only ${unavailableItem.product.qty} units of ${unavailableItem.product.name} are available.`);
    return;
  }

  cartItems.forEach((item) => {
    item.product.qty -= item.qty;
  });

  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const total = cartItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const profit = cartItems.reduce((sum, item) => {
    return sum + (item.product.price - item.product.cost) * item.qty;
  }, 0);
  const items = cartItems.map((item) => ({
    name: item.product.name,
    category: item.product.category,
    price: item.product.price,
    cost: item.product.cost,
    qty: item.qty,
    total: item.product.price * item.qty
  }));

  const sale = {
    id: makeId(),
    date: new Date().toISOString(),
    productName: items.length === 1 ? items[0].name : `${items.length} drinks`,
    qty: totalQty,
    customer: document.querySelector("#saleCustomer").value.trim() || "Walk-in customer",
    payment: document.querySelector("#salePayment").value,
    total,
    profit,
    items
  };

  sales.unshift(sale);
  saleCart = {};
  writeStore();
  renderReceipt(sale);
  saleForm.reset();
  renderAll();
});

function renderReceipt(sale) {
  const itemRows = sale.items
    ? sale.items.map((item) => `
      <div class="receipt-row">
        <span>${item.name} x ${item.qty}</span>
        <strong>${formatMoney.format(item.total)}</strong>
      </div>
    `).join("")
    : `<div class="receipt-row"><span>${sale.productName} x ${sale.qty}</span><strong>${formatMoney.format(sale.total)}</strong></div>`;

  receiptBox.innerHTML = `
    <h3>Spicity Resources Receipt</h3>
    <div class="receipt-row"><span>Date</span><strong>${new Date(sale.date).toLocaleString()}</strong></div>
    <div class="receipt-row"><span>Customer</span><strong>${sale.customer}</strong></div>
    <div class="receipt-row"><span>Payment</span><strong>${sale.payment}</strong></div>
    ${itemRows}
    <div class="receipt-row receipt-total"><span>Total</span><strong>${formatMoney.format(sale.total)}</strong></div>
  `;
}

resetDataBtn.addEventListener("click", () => {
  const confirmed = confirm("Reset all demo products and sales?");
  if (!confirmed) return;

  products = DEFAULT_PRODUCTS.map((product) => ({ ...product, id: makeId() }));
  sales = [];
  saleCart = {};
  writeStore();
  receiptBox.innerHTML = "<p>No sale recorded yet.</p>";
  renderAll();
});

renderAll();
