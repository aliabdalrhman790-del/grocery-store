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

    let message = "طلب جديد من متجر بقالة 🛒%0A%0A";
    let total = 0;

    cart.forEach(item => {
        message += item.name + " - الكمية: " +
            item.quantity + "%0A";

        total += item.price * item.quantity;
    });

    message += "%0Aالإجمالي: " + total + " جنيه";
    message += "%0Aالدفع: كاش عند الاستلام";
    message += "%0Aالتوصيل: جمجرة الجديدة";

    let phone = "201144547934";

    window.open(
        "https://wa.me/" + phone + "?text=" + message,
        "_blank"
    );
}
