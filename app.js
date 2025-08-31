// app.js - client-side store for digital products (no backend)
// Products are loaded from products.json (or embedded). Cart persists in localStorage.

const PRODUCTS = [
  {
    id: "pdf-001",
    title: "دليل التسويق للمبتدئين",
    price: 25,
    desc: "كتاب إلكتروني يشرح أساسيات التسويق الرقمي خطوة بخطوة.",
    thumb: "📘",
    file: "downloads/marketing-guide.pdf"
  },
  {
    id: "ppt-002",
    title: "قوالب عروض جاهزة (10 قوالب)",
    price: 35,
    desc: "حزمة قوالب PowerPoint قابلة للتعديل.",
    thumb: "📊",
    file: "downloads/presentations.zip"
  },
  {
    id: "ps-003",
    title: "مجموعات أيقونات وتصاميم",
    price: 15,
    desc: "أيكونات وموك أب عالية الجودة للاستخدام التجاري.",
    thumb: "🎨",
    file: "downloads/design-pack.zip"
  }
];

function q(s){return document.querySelector(s)}
function qi(s){return document.querySelectorAll(s)}

const cartKey = "digital_store_cart_v1";
let cart = JSON.parse(localStorage.getItem(cartKey) || "[]");

// render products
function renderProducts(){
  const el = q("#products");
  el.innerHTML = "";
  PRODUCTS.forEach(p=>{
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="thumb" aria-hidden="true">${p.thumb}</div>
      <h4>${p.title}</h4>
      <p>${p.desc}</p>
      <div class="meta">
        <div class="price">${p.price} ر.س</div>
        <div>
          <button class="btn add-btn" data-id="${p.id}">أضف إلى السلة</button>
        </div>
      </div>
    `;
    el.appendChild(card);
  });
}

// cart helpers
function saveCart(){ localStorage.setItem(cartKey, JSON.stringify(cart)); updateCartCount(); }
function updateCartCount(){ q("#cart-count").innerText = cart.reduce((s,i)=>s+i.qty,0); }
function addToCart(id){
  const prod = PRODUCTS.find(p=>p.id===id);
  if(!prod) return;
  const existing = cart.find(i=>i.id===id);
  if(existing) existing.qty++;
  else cart.push({id:prod.id, title:prod.title, price:prod.price, qty:1});
  saveCart();
  alert(prod.title + " أضيفت إلى السلة");
}

// render cart modal
function renderCartModal(){
  const container = q("#cart-items");
  container.innerHTML = "";
  if(cart.length===0){ container.innerHTML = "<p>السلة فارغة</p>"; q("#cart-total").innerText = "المجموع: 0 ر.س"; return; }
  cart.forEach(item=>{
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div>
        <div><strong>${item.title}</strong></div>
        <div style="color:var(--muted)">${item.qty} × ${item.price} ر.س</div>
      </div>
      <div>
        <button class="btn small dec" data-id="${item.id}">−</button>
        <button class="btn small inc" data-id="${item.id}">+</button>
        <button class="btn small rem" data-id="${item.id}">حذف</button>
      </div>
    `;
    container.appendChild(row);
  });
  const total = cart.reduce((s,i)=>s + i.price*i.qty,0);
  q("#cart-total").innerText = `المجموع: ${total} ر.س`;
}

// simple UI / modal controls
function showModal(id){
  const m = q(id);
  m.setAttribute("aria-hidden","false");
}
function hideModal(id){
  const m = q(id);
  m.setAttribute("aria-hidden","true");
}

// checkout simulation: generate "download links" (in a real site you'd create secure expiring links on the server)
function handleCheckout(email){
  // create fake links using product id - this is placeholder
  const linksList = q("#links-list");
  linksList.innerHTML = "";
  cart.forEach(item=>{
    for(let i=0;i<item.qty;i++){
      const a = document.createElement("a");
      a.href = "#";
      a.innerText = `تحميل ${item.title} — رابط تجريبي (${item.id})`;
      a.onclick = (e)=>{ e.preventDefault(); alert("هذا رابط تجريبي — استبدله بروابط التحميل الحقيقية من الخادم."); }
      const p = document.createElement("div");
      p.appendChild(a);
      linksList.appendChild(p);
    }
  });
  q("#download-links").style.display = "block";
  q("#checkout-form").style.display = "none";
  // clear cart after checkout
  cart = [];
  saveCart();
  renderCartModal();
}

// event listeners
document.addEventListener("click", function(e){
  if(e.target.matches(".add-btn")) addToCart(e.target.dataset.id);
  if(e.target.id === "cart-btn") { renderCartModal(); showModal("#cart-modal"); }
  if(e.target.id === "close-cart" || e.target.id === "close-checkout") { hideModal("#cart-modal"); hideModal("#checkout-modal"); }
  if(e.target.matches(".inc")){ const id=e.target.dataset.id; const it=cart.find(x=>x.id===id); it.qty++; saveCart(); renderCartModal(); }
  if(e.target.matches(".dec")){ const id=e.target.dataset.id; const it=cart.find(x=>x.id===id); if(it.qty>1) it.qty--; else cart = cart.filter(x=>x.id!==id); saveCart(); renderCartModal(); }
  if(e.target.matches(".rem")){ const id=e.target.dataset.id; cart = cart.filter(x=>x.id!==id); saveCart(); renderCartModal(); }
  if(e.target.id === "checkout-btn"){ if(cart.length===0){ alert("السلة فارغة"); return; } hideModal("#cart-modal"); showModal("#checkout-modal"); q("#checkout-form").style.display="block"; q("#download-links").style.display="none"; }
  if(e.target.id === "done-btn"){ hideModal("#checkout-modal"); }
});

// checkout form submit
document.addEventListener("DOMContentLoaded", function(){
  renderProducts();
  updateCartCount();

  q("#checkout-form").addEventListener("submit", function(ev){
    ev.preventDefault();
    const email = q("#email").value;
    if(!email){ alert("ادخل البريد الإلكتروني"); return; }
    handleCheckout(email);
  });

  // Smooth anchor for shop-now
  q("#shop-now").addEventListener("click", function(e){
    e.preventDefault();
    document.querySelector("#products").scrollIntoView({behavior:"smooth"});
  });
});
