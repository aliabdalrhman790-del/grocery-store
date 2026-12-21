// بيانات الاتصال بقاعدة البيانات
const SUPABASE_URL = "https://etvjwyftgwkgzgvniwcw.supabase.co";

// ضع Publishable Key الخاص بك بين علامتي التنصيص
const SUPABASE_KEY = "sb_publishable_WrV58kpb6Ow8fyLTJJVTKg_xxgAbjgo";

const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// سلة المشتريات
let cart = JSON.parse(localStorage.getItem("groceryCart") || "[]");

let selectedCategory = "all";
let productsData = [];

// حفظ السلة
function saveCart() {
    localStorage.setItem("groceryCart", JSON.stringify(cart));
}

// تحميل المنتجات من قاعدة البيانات
async function loadProducts() {
    const container = document.getElementById("productsList");

    container.innerHTML = "<p>جاري تحميل المنتجات...</p>";

    const { data, error } = await db
        .from("products")
        .select("*")
        .eq("active", true)
        .order("id");

    if (error) {
        console.error(error);
        container.innerHTML = "<p>حدث خطأ في تحميل المنتجات. حاول مرة أخرى.</p>";
        return;
    }

    productsData = data || [];

    displayProducts();
}

// عرض المنتجات
function displayProducts() {
    const container = document.getElementById("productsList");

    container.innerHTML = "";

    if (productsData.length === 0) {
        container.innerHTML = "<p>لا توجد منتجات حاليًا.</p>";
        return;
    }

    productsData.forEach((product, index) => {
        const card = document.createElement("div");
        card.className = "product";
        card.dataset.category = product.category;

        const image = document.createElement("img");
        image.src = product.image || "";
        image.alt = product.name;
        image.onerror = function () {
            this.style.display = "none";
        };

        const title = document.createElement("h3");
        title.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = product.price + " جنيه";

        const button = document.createElement("button");
        button.textContent = "أضف للسلة";
        button.onclick = () => addToCart(product.id);

        card.append(image, title, price, button);

        container.appendChild(card);
    });

    applyFilters();
}

// إضافة منتج للسلة
function addToCart(productId) {
    const product = productsData.find(p => p.id === productId);

    if (!product) return;

    const existing = cart.find(item => item.id === productId);

    if (existing) {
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
    const cartItems = document.getElementById("cartItems");
    const totalElement = document.getElementById("total");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.textContent = "السلة فارغة 🛒";
    }

    let total = 0;

    cart.forEach((item, index) => {
        total += item.price * item.quantity;

        const row = document.createElement("div");
        row.style.padding = "12px";
        row.style.borderBottom = "1px solid #ddd";

        const title = document.createElement("strong");
        title.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "السعر: " + item.price + " جنيه";

        const quantity = document.createElement("p");
        quantity.textContent = "الكمية: " + item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.onclick = () => changeQuantity(index, 1);

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.onclick = () => changeQuantity(index, -1);

        const remove = document.createElement("button");
        remove.textContent = "حذف";
        remove.onclick = () => removeItem(index);

        row.append(title, price, quantity, plus, minus, remove);
        cartItems.appendChild(row);
    });

    totalElement.textContent = "الإجمالي: " + total + " جنيه";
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

// البحث
function searchProducts() {
    applyFilters();
}

// تطبيق البحث والأقسام
function applyFilters() {
    const search = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    document.querySelectorAll("#productsList .product")
        .forEach(product => {
            const category = product.dataset.category;
            const name = product.querySelector("h3").textContent.toLowerCase();

            const categoryMatch =
                selectedCategory === "all" ||
                category === selectedCategory;

            const searchMatch = name.includes(search);

            product.style.display =
                categoryMatch && searchMatch ? "block" : "none";
        });
}

// تأكيد الطلب
async function checkout() {
    if (cart.length === 0) {
        alert("السلة فارغة، أضف منتجات أولاً");
        return;
    }

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();

    if (!name || !phone || !address) {
        alert("من فضلك اكتب الاسم ورقم الموبايل والعنوان");
        return;
    }

    if (!/^01[0125][0-9]{8}$/.test(phone)) {
        alert("من فضلك اكتب رقم موبايل مصري صحيح");
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const orderItems = cart.map(item => ({
        product_id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
    }));

    const button = document.querySelector("#cart button[onclick='checkout()']");
    button.disabled = true;
    button.textContent = "جاري إرسال الطلب...";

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

        if (error) {
            throw error;
        }

        let message = "🛒 طلب جديد من متجر بقالة\n\n";
        message += "👤 اسم العميل: " + name + "\n";
        message += "📱 رقم الموبايل: " + phone + "\n";
        message += "📍 العنوان: " + address + "\n\n";
        message += "المنتجات المطلوبة:\n";

        cart.forEach(item => {
            message += item.name + " × " +
                item.quantity + " = " +
                (item.price * item.quantity) + " جنيه\n";
        });

        message += "\n💰 الإجمالي: " + total + " جنيه";
        message += "\n💵 الدفع: كاش عند الاستلام";
        message += "\n🚚 التوصيل: جمجرة الجديدة";

        const whatsappURL =
            "https://wa.me/201144547934?text=" +
            encodeURIComponent(message);

        window.open(whatsappURL, "_blank");

        cart = [];
        saveCart();
        displayCart();

        alert("تم تسجيل طلبك بنجاح ❤️");

    } catch (error) {
        console.error(error);
        alert("حصل خطأ في تسجيل الطلب. حاول مرة أخرى.");
    } finally {
        button.disabled = false;
        button.textContent = "تأكيد الطلب على واتساب";
    }
}

// تشغيل الموقع
displayCart();
loadProducts();
