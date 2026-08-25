const WHATSAPP_NUMBER = "233545872362";
const MOMO_NUMBER = "0595559014";
const MOMO_NAME = "Felix Tetteh";
let cart = [];
let customerLocationLink = "";

function checkIfOpen() {
    const now = new Date();
    const day = now.getDay(); // 0 Sun, 1 Mon, 2 Tue
    const hour = now.getHours();
    // Tuesday = 2 is closed
    if (day === 2) return false;
    // Wed-Mon: 8am-10pm => 8 to 22
    if (hour >= 8 && hour < 22) return true;
    return false;
}

function updateOpenStatus() {
    const isOpen = checkIfOpen();
    const statusEl = document.getElementById("open-status");
    const heroStatus = document.getElementById("hero-status");
    const liveStatus = document.getElementById("live-open-status");
    const text = isOpen ? "● OPEN NOW" : "● CLOSED NOW";
    const longText = isOpen ? "🟢 We are OPEN now - Order!" : "🔴 We are CLOSED now (Open Wed-Mon 8AM-10PM)";

    if(statusEl){
        statusEl.textContent = text;
        statusEl.classList.toggle("closed", !isOpen);
    }
    if(heroStatus) heroStatus.textContent = text;
    if(liveStatus){
        liveStatus.textContent = longText;
        liveStatus.className = "live-status " + (isOpen ? "open" : "closed");
    }
}

function shareLocation(){
    const btn = document.getElementById("share-location-btn");
    const status = document.getElementById("location-status");
    const mapInput = document.getElementById("customer-maplink");

    if(!navigator.geolocation){
        alert("Geolocation not supported, please type address clearly");
        return;
    }
    btn.textContent = "📍 Getting location...";
    navigator.geolocation.getCurrentPosition(function(pos){
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        customerLocationLink = `https://www.google.com/maps?q=${lat},${lng}`;
        mapInput.value = customerLocationLink;
        btn.textContent = "✅ Location Shared";
        btn.classList.add("shared");
        status.textContent = "✅ Location captured: " + customerLocationLink;
        status.classList.add("shared");
    }, function(err){
        alert("Could not get location: " + err.message + ". Please allow location permission.");
        btn.textContent = "📍 Click to Share My Location";
    });
}

function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name && item.price === price);
    if (existingItem) existingItem.quantity += 1;
    else cart.push({name, price, quantity: 1});
    updateCart(); openCart();
}

function updateCart() {
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");
    let total = 0; let numberOfItems = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = `<p class="empty">Your order is empty.</p>`;
    } else {
        cartItems.innerHTML = "";
        cart.forEach(function(item, index) {
            const itemTotal = item.price * item.quantity;
            total += itemTotal; numberOfItems += item.quantity;
            const itemElement = document.createElement("div");
            itemElement.className = "cart-item";
            itemElement.innerHTML = `
                <div><h3>${item.name}</h3><p class="cart-price">GH₵${item.price} each</p></div>
                <div class="quantity">
                    <button type="button" onclick="decreaseQuantity(${index})">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" onclick="increaseQuantity(${index})">+</button>
                </div>`;
            cartItems.appendChild(itemElement);
        });
    }
    cartCount.textContent = numberOfItems;
    cartTotal.textContent = "GH₵" + total;
    const checkoutTotal = document.getElementById("checkout-total");
    if (checkoutTotal) checkoutTotal.textContent = "GH₵" + total;
}

function increaseQuantity(index){ cart[index].quantity++; updateCart(); }
function decreaseQuantity(index){ cart[index].quantity--; if(cart[index].quantity<=0) cart.splice(index,1); updateCart(); }
function openCart(){ document.getElementById("cart").classList.add("open"); document.getElementById("cart-overlay").classList.add("open"); }
function closeCart(){ document.getElementById("cart").classList.remove("open"); document.getElementById("cart-overlay").classList.remove("open"); }
function openCheckout(){
    if(cart.length===0){ alert("Please add a meal first."); return; }
    if(!checkIfOpen()){
        const proceed = confirm("We are currently CLOSED (Open Wed-Mon 8AM-10PM). Do you want to still place order for later?");
        if(!proceed) return;
    }
    updateCart(); closeCart();
    document.getElementById("checkout").classList.add("open");
}
function closeCheckout(){ document.getElementById("checkout").classList.remove("open"); }

const orderForm = document.getElementById("order-form");
orderForm.addEventListener("submit", function(event){
    event.preventDefault();
    if(cart.length===0){ alert("Your order is empty."); return; }
    if(!customerLocationLink){
        const allow = confirm("You have NOT shared your location. Rider needs Google Maps link for accurate delivery. Share now? Press OK to share, Cancel to continue without it.");
        if(allow){ shareLocation(); return; }
    }

    const customerName = document.getElementById("customer-name").value.trim();
    const customerPhone = document.getElementById("customer-phone").value.trim();
    const customerAddress = document.getElementById("customer-address").value.trim();
    const customerNote = document.getElementById("customer-note").value.trim();
    const momoTrans = document.getElementById("momo-transaction").value.trim();
    const mapLink = document.getElementById("customer-maplink").value.trim();

    let total = 0; let orderList = "";
    cart.forEach(item=>{
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        orderList += `${item.quantity} x ${item.name} = GH₵${itemTotal}\n`;
    });

    let message = `🍗 BLESSED FAST FOOD - NEW ORDER

👤 Customer: ${customerName}
📞 Phone: ${customerPhone}
📍 Address: ${customerAddress}
${mapLink ? `🗺️ MAP LINK (For Rider): ${mapLink}` : `🗺️ MAP: Not shared - use address`}

🛒 ORDER (Food Only):
${orderList}
💰 FOOD TOTAL PAID: GH₵${total}
💳 MoMo Paid To: ${MOMO_NUMBER} (${MOMO_NAME})
🔖 MoMo Transaction ID: ${momoTrans}

🚚 DELIVERY FEE: To be told on WhatsApp based on location - Customer will pay to rider on delivery
`;

    if(customerNote!=="") message += `\n📝 Note: ${customerNote}`;

    message += `\n⏰ Order Time: ${new Date().toLocaleString()}
✅ Food Payment Status: PAID via MoMo`;

    const whatsappURL = "https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(message);
    window.open(whatsappURL, "_blank");
});

updateCart();
updateOpenStatus();
setInterval(updateOpenStatus, 60000);