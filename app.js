// إعداد الاتصال بقاعدة البيانات
const SUPABASE_URL = "https://etvjwyftgwkgzgvniwcw.supabase.co";
const SUPABASE_KEY = "sb_publishable_WrV58kpb6Ow8fyLTJJVTKg_xxgAbjgo";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// بيانات المتجر
const WHATSAPP_NUMBER = "201144547934";

let products = [];
let cart = JSON.parse(localStorage.getItem("groceryCart")) || [];
let selectedCategory = "all";

// حفظ السلة
function saveCart() {
    localStorage.setItem("groceryCart", JSON.stringify(cart));
}

// تحميل المنتجات من قاعدة البيانات
async function loadProducts() {
    const container = document.getElementById("productsList");

    if (!container) return;

    container.innerHTML = "<p>جاري تحميل المنتجات... 🛒</p>";

    const { data, error } = await db
        .from("products")
        .select("*")
        .eq("active", true)
        .order("id", { ascending: true });

    if (error) {
        console.error("خطأ تحميل المنتجات:", error);
        container.innerHTML =
            "<p>حصلت مشكلة في تحميل المنتجات. حاول تحديث الصفحة.</p>";
        return;
    }

    products = data || [];
    displayProducts();
}

// عرض المنتجات
function displayProducts() {
    const container = document.getElementById("productsList");

    if (!container) return;

    const searchInput = document.getElementById("searchInput");
    const searchText = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    let filtered = products.filter(product => {
        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        container.innerHTML = "<p>لا توجد منتجات مطابقة حاليًا.</p>";
        return;
    }

    container.innerHTML = filtered.map(product => `
        <div class="product-card">
            <img
                src="${escapeHTML(product.image || "https://placehold.co/300x200?text=Product")}"
                alt="${escapeHTML(product.name)}"
            >

            <h3>${escapeHTML(product.name)}</h3>

            <p>${Number(product.price).toFixed(2)} جنيه</p>

            <p>المتاح: ${product.stock}</p>

            <button
                onclick="addToCart(${product.id})"
                ${product.stock <= 0 ? "disabled" : ""}
            >
                ${product.stock <= 0 ? "غير متوفر" : "أضف للسلة 🛒"}
            </button>
        </div>
    `).join("");
}

// حماية النصوص المعروضة
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// البحث عن المنتجات
function searchProducts() {
    displayProducts();
}

// تصفية الأقسام
function filterProducts(category) {
    selectedCategory = category;
    displayProducts();
}

// إضافة منتج للسلة
function addToCart(productId, oldPrice) {
    const product = products.find(item => item.id === productId);

    if (!product) {
        alert("المنتج غير موجود.");
        return;
    }

    if (product.stock <= 0) {
        alert("المنتج غير متوفر حاليًا.");
        return;
    }

    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        if (existing.quantity >= product.stock) {
            alert("الكمية المتاحة لا تكفي.");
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

    alert("تمت إضافة المنتج للسلة ❤️");
}

// عرض السلة
function displayCart() {
    const cartContainer = document.getElementById("cartItems");
    const totalElement = document.getElementById("total");

    let total = 0;

    if (cartContainer) {
        if (cart.length === 0) {
            cartContainer.innerHTML = "<p>السلة فارغة 🛒</p>";
        } else {
            cartContainer.innerHTML = cart.map(item => {
                const itemTotal = item.price * item.quantity;
                total += itemTotal;

                return `
                    <div class="cart-item">
                        <span>${escapeHTML(item.name)}</span>

                        <button onclick="changeQuantity(${item.id}, -1)">-</button>

                        <span>${item.quantity}</span>

                        <button onclick="changeQuantity(${item.id}, 1)">+</button>

                        <span>${itemTotal.toFixed(2)} جنيه</span>

                        <button onclick="removeItem(${item.id})">حذف</button>
                    </div>
                `;
            }).join("");
        }
    } else {
        total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );
    }

    if (totalElement) {
        totalElement.textContent = total.toFixed(2) + " جنيه";
    }
}

// تغيير الكمية
function changeQuantity(productId, amount) {
    const item = cart.find(item => item.id === productId);
    const product = products.find(item => item.id === productId);

    if (!item) return;

    const newQuantity = item.quantity + amount;

    if (newQuantity <= 0) {
        removeItem(productId);
        return;
    }

    if (product && newQuantity > product.stock) {
        alert("الكمية المطلوبة أكبر من المتاح.");
        return;
    }

    item.quantity = newQuantity;

    saveCart();
    displayCart();
}

// حذف منتج من السلة
function removeItem(productId) {
    cart = cart.filter(item => item.id !== productId);

    saveCart();
    displayCart();
}

// إتمام الطلب
async function checkout() {
    if (cart.length === 0) {
        alert("السلة فارغة. أضف منتجات أولًا.");
        return;
    }

    const name = document.getElementById("customerName")?.value.trim();
    const phone = document.getElementById("customerPhone")?.value.trim();
    const address = document.getElementById("customerAddress")?.value.trim();

    if (!name || !phone || !address) {
        alert("من فضلك اكتب الاسم ورقم الهاتف والعنوان.");
        return;
    }

    if (!/^01[0125][0-9]{8}$/.test(phone)) {
        alert("اكتب رقم هاتف مصري صحيح مكون من 11 رقم.");
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const orderItems = cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
    }));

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

    if (error) {
        console.error("خطأ حفظ الطلب:", error);
        alert("حصلت مشكلة في تسجيل الطلب. حاول مرة أخرى.");
        return;
    }

    let message = "طلب جديد من متجر بقالة%0A";
    message += "الاسم: " + encodeURIComponent(name) + "%0A";
    message += "الهاتف: " + encodeURIComponent(phone) + "%0A";
    message += "العنوان: " + encodeURIComponent(address) + "%0A";
    message += "المنتجات:%0A";

    orderItems.forEach(item => {
        message +=
            encodeURIComponent(item.name) +
            " × " + item.quantity +
            " = " + (item.price * item.quantity).toFixed(2) +
            " جنيه%0A";
    });

    message += "الإجمالي: " + total.toFixed(2) + " جنيه%0A";
    message += "الدفع: كاش عند الاستلام";

    cart = [];
    saveCart();
    displayCart();

    alert("تم تسجيل طلبك بنجاح ❤️");

    window.open(
        "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + message,
        "_blank"
    );
}

