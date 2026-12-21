// سلة المشتريات
let cart = JSON.parse(localStorage.getItem("groceryCart") || "[]");

// القسم المختار
let selectedCategory = "all";

// حفظ السلة
function saveCart() {
    localStorage.setItem("groceryCart", JSON.stringify(cart));
}

// إضافة منتج
function addToCart(name, price) {

    let existing = cart.find(item => item.name === name);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    saveCart();
    displayCart();

    alert("تمت إضافة المنتج للسلة ❤️");
}

// عرض السلة
function displayCart() {

    let cartItems = document.getElementById("cartItems");
    let totalElement = document.getElementById("total");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "السلة فارغة 🛒";
    }

    let total = 0;

    cart.forEach((item, index) => {

        total += item.price * item.quantity;

        cartItems.innerHTML += `
            <div style="padding:12px;border-bottom:1px solid #ddd">

                <strong>${item.name}</strong>

                <p>السعر: ${item.price} جنيه</p>

                <p>الكمية: ${item.quantity}</p>

                <button onclick="changeQuantity(${index},1)">+</button>

                <button onclick="changeQuantity(${index},-1)">-</button>

                <button onclick="removeItem(${index})">حذف</button>

            </div>
        `;
    });

    totalElement.innerHTML = "الإجمالي: " + total + " جنيه";
}

// تغيير الكمية
function changeQuantity(index, amount) {

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    displayCart();
}

// حذف منتج
function removeItem(index) {

    cart.splice(index, 1);

    saveCart();
    displayCart();
}

// فلترة الأقسام
function filterProducts(category) {

    selectedCategory = category;

    applyFilters();

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
}

// البحث عن المنتجات
function searchProducts() {
    applyFilters();
}

// تشغيل البحث والأقسام معًا
function applyFilters() {

    let search = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    let products = document.querySelectorAll(
        "#productsList .product"
    );

    products.forEach(product => {

        let category = product.dataset.category;

        let name = product.querySelector("h3")
            .textContent.toLowerCase();

        let categoryMatch =
            selectedCategory === "all" ||
            category === selectedCategory;

        let searchMatch = name.includes(search);

        product.style.display =
            categoryMatch && searchMatch ? "block" : "none";
    });
}

// إرسال الطلب على واتساب
function checkout() {

    if (cart.length === 0) {
        alert("السلة فارغة، أضف منتجات أولاً");
        return;
    }

    let name = document.getElementById("customerName").value.trim();

    let phone = document.getElementById("customerPhone").value.trim();

    let address = document.getElementById("customerAddress").value.trim();

    if (!name || !phone || !address) {
        alert("من فضلك اكتب الاسم ورقم الموبايل والعنوان");
        return;
    }

    if (!/^01[0125][0-9]{8}$/.test(phone)) {
        alert("من فضلك اكتب رقم موبايل مصري صحيح");
        return;
    }

    let total = 0;

    let message = "🛒 طلب جديد من متجر بقالة\n\n";

    message += "👤 اسم العميل: " + name + "\n";

    message += "📱 رقم الموبايل: " + phone + "\n";

    message += "📍 العنوان: " + address + "\n\n";

    message += "المنتجات المطلوبة:\n";

    cart.forEach(item => {

        let itemTotal = item.price * item.quantity;

        message +=
            item.name +
            " × " +
            item.quantity +
            " = " +
            itemTotal +
            " جنيه\n";

        total += itemTotal;
    });

    message += "\n💰 الإجمالي: " + total + " جنيه";

    message += "\n💵 الدفع: كاش عند الاستلام";

    message += "\n🚚 التوصيل: جمجرة الجديدة";

    let shopPhone = "201144547934";

    let whatsappURL =
        "https://wa.me/" +
        shopPhone +
        "?text=" +
        encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
}

// تشغيل السلة عند فتح الموقع
displayCart();
