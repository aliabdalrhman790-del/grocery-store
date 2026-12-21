// بيانات الاتصال بقاعدة البيانات
const SUPABASE_URL = "https://etvjwyftgwkgzgvniwcw.supabase.co";
const SUPABASE_KEY = "sb_publishable_WrV58kpb6Ow8fyLTJJVTKg_xxgAbjgo";

// الاتصال بـ Supabase
const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let products = [];
let cart = JSON.parse(localStorage.getItem("groceryCart")) || [];
let selectedCategory = "all";

// تحميل المنتجات من قاعدة البيانات
async function loadProducts() {
    const productsList = document.getElementById("productsList");

    try {
        const { data, error } = await db
            .from("products")
            .select("*")
            .eq("active", true)
            .order("id", { ascending: true });

        if (error) throw error;

        products = data || [];
        displayProducts(products);

    } catch (error) {
        console.error("خطأ تحميل المنتجات:", error);

        if (productsList) {
            productsList.innerHTML =
                "<p>حدث خطأ في تحميل المنتجات. حاول مرة أخرى.</p>";
        }
    }
}

// عرض المنتجات
function displayProducts(list) {
    const productsList = document.getElementById("productsList");

    if (!productsList) return;

    if (!list || list.length === 0) {
        productsList.innerHTML = "<p>لا توجد منتجات حاليًا.</p>";
        return;
    }

    productsList.innerHTML = list.map(product => `
        <div class="product-card">
            <img
                src="${escapeHTML(product.image || "")}"
                alt="${escapeHTML(product.name)}"
                onerror="this.style.display='none'"
            >

            <h3>${escapeHTML(product.name)}</h3>

            <p>السعر: ${Number(product.price).toFixed(2)} جنيه</p>

            <p>المتاح: ${Number(product.stock)} قطعة</p>

            <button
                onclick="addToCart(${Number(product.id)})"
                ${Number(product.stock) <= 0 ? "disabled" : ""}
            >
                ${Number(product.stock) <= 0 ? "غير متوفر" : "أضف للسلة"}
            </button>
        </div>
    `).join("");
}

// حماية النصوص المعروضة
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// إضافة منتج للسلة
function addToCart(productId) {
    const product = products.find(p => Number(p.id) === Number(productId));

    if (!product) return;

    const existing = cart.find(item => Number(item.id) === Number(productId));

    if (existing) {
        if (existing.quantity >= Number(product.stock)) {
            alert("الكمية المطلوبة غير متوفرة.");
            return;
        }

        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            quantity: 1
        });
    }

    saveCart();
    displayCart();
}

// حفظ السلة
function saveCart() {
    localStorage.setItem("groceryCart", JSON.stringify(cart));
}

// عرض السلة
function displayCart() {
    const cartItems = document.getElementById("cartItems");
    const totalElement = document.getElementById("total");

    if (!cartItems || !totalElement) return;

    let total = 0;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>السلة فارغة.</p>";
        totalElement.textContent = "0";
        return;
    }

    cartItems.innerHTML = cart.map(item => {
        const itemTotal = Number(item.price) * Number(item.quantity);
        total += itemTotal;

        return `
            <div class="cart-item">
                <span>${escapeHTML(item.name)}</span>

                <span>${Number(item.price)} جنيه</span>

                <button onclick="changeQuantity(${Number(item.id)}, -1)">-</button>

                <span>${Number(item.quantity)}</span>

                <button onclick="changeQuantity(${Number(item.id)}, 1)">+</button>

                <button onclick="removeItem(${Number(item.id)})">حذف</button>
            </div>
        `;
    }).join("");

    totalElement.textContent = total.toFixed(2);
}

// تغيير الكمية
function changeQuantity(productId, amount) {
    const item = cart.find(p => Number(p.id) === Number(productId));

    if (!item) return;

    const product = products.find(p => Number(p.id) === Number(productId));

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(p => Number(p.id) !== Number(productId));
    } else if (product && item.quantity > Number(product.stock)) {
        item.quantity = Number(product.stock);
        alert("الكمية المتاحة غير كافية.");
    }

    saveCart();
    displayCart();
}

// حذف منتج
function removeItem(productId) {
    cart = cart.filter(item => Number(item.id) !== Number(productId));
    saveCart();
    displayCart();
}

// البحث عن المنتجات
function searchProducts() {
    applyFilters();
}

// تصفية المنتجات
function filterProducts(category) {
    selectedCategory = category || "all";
    applyFilters();
}

// تطبيق البحث والتصنيف
function applyFilters() {
    const searchInput = document.getElementById("searchInput");
    const searchText = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const filtered = products.filter(product => {
        const matchesSearch = product.name
            .toLowerCase()
            .includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayProducts(filtered);
}

// إتمام الطلب
async function checkout() {
    if (cart.length === 0) {
        alert("السلة فارغة. أضف منتجات أولًا.");
        return;
    }

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();

    if (!name || !phone || !address) {
        alert("من فضلك اكتب الاسم ورقم الهاتف والعنوان.");
        return;
    }

    if (!/^01[0125][0-9]{8}$/.test(phone)) {
        alert("من فضلك اكتب رقم هاتف مصري صحيح مكون من 11 رقم.");
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );

    const orderItems = cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
    }));

    const orderButton = document.querySelector(
        "#cart button[onclick='checkout()']"
    );

    if (orderButton) {
        orderButton.disabled = true;
        orderButton.textContent = "جاري إرسال الطلب...";
    }

    try {
        const { error } = await db
            .from("orders")
            .insert([{
                customer_name: name,
                customer_phone: phone,
                customer_address: address,
                items: orderItems,
                total: total,
                status: "new"
            }]);

        if (error) throw error;

        let message = `طلب جديد من متجر بقالة%0A`;
        message += `الاسم: ${encodeURIComponent(name)}%0A`;
        message += `الهاتف: ${encodeURIComponent(phone)}%0A`;
        message += `العنوان: ${encodeURIComponent(address)}%0A`;
        message += `المنتجات:%0A`;

        orderItems.forEach(item => {
            message += `${encodeURIComponent(item.name)} × ${item.quantity}%0A`;
        });

        message += `الإجمالي: ${total.toFixed(2)} جنيه%0A`;
        message += `الدفع: كاش عند الاستلام`;

        cart = [];
        saveCart();
        displayCart();

        alert("تم تسجيل طلبك بنجاح! سيتم فتح واتساب لتأكيد الطلب.");

        window.location.href =
            "https://wa.me/201144547934?text=" + message;

    } catch (error) {
        console.error("خطأ إرسال الطلب:", error);
        alert("حصل خطأ أثناء إرسال الطلب. حاول مرة أخرى.");
    } finally {
        if (orderButton) {
            orderButton.disabled = false;
            orderButton.textContent = "إتمام الطلب";
        }
    }
}

// تشغيل الموقع
displayCart();
loadProducts();