// تشغيل المتجر
document.addEventListener("DOMContentLoaded", function () {
    displayCart();
    loadProducts();

    const searchInput = document.getElementById("searchInput");

    if (searchInput) {
        searchInput.addEventListener("input", searchProducts);
    }
});
// نظام حفظ وتعديل بيانات العميل
document.addEventListener("DOMContentLoaded", function () {

    const fields = [
        "customerName",
        "customerPhone",
        "customerAddress"
    ];

    const savedData = JSON.parse(
        localStorage.getItem("customerData") || "{}"
    );

    fields.forEach(function(id) {
        const field = document.getElementById(id);
        if (!field) return;

        if (savedData[id]) {
            field.value = savedData[id];
        }

        field.readOnly = true;
    });

    const container = document.getElementById("customerAddress").parentElement;

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "حفظ البيانات";
    saveButton.style.background = "#198754";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "تعديل البيانات";
    editButton.style.background = "#555";
    editButton.style.marginRight = "8px";

    container.appendChild(saveButton);
    container.appendChild(editButton);

    saveButton.onclick = function() {

        const data = {};

        fields.forEach(function(id) {
            data[id] = document.getElementById(id).value.trim();
        });

        if (!data.customerName || !data.customerPhone || !data.customerAddress) {
            alert("من فضلك اكتب الاسم ورقم الهاتف والعنوان");
            return;
        }

        localStorage.setItem("customerData", JSON.stringify(data));

        fields.forEach(function(id) {
            document.getElementById(id).readOnly = true;
        });

        alert("تم حفظ بياناتك بنجاح ❤️");
    };

    editButton.onclick = function() {
        fields.forEach(function(id) {
            document.getElementById(id).readOnly = false;
        });

        document.getElementById("customerName").focus();
    };

});
