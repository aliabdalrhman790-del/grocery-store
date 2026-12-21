let cart = [];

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

    displayCart();
    alert("تمت إضافة المنتج للسلة ❤️");
}

function displayCart() {
    let cartItems = document.getElementById("cartItems");
    let totalElement = document.getElementById("total");

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "السلة فارغة";
    }

    let total = 0;

    cart.forEach((item, index) => {
        total += item.price * item.quantity;

        cartItems.innerHTML += `
            <div style="padding:10px;border-bottom:1px solid #ddd">
                <strong>${item.name}</strong>
                <br>
                السعر: ${item.price} جنيه
                <br>
                الكمية: ${item.quantity}
                <br>
                <button onclick="changeQuantity(${index}, 1)">+</button>
                <button onclick="changeQuantity(${index}, -1)">-</button>
                <button onclick="removeItem(${index})">حذف</button>
            </div>
        `;
    });

    totalElement.innerHTML = "الإجمالي: " + total + " جنيه";
}

function changeQuantity(index, amount) {
    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    displayCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    displayCart();
}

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
        alert("اكتب رقم موبايل مصري صحيح");
        return;
    }

    let total = 0;

    let message = "طلب جديد من متجر بقالة 🛒\n\n";
    message += "اسم العميل: " + name + "\n";
    message += "رقم الموبايل: " + phone + "\n";
    message += "العنوان: " + address + "\n\n";

    message += "المنتجات:\n";

    cart.forEach(item => {
        message += item.name + " - الكمية: " + item.quantity;
        message += " - السعر: " + (item.price * item.quantity) + " جنيه\n";

        total += item.price * item.quantity;
    });

    message += "\nالإجمالي: " + total + " جنيه";
    message += "\nالدفع: كاش عند الاستلام";
    message += "\nالتوصيل: جمجرة الجديدة";

    let phoneNumber = "201144547934";

    let whatsappURL = "https://wa.me/" + phoneNumber +
        "?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
}
