const products = [
  { id:1, name:"Smart Phone Pro", category:"मोबाइल", price:24999, emoji:"📱" },
  { id:2, name:"Wireless Headphones", category:"इलेक्ट्रॉनिक्स", price:2999, emoji:"🎧" },
  { id:3, name:"Smart Watch S1", category:"एक्सेसरीज़", price:3999, emoji:"⌚" },
  { id:4, name:"Gaming Laptop", category:"कंप्यूटर", price:68999, emoji:"💻" },
  { id:5, name:"Portable Speaker", category:"इलेक्ट्रॉनिक्स", price:1999, emoji:"🔊" },
  { id:6, name:"Wireless Earbuds", category:"इलेक्ट्रॉनिक्स", price:2499, emoji:"🎵" },
  { id:7, name:"Tablet 10 Inch", category:"मोबाइल", price:17999, emoji:"📲" },
  { id:8, name:"Mechanical Keyboard", category:"कंप्यूटर", price:3499, emoji:"⌨️" }
];
let cart = JSON.parse(localStorage.getItem("zerox-cart") || "{}");
const grid = document.getElementById("productsGrid");
const format = value => "₹" + value.toLocaleString("en-IN");
function render(list) {
  grid.innerHTML = list.map(p => `<article class="card"><div class="product-image">${p.emoji}</div><div class="card-body"><span class="category">${p.category}</span><h3>${p.name}</h3><div class="price-row"><span class="price">${format(p.price)}</span><button class="add" data-add="${p.id}" aria-label="${p.name} कार्ट में जोड़ें">+</button></div></div></article>`).join("");
  document.getElementById("resultCount").textContent = `${list.length} प्रोडक्ट`;
}
function applyFilters() {
  const query = document.getElementById("search").value.trim();
  const active = document.querySelector(".cat.active").dataset.cat;
  render(products.filter(p => (active === "सभी" || p.category === active) && `${p.name} ${p.category}`.toLower().includes(query.toLower())));
}
document.querySelectorAll(".cat").forEach(button => button.addEventListener("click", () => {
  document.querySelector(".cat.active").classList.remove("active");
  button.classList.add("active");
  applyFilters();
}));
document.getElementById("searchBtn").addEventListener("click", applyFilters);
document.getElementById("search").addEventListener("input", applyFilters);
grid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const id = button.dataset.add;
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
});
function saveCart() {
  localStorage.setItem("zerox-cart", JSON.stringify(cart));
  renderCart();
}
function renderCart() {
  let count = 0, total = 0, html = "";
  for (const [id, qty] of Object.entries(cart)) {
    const p = products.find(item => item.id == id);
    if (!p) continue;
    count += qty;
    total += p.price * qty;
    html += `<div class="cart-line"><div class="mini">${p.emoji}</div><div><b>${p.name}</b><br>${format(p.price)} × ${qty}</div><button data-remove="${id}" aria-label="निकालें">−</button></div>`;
  }
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartItems").innerHTML = html || "<p class='note'>आपकी कार्ट खाली है।</p>";
  document.getElementById("total").textContent = format(total);
}
const drawer = document.getElementById("drawer");
const backdrop = document.getElementById("backdrop");
function closeCart() { drawer.classList.remove("open"); backdrop.classList.remove("open"); }
document.getElementById("cartBtn").addEventListener("click", () => { drawer.classList.add("open"); backdrop.classList.add("open"); });
document.getElementById("closeCart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const id = button.dataset.remove;
  cart[id] -= 1;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
});
const checkoutModal = document.getElementById("checkoutModal");
document.getElementById("checkout").addEventListener("click", () => {
  if (!Object.keys(cart).length) {
    alert("ऑर्डर करने से पहले कार्ट में प्रोडक्ट जोड़ें।");
    return;
  }
  let total = 0;
  for (const [id, qty] of Object.entries(cart)) {
    const p = products.find(item => item.id == id);
    if (p) total += p.price * qty;
  }
  document.getElementById("checkoutTotal").textContent = format(total);
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
});
document.getElementById("closeCheckout").addEventListener("click", () => {
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
});
checkoutModal.addEventListener("click", event => {
  if (event.target === checkoutModal) document.getElementById("closeCheckout").click();
});
document.getElementById("orderForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const order = {
    id: "ZX-" + Date.now(),
    name: form.get("name"),
    phone: form.get("phone"),
    address: form.get("address"),
    items: cart,
    createdAt: new Date().toISOString()
  };
  const orders = JSON.parse(localStorage.getItem("zerox-orders") || "[]");
  orders.push(order);
  localStorage.setItem("zerox-orders", JSON.stringify(orders));
  cart = {};
  saveCart();
  event.currentTarget.reset();
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  closeCart();
  alert(`ऑर्डर कन्फर्म हो गया। ऑर्डर ID: ${order.id}`);
});
render(products);
renderCart();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
