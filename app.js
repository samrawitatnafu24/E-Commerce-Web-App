// ==========================================
// 1. DATA SETUP
// ==========================================
// Load initial products from LocalStorage or use default mock data if empty
let products = JSON.parse(localStorage.getItem('products')) || [
    { id: 1, title: "Cool Shoes", price: 2500, image: "https://unsplash.com" },
    { id: 2, title: "Classic T-Shirt", price: 800, image: "https://unsplash.com" }
];

// Array to store items added to the shopping cart
let cart = [];

// ==========================================
// 2. DISPLAY PRODUCTS
// ==========================================
function displayProducts() {
    const productList = document.getElementById('product-list');
    productList.innerHTML = ''; // Clear the old list before rendering
    
    // Loop through each product and generate its HTML card
    products.forEach(product => {
        productList.innerHTML += `
            <div class="product-card">
                <img src="${product.image}" alt="${product.title}">
                <h3>${product.title}</h3>
                <p>${product.price} ETB</p>
                <button onclick="addToCart(${product.id})">Add to Cart</button>
                <!-- Red Delete Button to remove unwanted or accidental products -->
                <button onclick="deleteProduct(${product.id})" style="background-color: #e74c3c; margin-top: 5px;">Delete Product</button>
            </div>
        `;
    });
}

// ==========================================
// 3. ADMIN: ADD NEW PRODUCT
// ==========================================
document.getElementById('product-form').addEventListener('submit', function(e) {
    e.preventDefault(); // Prevent page from refreshing on form submission
    
    // Get form input values
    const title = document.getElementById('p-title').value;
    const price = document.getElementById('p-price').value;
    const image = document.getElementById('p-image').value;

    // Create a new product object (using current timestamp as a unique ID)
    const newProduct = { id: Date.now(), title, price: Number(price), image };
    
    // Push the new item into the array and save to LocalStorage
    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products)); 
    
    displayProducts(); // Refresh the list on the screen
    this.reset(); // Clear the form input fields
});

// ==========================================
// 4. ADMIN: DELETE PRODUCT (Remove mistakes)
// ==========================================
window.deleteProduct = function(id) {
    // Keep all products EXCEPT the one that matches the clicked ID
    products = products.filter(p => p.id !== id);
    
    // Update LocalStorage and refresh the screen layout
    localStorage.setItem('products', JSON.stringify(products)); 
    displayProducts(); 
}

// ==========================================
// 5. CART: ADD TO CART
// ==========================================
window.addToCart = function(id) {
    const product = products.find(p => p.id === id);
    if (product) {
        cart.push(product);
        updateCart(); // Refresh cart status
    }
}

// ==========================================
// 6. CART: UPDATE DISPLAY
// ==========================================
function updateCart() {
    // Update the counter text in the header
    document.getElementById('cart-count').innerText = cart.length;
    
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = ''; // Clear previous items
    
    let total = 0;
    
    // Calculate total price and append cart list items
    cart.forEach(item => {
        total += item.price;
        cartItems.innerHTML += `
            <div class="cart-item">
                <span>${item.title}</span>
                <span>${item.price} ETB</span>
            </div>
        `;
    });
    
    // Update total price display field
    document.getElementById('cart-total').innerText = total;
}

// Initialize the app view on launch
displayProducts();
