// Particles for background
function createParticles(containerId, count) {
    const container = document.getElementById(containerId);
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        const size = Math.random() * 5 + 3;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 5}s`;
        particle.style.animationDuration = `${Math.random() * 10 + 15}s`;
        container.appendChild(particle);
    }
}
createParticles('login-particles', 20);

// Update login icon based on selected user type
const userTypeSelect = document.getElementById('user-type');
const loginIcon = document.querySelector('.login-icon i');

userTypeSelect.addEventListener('change', function() {
    const userType = this.value;
    if (userType === 'farmer') {
        loginIcon.className = 'fas fa-tractor';
    } else if (userType === 'distributor') {
        loginIcon.className = 'fas fa-truck-loading';
    } else if (userType === 'retailer') {
        loginIcon.className = 'fas fa-store';
    } else if (userType === 'transporter') {
        loginIcon.className = 'fas fa-truck';
    }
});

// Registration modal
const registrationModal = document.getElementById('registration-modal');
const modalTitle = document.getElementById('modal-title');
const registerType = document.getElementById('register-type');
const registrationForm = document.getElementById('registration-form');
const closeModal = document.getElementById('close-modal');

document.getElementById('register-link').addEventListener('click', function(e) {
    e.preventDefault();
    const userType = document.getElementById('user-type').value;
    const userTypeText = userType === 'distributor' ? 'Marketplace Vendor' : 
                        userType === 'transporter' ? 'Transporter' : 
                        userType.charAt(0).toUpperCase() + userType.slice(1);
    modalTitle.textContent = `Register as ${userTypeText}`;
    registerType.value = userType;
    registrationModal.style.display = 'flex';
});

closeModal.addEventListener('click', function() {
    registrationModal.style.display = 'none';
});

registrationForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const user = {
        name: document.getElementById('register-name').value,
        email: document.getElementById('register-email').value,
        password: document.getElementById('register-password').value,
        phone: document.getElementById('register-phone').value,
        location: document.getElementById('register-location').value,
        type: registerType.value,
        wallet: 0
    };
    
    // For transporters, add additional fields
    if (user.type === 'transporter') {
        user.vehicleType = '';
        user.vehicleCapacity = 0;
        user.licenseNumber = '';
    }
    
    let users = JSON.parse(localStorage.getItem('agriConnectUsers')) || [];
    users.push(user);
    localStorage.setItem('agriConnectUsers', JSON.stringify(users));
    registrationForm.reset();
    registrationModal.style.display = 'none';
    alert('Registration successful! You can now login.');
});

// Login functionality
document.getElementById('login-btn').addEventListener('click', function() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const userType = document.getElementById('user-type').value;
    authenticateUser(email, password, userType);
});

function authenticateUser(email, password, type) {
    const users = JSON.parse(localStorage.getItem('agriConnectUsers')) || [];
    const user = users.find(u => u.email === email && u.password === password && u.type === type);
    if (user) {
        localStorage.setItem('agriConnectCurrentUser', JSON.stringify(user));
        document.querySelector('.main-content').style.display = 'none';
        document.getElementById(`${type}-dashboard`).style.display = 'block';
        document.getElementById(`${type}-user-name`).textContent = user.name;
        document.getElementById(`${type}-wallet`).textContent = user.wallet.toFixed(2);
        
        if (type === 'farmer') {
            loadFarmerDashboard();
        } else if (type === 'distributor') {
            loadDistributorDashboard();
        } else if (type === 'retailer') {
            loadRetailerDashboard();
        } else if (type === 'transporter') {
            loadTransporterDashboard();
        }
    } else {
        alert('Invalid credentials or user type mismatch!');
    }
}

// Logout
document.getElementById('farmer-logout').addEventListener('click', function() {
    logoutUser('farmer');
});
document.getElementById('distributor-logout').addEventListener('click', function() {
    logoutUser('distributor');
});
document.getElementById('retailer-logout').addEventListener('click', function() {
    logoutUser('retailer');
});
document.getElementById('transporter-logout').addEventListener('click', function() {
    logoutUser('transporter');
});

function logoutUser(type) {
    localStorage.removeItem('agriConnectCurrentUser');
    document.getElementById(`${type}-dashboard`).style.display = 'none';
    document.querySelector('.main-content').style.display = 'flex';
    document.getElementById('login-email').value = '';
    document.getElementById('login-password').value = '';
}

// Dashboard navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function() {
        const tab = this.getAttribute('data-tab');
        const dashboard = this.closest('.dashboard');
        dashboard.querySelectorAll('.nav-item').forEach(nav => {
            nav.classList.remove('active');
        });
        this.classList.add('active');
        dashboard.querySelectorAll('.dashboard-card').forEach(card => {
            card.style.display = 'none';
        });
        dashboard.querySelector(`#${tab}-tab`).style.display = 'block';
        
        const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
        if (currentUser) {
            if (currentUser.type === 'farmer' && tab === 'my-listings') {
                loadFarmerDashboard();
            } else if (currentUser.type === 'distributor' && tab === 'browse-grains') {
                loadDistributorDashboard();
            } else if (currentUser.type === 'retailer' && tab === 'retailer-browse') {
                loadRetailerDashboard();
            } else if (currentUser.type === 'retailer' && tab === 'retailer-buy-grains') {
                loadRetailerFarmerGrains();
            } else if (currentUser.type === 'transporter' && tab === 'available-jobs') {
                loadTransporterData();
            }
        }
    });
});

// Farmer dashboard
function loadFarmerDashboard() {
    const listings = JSON.parse(localStorage.getItem('grainListings')) || [];
    const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
    const farmerListings = listings.filter(listing => listing.farmerEmail === currentUser.email);
    const grainList = document.getElementById('farmer-grain-list');
    if (farmerListings.length > 0) {
        grainList.innerHTML = '';
        farmerListings.forEach((listing, index) => {
            const item = document.createElement('div');
            item.className = 'grain-item';
            item.innerHTML = `
                <div class="grain-info">
                    <div class="grain-name">${listing.type}</div>
                    <div class="grain-details">Quantity: ${listing.quantity}kg | Price: ₹${listing.price}/kg | Quality: ${listing.quality}</div>
                </div>
                <div class="grain-actions">
                    <button class="action-btn" onclick="editListing('${listing.id}')">Edit</button>
                    <button class="action-btn" onclick="deleteListing('${listing.id}')">Delete</button>
                </div>
            `;
            grainList.appendChild(item);
        });
    } else {
        grainList.innerHTML = '<p>You haven\'t listed any grains yet.</p>';
    }
    // Farmer orders
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const farmerOrders = orders.filter(order => order.farmerEmail === currentUser.email);
    const orderList = document.getElementById('farmer-order-list');
    if (farmerOrders.length > 0) {
        orderList.innerHTML = '';
        farmerOrders.forEach(order => {
            const item = document.createElement('div');
            item.className = 'grain-item';
            item.innerHTML = `
                <div class="grain-info">
                    <div class="grain-name">${order.grainType} - Order #${order.id.slice(-4)}</div>
                    <div class="grain-details">Quantity: ${order.quantity}kg | Total: ₹${order.total} | By: ${order.distributorName}</div>
                </div>
                <div class="grain-actions">
                    <button class="action-btn" onclick="acceptOrder('${order.id}')">Accept</button>
                    <button class="action-btn" onclick="rejectOrder('${order.id}')">Reject</button>
                </div>
            `;
            orderList.appendChild(item);
        });
    } else {
        orderList.innerHTML = '<p>No order requests yet.</p>';
    }
    
    // Load logistics data
    loadFarmerLogisticsData();
}

// List grain
document.getElementById('list-grain-btn').addEventListener('click', function() {
    const type = document.getElementById('grain-type').value;
    const quantity = document.getElementById('grain-quantity').value;
    const quality = document.getElementById('grain-quality').value;
    const msp = document.getElementById('grain-msp').value;
    const price = document.getElementById('grain-price').value;
    if (!type || !quantity || !quality || !msp || !price) {
        alert('Please fill all fields');
        return;
    }
    const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
    const listing = {
        id: 'grain_' + Date.now(),
        type,
        quantity,
        quality,
        msp,
        price,
        farmerName: currentUser.name,
        farmerEmail: currentUser.email,
        farmerLocation: currentUser.location,
        date: new Date().toLocaleDateString()
    };
    let listings = JSON.parse(localStorage.getItem('grainListings')) || [];
    listings.push(listing);
    localStorage.setItem('grainListings', JSON.stringify(listings));
    loadFarmerDashboard();
    document.getElementById('grain-type').value = '';
    document.getElementById('grain-quantity').value = '';
    document.getElementById('grain-quality').value = 'A';
    document.getElementById('grain-msp').value = '';
    document.getElementById('grain-price').value = '';
    alert('Grain listed successfully!');
});

// Distributor dashboard
function loadDistributorDashboard() {
    const grainList = document.getElementById('distributor-grain-list');
    const listings = JSON.parse(localStorage.getItem('grainListings')) || [];
    if (listings.length > 0) {
        grainList.innerHTML = '';
        listings.forEach((listing) => {
            const item = document.createElement('div');
            item.className = 'grain-item';
            item.innerHTML = `
                <div class="grain-info">
                    <div class="grain-name">${listing.type} (${listing.quality} Grade)</div>
                    <div class="grain-details">Quantity: ${listing.quantity}kg | Price: ₹${listing.price}/kg | Farmer: ${listing.farmerName}, ${listing.farmerLocation}</div>
                </div>
                <div class="grain-actions">
                    <button class="action-btn" onclick="showOrderForm('${listing.id}')">Place Order</button>
                </div>
                <div class="order-form" id="order-form-${listing.id}">
                    <div class="form-row">
                        <label for="order-quantity-${listing.id}">Quantity (kg)</label>
                        <input type="number" id="order-quantity-${listing.id}" max="${listing.quantity}" value="1">
                    </div>
                    <div class="form-row">
                        <p>Total: ₹<span id="order-total-${listing.id}">${listing.price}</span></p>
                    </div>
                    <button class="btn btn-primary" onclick="placeOrder('${listing.id}')">Confirm Order</button>
                    <button class="btn" onclick="hideOrderForm('${listing.id}')">Cancel</button>
                </div>
            `;
            grainList.appendChild(item);
            document.getElementById(`order-quantity-${listing.id}`).addEventListener('input', function() {
                const quantity = this.value;
                const price = listing.price;
                document.getElementById(`order-total-${listing.id}`).textContent = (quantity * price).toFixed(2);
            });
        });
    } else {
        grainList.innerHTML = '<p>No grains available for purchase.</p>';
    }
    const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const distributorOrders = orders.filter(order => order.distributorEmail === currentUser.email);
    const orderList = document.getElementById('distributor-order-list');
    if (distributorOrders.length > 0) {
        orderList.innerHTML = '';
        distributorOrders.forEach(order => {
            const statusClass = order.status === 'Accepted' ? 'status-accepted' :
                order.status === 'Pending' ? 'status-pending' : 'status-rejected';
            const item = document.createElement('div');
            item.className = 'grain-item';
            item.innerHTML = `
                <div class="grain-info">
                    <div class="grain-name">${order.grainType} - Order #${order.id.slice(-4)}</div>
                    <div class="grain-details">Quantity: ${order.quantity}kg | Total: ₹${order.total} | Status: <span class="${statusClass}">${order.status}</span></div>
                </div>
            `;
            orderList.appendChild(item);
        });
    } else {
        orderList.innerHTML = '<p>You haven\'t placed any orders yet.</p>';
    }
    
    // Load distributor orders for pickup
    loadDistributorOrdersForPickup();
}

// Show/hide order form for distributor
function showOrderForm(listingId) {
    document.querySelectorAll('.order-form').forEach(form => {
        form.style.display = 'none';
    });
    document.getElementById(`order-form-${listingId}`).style.display = 'block';
}

function hideOrderForm(listingId) {
    document.getElementById(`order-form-${listingId}`).style.display = 'none';
}

// Place order (distributor)
function placeOrder(listingId) {
    const listings = JSON.parse(localStorage.getItem('grainListings')) || [];
    const listing = listings.find(l => l.id === listingId);
    const quantityInput = document.getElementById(`order-quantity-${listingId}`);
    const quantity = parseInt(quantityInput.value);
    if (!quantity || quantity <= 0) {
        alert('Please enter a valid quantity');
        return;
    }
    if (quantity > listing.quantity) {
        alert(`Only ${listing.quantity}kg available`);
        return;
    }
    const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
    const order = {
        id: 'order_' + Date.now(),
        grainId: listingId,
        grainType: listing.type,
        quantity: quantity,
        price: listing.price,
        total: (quantity * listing.price).toFixed(2),
        distributorName: currentUser.name,
        distributorEmail: currentUser.email,
        farmerName: listing.farmerName,
        farmerEmail: listing.farmerEmail,
        status: 'Pending',
        date: new Date().toLocaleDateString()
    };
    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    listing.quantity -= quantity;
    if (listing.quantity <= 0) {
        const updatedListings = listings.filter(l => l.id !== listingId);
        localStorage.setItem('grainListings', JSON.stringify(updatedListings));
    } else {
        localStorage.setItem('grainListings', JSON.stringify(listings));
    }
    hideOrderForm(listingId);
    loadDistributorDashboard();
    alert('Order placed successfully!');
}

// Retailer dashboard
function loadRetailerDashboard() {
    const distributorList = document.getElementById('retailer-distributor-list');
    const users = JSON.parse(localStorage.getItem('agriConnectUsers')) || [];
    const distributors = users.filter(user => user.type === 'distributor');
    if (distributors.length > 0) {
        distributorList.innerHTML = '';
        distributors.forEach(distributor => {
            const listings = JSON.parse(localStorage.getItem('grainListings')) || [];
            const distributorListings = listings.filter(listing => listing.farmerEmail === distributor.email);
            const item = document.createElement('div');
            item.className = 'grain-item';
            let detailsHtml = '';
            if (distributorListings.length > 0) {
                detailsHtml = `<div class="grain-details">Offers ${distributorListings.length} grain types | Location: ${distributor.location}</div>`;
            } else {
                detailsHtml = `<div class="grain-details">No grains currently available | Location: ${distributor.location}</div>`;
            }
            item.innerHTML = `
                <div class="grain-info">
                    <div class="grain-name">${distributor.name}</div>
                    ${detailsHtml}
                </div>
                <div class="grain-actions">
                    <button class="action-btn" onclick="viewDistributor('${distributor.email}')">View Products</button>
                </div>
            `;
            distributorList.appendChild(item);
        });
    } else {
        distributorList.innerHTML = '<p>No vendors registered yet.</p>';
    }
    // Retailer orders
    const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
    const orders = JSON.parse(localStorage.getItem('retailerOrders')) || [];
    const retailerOrders = orders.filter(order => order.retailerEmail === currentUser.email);
    const orderList = document.getElementById('retailer-order-list');
    if (retailerOrders.length > 0) {
        orderList.innerHTML = '';
        retailerOrders.forEach(order => {
            const item = document.createElement('div');
            item.className = 'grain-item';
            item.innerHTML = `
                <div class="grain-info">
                    <div class="grain-name">${order.grainType} - Order #${order.id.slice(-4)}</div>
                    <div class="grain-details">Quantity: ${order.quantity}kg | Total: ₹${order.total} | From: ${order.distributorName}</div>
                </div>
            `;
            orderList.appendChild(item);
        });
    } else {
        orderList.innerHTML = '<p>You haven\'t placed any orders yet.</p>';
    }
}

// ---- Buy from Farmers: Retailer Section ----
function loadRetailerFarmerGrains() {
    const grainList = document.getElementById('retailer-farmer-grain-list');
    const listings = JSON.parse(localStorage.getItem('grainListings')) || [];
    const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
    if (listings.length > 0) {
        grainList.innerHTML = '';
        listings.forEach(listing => {
            const item = document.createElement('div');
            item.className = 'grain-item';
            item.innerHTML = `
                <div class="grain-info">
                    <div class="grain-name">${listing.type} (${listing.quality} Grade)</div>
                    <div class="grain-details">Quantity: ${listing.quantity}kg | Price: ₹${listing.price}/kg | Farmer: ${listing.farmerName}, ${listing.farmerLocation}</div>
                </div>
                <div class="grain-actions">
                    <button class="action-btn" onclick="showRetailerOrderForm('${listing.id}')">Place Order</button>
                </div>
                <div class="order-form" id="retailer-order-form-${listing.id}">
                    <div class="form-row">
                        <label for="retailer-order-quantity-${listing.id}">Quantity (kg)</label>
                        <input type="number" id="retailer-order-quantity-${listing.id}" max="${listing.quantity}" value="1">
                    </div>
                    <div class="form-row">
                        <p>Total: ₹<span id="retailer-order-total-${listing.id}">${listing.price}</span></p>
                    </div>
                    <button class="btn btn-primary" onclick="retailerPlaceOrder('${listing.id}')">Confirm Order</button>
                    <button class="btn" onclick="hideRetailerOrderForm('${listing.id}')">Cancel</button>
                </div>
            `;
            grainList.appendChild(item);
            document.getElementById(`retailer-order-quantity-${listing.id}`).addEventListener('input', function() {
                const quantity = this.value;
                const price = listing.price;
                document.getElementById(`retailer-order-total-${listing.id}`).textContent = (quantity * price).toFixed(2);
            });
        });
    } else {
        grainList.innerHTML = '<p>No grains available for purchase.</p>';
    }
}

function showRetailerOrderForm(listingId) {
    document.querySelectorAll('.order-form').forEach(form => { form.style.display = 'none'; });
    document.getElementById(`retailer-order-form-${listingId}`).style.display = 'block';
}

function hideRetailerOrderForm(listingId) {
    document.getElementById(`retailer-order-form-${listingId}`).style.display = 'none';
}

function retailerPlaceOrder(listingId) {
    const listings = JSON.parse(localStorage.getItem('grainListings')) || [];
    const listing = listings.find(l => l.id === listingId);
    const quantityInput = document.getElementById(`retailer-order-quantity-${listingId}`);
    const quantity = parseInt(quantityInput.value);
    if (!quantity || quantity <= 0) {
        alert('Please enter a valid quantity');
        return;
    }
    if (quantity > listing.quantity) {
        alert(`Only ${listing.quantity}kg available`);
        return;
    }
    const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
    const order = {
        id: 'retailer_order_' + Date.now(),
        grainId: listingId,
        grainType: listing.type,
        quantity: quantity,
        price: listing.price,
        total: (quantity * listing.price).toFixed(2),
        retailerName: currentUser.name,
        retailerEmail: currentUser.email,
        farmerName: listing.farmerName,
        farmerEmail: listing.farmerEmail,
        status: 'Pending',
        date: new Date().toLocaleDateString()
    };
    let orders = JSON.parse(localStorage.getItem('retailerOrders')) || [];
    orders.push(order);
    localStorage.setItem('retailerOrders', JSON.stringify(orders));
    listing.quantity -= quantity;
    if (listing.quantity <= 0) {
        const updatedListings = listings.filter(l => l.id !== listingId);
        localStorage.setItem('grainListings', JSON.stringify(updatedListings));
    } else {
        localStorage.setItem('grainListings', JSON.stringify(listings));
    }
    hideRetailerOrderForm(listingId);
    loadRetailerFarmerGrains();
    alert('Order placed successfully!');
}

// ---- Resource Section ----
function openResource(resourceType) {
    const resourceModal = document.getElementById('resource-modal');
    const resourceModalTitle = document.getElementById('resource-modal-title');
    const resourceModalContent = document.getElementById('resource-modal-content');
    const closeResourceModal = document.getElementById('close-resource-modal');
    
    // Set content based on resource type
    switch(resourceType) {
        case 'schemes':
            resourceModalTitle.textContent = 'Government Schemes';
            resourceModalContent.innerHTML = `
                <h3>Available Government Schemes</h3>
                <div class="resource-document">
                    <h4>PM-KISAN</h4>
                    <p>Pradhan Mantri Kisan Samman Nidhi provides financial assistance to landholding farmers.</p>
                    <p><strong>Eligibility:</strong> Small and marginal farmers with landholding up to 2 hectares</p>
                    <p><strong>Benefits:</strong> ₹6,000 per year in three equal installments</p>
                    <a href="#" class="btn btn-primary">Apply Now</a>
                </div>
                <div class="resource-document">
                    <h4>Soil Health Card</h4>
                    <p>Get your soil tested and receive recommendations for appropriate fertilizer usage.</p>
                    <p><strong>Benefits:</strong> Improved soil health, optimized fertilizer use, increased yield</p>
                    <a href="#" class="btn btn-primary">Apply for Soil Testing</a>
                </div>
            `;
            break;
            
        case 'advisory':
            resourceModalTitle.textContent = 'Crop Advisory';
            resourceModalContent.innerHTML = `
                <h3>Current Season Crop Advisory</h3>
                <div class="resource-video">
                    <iframe width="100%" height="100%" src="https://www.youtube.com/embed/6plg7ZhrWxU" frameborder="0" allowfullscreen></iframe>
                </div>
                <div class="resource-document">
                    <h4>Kharif Season Recommendations</h4>
                    <ul>
                        <li>Prepare land properly with deep plowing</li>
                        <li>Use certified seeds for better yield</li>
                        <li>Follow recommended spacing for planting</li>
                        <li>Apply fertilizers based on soil test results</li>
                        <li>Implement integrated pest management</li>
                    </ul>
                </div>
            `;
            break;
            
        case 'weather':
            resourceModalTitle.textContent = 'Weather Forecast';
            resourceModalContent.innerHTML = `
                <h3>7-Day Weather Forecast</h3>
                <div class="resource-document">
                    <h4>Current Conditions</h4>
                    <p>Temperature: 28°C | Humidity: 65% | Wind: 10 km/h</p>
                    <p>Rain probability: 30% | Soil moisture: Good</p>
                </div>
                <div class="resource-document">
                    <h4>7-Day Forecast</h4>
                    <p>Monday: Partly cloudy, 28°C / 20°C</p>
                    <p>Tuesday: Light rain, 26°C / 19°C</p>
                    <p>Wednesday: Cloudy, 27°C / 19°C</p>
                    <p>Thursday: Sunny, 29°C / 21°C</p>
                    <p>Friday: Sunny, 30°C / 22°C</p>
                    <p>Saturday: Partly cloudy, 29°C / 21°C</p>
                    <p>Sunday: Light rain, 27°C / 20°C</p>
                </div>
                <div class="resource-document">
                    <h4>Farming Recommendations</h4>
                    <p>• Good time for sowing operations in the next 3 days</p>
                    <p>• Light irrigation recommended before expected rain</p>
                    <p>• Harvest ripe crops before Wednesday's expected rain</p>
                </div>
            `;
            break;
            
        case 'modern-tech':
            resourceModalTitle.textContent = 'Modern Farming Techniques';
            resourceModalContent.innerHTML = `
                <h3>Modern Farming Methods</h3>
                <div class="resource-video">
                    <iframe width="100%" height="100%" src="https://www.youtube.com/embed/XMlYDKGI6U8" frameborder="0" allowfullscreen></iframe>
                </div>
                <div class="resource-document">
                    <h4>Drip Irrigation</h4>
                    <p>Save up to 60% water with drip irrigation systems that deliver water directly to plant roots.</p>
                    <p><strong>Benefits:</strong> Water conservation, reduced weed growth, improved plant health</p>
                </div>
                <div class="resource-document">
                    <h4>Hydroponics</h4>
                    <p>Grow plants without soil using nutrient-rich water solutions.</p>
                    <p><strong>Benefits:</strong> Higher yields, faster growth, year-round production</p>
                </div>
            `;
            break;
            
        case 'crop-rotation':
            resourceModalTitle.textContent = 'Crop Rotation Guide';
            resourceModalContent.innerHTML = `
                <h3>Crop Rotation for Better Yield</h3>
                <div class="resource-video">
                    <iframe width="100%" height="100%" src="https://www.youtube.com/embed/6plg7ZhrWxU" frameborder="0" allowfullscreen></iframe>
                </div>
                <div class="resource-document">
                    <h4>Benefits of Crop Rotation</h4>
                    <ul>
                        <li>Improves soil fertility</li>
                        <li>Reduces pest and disease problems</li>
                        <li>Increases crop yield</li>
                        <li>Reduces soil erosion</li>
                    </ul>
                </div>
                <div class="resource-document">
                    <h4>Sample Rotation Plan</h4>
                    <p>Year 1: Legumes (peas, beans) - to fix nitrogen in soil</p>
                    <p>Year 2: Leafy crops (spinach, lettuce) - to use nitrogen</p>
                    <p>Year 3: Fruiting vegetables (tomatoes, peppers) - moderate feeders</p>
                    <p>Year 4: Root crops (carrots, potatoes) - light feeders</p>
                </div>
            `;
            break;
            
        case 'organic':
            resourceModalTitle.textContent = 'Organic Farming Methods';
            resourceModalContent.innerHTML = `
                <h3>Organic Farming Techniques</h3>
                <div class="resource-video">
                    <iframe width="100%" height="100%" src="https://www.youtube.com/embed/rm1o-1V4M_4" frameborder="0" allowfullscreen></iframe>
                </div>
                <div class="resource-document">
                    <h4>Natural Pest Control</h4>
                    <p>Use neem oil, garlic spray, and companion planting to control pests without chemicals.</p>
                    <p><strong>Benefits:</strong> Chemical-free produce, healthier soil, biodiversity</p>
                </div>
                <div class="resource-document">
                    <h4>Composting</h4>
                    <p>Turn farm waste into nutrient-rich compost to improve soil health.</p>
                    <p><strong>Method:</strong> Layer green materials (nitrogen-rich) and brown materials (carbon-rich)</p>
                </div>
            `;
            break;
    }
    
    resourceModal.style.display = 'flex';
    
    closeResourceModal.addEventListener('click', function() {
        resourceModal.style.display = 'none';
    });
}

// View distributor's products (for retailers)
function viewDistributor(distributorEmail) {
    alert(`Viewing products from vendor: ${distributorEmail}`);
}

// Accept/reject orders for farmers
function acceptOrder(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = 'Accepted';
        localStorage.setItem('orders', JSON.stringify(orders));
        loadFarmerDashboard();
    }
}

function rejectOrder(orderId) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = 'Rejected';
        const listings = JSON.parse(localStorage.getItem('grainListings')) || [];
        const listing = listings.find(l => l.id === order.grainId);
        if (listing) {
            listing.quantity += parseInt(order.quantity);
            localStorage.setItem('grainListings', JSON.stringify(listings));
        }
        localStorage.setItem('orders', JSON.stringify(orders));
        loadFarmerDashboard();
    }
}

// ---- Logistics Functions ----
function showLogisticsTab(tabName) {
    document.querySelectorAll('.logistics-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`logistics-${tabName}`).classList.add('active');
}

function showDistributorLogisticsTab(tabName) {
    document.querySelectorAll('.logistics-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`distributor-${tabName}`).classList.add('active');
}

function showRetailerLogisticsTab(tabName) {
    document.querySelectorAll('.logistics-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.getElementById(`retailer-${tabName}`).classList.add('active');
}

// Simulate loading logistics data
function loadFarmerLogisticsData() {
    // Simulate API call to get logistics data
    setTimeout(() => {
        document.getElementById('farmer-pickup-requests').innerHTML = `
            <div class="shipment-card">
                <div class="shipment-status">
                    <span>Order #ORD-1234</span>
                    <span class="status-badge status-pending">Pending</span>
                </div>
                <div class="shipment-route">
                    <div class="route-point active">
                        <div class="route-icon"><i class="fas fa-map-marker-alt"></i></div>
                        <div class="route-label">Farm Location</div>
                    </div>
                    <div class="route-line"></div>
                    <div class="route-point">
                        <div class="route-icon"><i class="fas fa-store"></i></div>
                        <div class="route-label">Vendor Location</div>
                    </div>
                </div>
                <div class="eta-display">
                    <i class="fas fa-clock"></i> ETA: Not yet scheduled
                </div>
                <div class="shipment-actions">
                    <button class="btn btn-primary">Accept Pickup</button>
                    <button class="btn btn-secondary">View Details</button>
                </div>
            </div>
        `;
        
        document.getElementById('farmer-shipments').innerHTML = `
            <div class="shipment-card">
                <div class="shipment-status">
                    <span>Order #ORD-5678</span>
                    <span class="status-badge status-intransit">In Transit</span>
                </div>
                <div class="shipment-route">
                    <div class="route-point">
                        <div class="route-icon"><i class="fas fa-map-marker-alt"></i></div>
                        <div class="route-label">Farm Location</div>
                    </div>
                    <div class="route-line"></div>
                    <div class="route-point active">
                        <div class="route-icon"><i class="fas fa-truck"></i></div>
                        <div class="route-label">In Transit</div>
                    </div>
                    <div class="route-line"></div>
                    <div class="route-point">
                        <div class="route-icon"><i class="fas fa-store"></i></div>
                        <div class="route-label">Vendor Location</div>
                    </div>
                </div>
                <div class="map-container">
                    <i class="fas fa-map-marked-alt"></i> Live GPS Tracking Active
                </div>
                <div class="eta-display">
                    <i class="fas fa-clock"></i> ETA: 2 hours 15 minutes
                </div>
                <div class="shipment-actions">
                    <button class="btn btn-primary">Track Shipment</button>
                    <button class="btn btn-secondary">Contact Driver</button>
                </div>
            </div>
        `;
    }, 1000);
}

function loadDistributorOrdersForPickup() {
    // Simulate API call to get distributor logistics data
    setTimeout(() => {
        document.getElementById('distributor-orders-for-pickup').innerHTML = `
            <div class="order-card">
                <h4>Order #ORD-9876</h4>
                <p>Wheat - 500kg</p>
                <p>From: Farmer Sharma, Village: Palampur</p>
                <button class="btn btn-primary" onclick="showPickupOptions('ORD-9876')">Arrange Pickup</button>
            </div>
            <div class="order-card">
                <h4>Order #ORD-5432</h4>
                <p>Rice - 300kg</p>
                <p>From: Farmer Singh, Village: Solan</p>
                <button class="btn btn-primary" onclick="showPickupOptions('ORD-5432')">Arrange Pickup</button>
            </div>
        `;
        
        document.getElementById('distributor-shipments').innerHTML = `
            <div class="shipment-card">
                <div class="shipment-status">
                    <span>Shipment #SHP-001</span>
                    <span class="status-badge status-pickedup">Picked Up</span>
                </div>
                <p>Carrying: Wheat, Rice, Vegetables</p>
                <p>Transporter: Sharma Transport</p>
                <div class="eta-display">
                    <i class="fas fa-clock"></i> ETA: 3 hours 30 minutes
                </div>
                <div class="shipment-actions">
                    <button class="btn btn-primary">Track Shipment</button>
                </div>
            </div>
        `;
    }, 1000);
}

function showPickupOptions(orderId) {
    // Show pickup options modal
    const logisticsModal = document.getElementById('logistics-modal');
    const logisticsModalTitle = document.getElementById('logistics-modal-title');
    const logisticsModalContent = document.getElementById('logistics-modal-content');
    const closeLogisticsModal = document.getElementById('close-logistics-modal');
    
    logisticsModalTitle.textContent = `Arrange Pickup for Order ${orderId}`;
    logisticsModalContent.innerHTML = `
        <div class="logistics-options">
            <h3>Select Pickup Method</h3>
            <div class="logistics-option" onclick="selectLogisticsOption(this)">
                <input type="radio" name="pickup-method" value="self-deliver">
                <label>Self Deliver</label>
                <div class="logistics-option-details">
                    <p>You will deliver the produce yourself to the buyer.</p>
                </div>
            </div>
            <div class="logistics-option" onclick="selectLogisticsOption(this)">
                <input type="radio" name="pickup-method" value="vendor-pickup">
                <label>Vendor Pickup</label>
                <div class="logistics-option-details">
                    <p>The buyer will arrange to pick up the produce from your location.</p>
                </div>
            </div>
            <div class="logistics-option" onclick="selectLogisticsOption(this)">
                <input type="radio" name="pickup-method" value="shared-pooling">
                <label>Shared Pooling</label>
                <div class="logistics-option-details">
                    <p>Join other farmers in your area to share transportation costs.</p>
                    <p><strong>Estimated Cost:</strong> ₹500-800</p>
                    <p><strong>Estimated Delivery:</strong> 2-3 days</p>
                </div>
            </div>
            <div class="logistics-option" onclick="selectLogisticsOption(this)">
                <input type="radio" name="pickup-method" value="third-party">
                <label>Third Party Logistics</label>
                <div class="logistics-option-details">
                    <p>Hire a dedicated transporter for your shipment.</p>
                    <div class="transporter-list">
                        <div class="transporter-item" onclick="selectTransporter(this)">
                            <div class="transporter-avatar">
                                <i class="fas fa-truck"></i>
                            </div>
                            <div class="transporter-info">
                                <h4>Sharma Transport</h4>
                                <p>5 ton capacity | ₹1200</p>
                                <div class="transporter-rating">
                                    <i class="fas fa-star"></i>
                                    <i class="fas fa-star"></i>
                                    <i class="fas fa-star"></i>
                                    <i class="fas fa-star"></i>
                                    <i class="fas fa-star-half-alt"></i>
                                    (4.5)
                                </div>
                            </div>
                        </div>
                        <div class="transporter-item" onclick="selectTransporter(this)">
                            <div class="transporter-avatar">
                                <i class="fas fa-truck"></i>
                            </div>
                            <div class="transporter-info">
                                <h4>Singh Logistics</h4>
                                <p>3 ton capacity | ₹1000</p>
                                <div class="transporter-rating">
                                    <i class="fas fa-star"></i>
                                    <i class="fas fa-star"></i>
                                    <i class="fas fa-star"></i>
                                    <i class="fas fa-star"></i>
                                    <i class="fas fa-star"></i>
                                    (5.0)
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="shipment-actions" style="margin-top: 20px;">
            <button class="btn btn-primary" onclick="confirmPickup('${orderId}')">Confirm Pickup</button>
            <button class="btn btn-secondary" onclick="document.getElementById('logistics-modal').style.display = 'none'">Cancel</button>
        </div>
    `;
    
    logisticsModal.style.display = 'flex';
    
    closeLogisticsModal.addEventListener('click', function() {
        logisticsModal.style.display = 'none';
    });
}

function selectLogisticsOption(element) {
    document.querySelectorAll('.logistics-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    element.classList.add('selected');
    element.querySelector('input').checked = true;
}

function selectTransporter(element) {
    document.querySelectorAll('.transporter-item').forEach(item => {
        item.classList.remove('selected');
    });
    element.classList.add('selected');
}

function confirmPickup(orderId) {
    const selectedOption = document.querySelector('input[name="pickup-method"]:checked');
    if (!selectedOption) {
        alert('Please select a pickup method');
        return;
    }
    
    alert(`Pickup arranged for order ${orderId} using ${selectedOption.value} method`);
    document.getElementById('logistics-modal').style.display = 'none';
}

function loadTransporterData() {
    // Simulate API call to get transporter data
    setTimeout(() => {
        document.getElementById('transporter-available-jobs').innerHTML = `
            <div class="shipment-card">
                <div class="shipment-status">
                    <span>Pickup Request #PKP-001</span>
                    <span class="status-badge status-pending">Available</span>
                </div>
                <p><i class="fas fa-map-marker-alt"></i> From: Farmer Sharma, Palampur</p>
                <p><i class="fas fa-store"></i> To: GreenMart Vendor, Shimla</p>
                <p><i class="fas fa-box"></i> Goods: Wheat (500kg), Rice (300kg)</p>
                <p><i class="fas fa-calendar"></i> Pickup Date: Tomorrow, 10:00 AM</p>
                <p><i class="fas fa-money-bill-wave"></i> Payment: ₹1,200</p>
                <div class="shipment-actions">
                    <button class="btn btn-primary">Accept Job</button>
                    <button class="btn btn-secondary">View Details</button>
                </div>
            </div>
            <div class="shipment-card">
                <div class="shipment-status">
                    <span>Pickup Request #PKP-002</span>
                    <span class="status-badge status-pending">Available</span>
                </div>
                <p><i class="fas fa-map-marker-alt"></i> From: Farmer Singh, Solan</p>
                <p><i class="fas fa-store"></i> To: FreshFoods Market, Chandigarh</p>
                <p><i class="fas fa-box"></i> Goods: Vegetables (200kg), Fruits (150kg)</p>
                <p><i class="fas fa-calendar"></i> Pickup Date: Today, 3:00 PM</p>
                <p><i class="fas fa-money-bill-wave"></i> Payment: ₹900</p>
                <div class="shipment-actions">
                    <button class="btn btn-primary">Accept Job</button>
                    <button class="btn btn-secondary">View Details</button>
                </div>
            </div>
        `;
        
        document.getElementById('transporter-active-jobs').innerHTML = `
            <div class="shipment-card">
                <div class="shipment-status">
                    <span>Shipment #SHP-003</span>
                    <span class="status-badge status-intransit">In Transit</span>
                </div>
                <p><i class="fas fa-map-marker-alt"></i> From: Farmer Kumar, Bilaspur</p>
                <p><i class="fas fa-store"></i> To: MegaMart, Mandi</p>
                <p><i class="fas fa-box"></i> Goods: Wheat (400kg)</p>
                <p><i class="fas fa-clock"></i> ETA: 45 minutes</p>
                <div class="map-container">
                    <i class="fas fa-map-marked-alt"></i> Live GPS Tracking Active
                </div>
                <div class="shipment-actions">
                    <button class="btn btn-primary">Update Status</button>
                    <button class="btn btn-secondary">Contact Customer</button>
                </div>
            </div>
        `;
    }, 1000);
}

function loadTransporterDashboard() {
    loadTransporterData();
    
    // Load transporter profile if exists
    const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
    if (currentUser.vehicleType) {
        document.getElementById('transporter-name').value = currentUser.name;
        document.getElementById('transporter-vehicle').value = currentUser.vehicleType;
        document.getElementById('transporter-capacity').value = currentUser.vehicleCapacity;
        document.getElementById('transporter-license').value = currentUser.licenseNumber;
    }
    
    // Save profile handler
    document.getElementById('save-transporter-profile').addEventListener('click', function() {
        const name = document.getElementById('transporter-name').value;
        const vehicleType = document.getElementById('transporter-vehicle').value;
        const capacity = document.getElementById('transporter-capacity').value;
        const license = document.getElementById('transporter-license').value;
        
        if (!name || !vehicleType || !capacity || !license) {
            alert('Please fill all fields');
            return;
        }
        
        // Update current user
        currentUser.name = name;
        currentUser.vehicleType = vehicleType;
        currentUser.vehicleCapacity = capacity;
        currentUser.licenseNumber = license;
        
        // Update in localStorage
        let users = JSON.parse(localStorage.getItem('agriConnectUsers')) || [];
        const userIndex = users.findIndex(u => u.email === currentUser.email);
        if (userIndex !== -1) {
            users[userIndex] = currentUser;
            localStorage.setItem('agriConnectUsers', JSON.stringify(users));
            localStorage.setItem('agriConnectCurrentUser', JSON.stringify(currentUser));
        }
        
        document.getElementById('transporter-user-name').textContent = currentUser.name;
        alert('Profile updated successfully!');
    });
}

// Check if user is already logged in
window.addEventListener('DOMContentLoaded', function() {
    const currentUser = JSON.parse(localStorage.getItem('agriConnectCurrentUser'));
    if (currentUser) {
        document.querySelector('.main-content').style.display = 'none';
        document.getElementById(`${currentUser.type}-dashboard`).style.display = 'block';
        document.getElementById(`${currentUser.type}-user-name`).textContent = currentUser.name;
        document.getElementById(`${currentUser.type}-wallet`).textContent = currentUser.wallet.toFixed(2);
        if (currentUser.type === 'farmer') {
            loadFarmerDashboard();
        } else if (currentUser.type === 'distributor') {
            loadDistributorDashboard();
        } else if (currentUser.type === 'retailer') {
            loadRetailerDashboard();
        } else if (currentUser.type === 'transporter') {
            loadTransporterDashboard();
        }
    }
    // Initialize sample data
    if (!localStorage.getItem('grainListings') || JSON.parse(localStorage.getItem('grainListings')).length === 0) {
        const sampleListings = [
            {
                id: 'grain_1',
                type: 'Wheat',
                quantity: 500,
                quality: 'A',
                msp: 21.25,
                price: 24.50,
                farmerName: 'Rajesh Kumar',
                farmerEmail: 'rajesh@example.com',
                farmerLocation: 'Punjab',
                date: new Date().toLocaleDateString()
            },
            {
                id: 'grain_2',
                type: 'Rice',
                quantity: 300,
                quality: 'B',
                msp: 19.50,
                price: 21.75,
                farmerName: 'Suresh Patel',
                farmerEmail: 'suresh@example.com',
                farmerLocation: 'Andhra Pradesh',
                date: new Date().toLocaleDateString()
            }
        ];
        localStorage.setItem('grainListings', JSON.stringify(sampleListings));
    }
    
    // Add event listeners for logistics tabs
    document.querySelectorAll('.nav-item[data-tab="logistics"], .nav-item[data-tab="retailer-logistics"]').forEach(item => {
        item.addEventListener('click', function() {
            const userType = this.closest('.dashboard').id.split('-')[0];
            if (userType === 'farmer') {
                loadFarmerLogisticsData();
            } else if (userType === 'distributor') {
                loadDistributorOrdersForPickup();
            }
        });
    });
    
    // Load transporter data when transporter dashboard is shown
    const transporterNav = document.querySelector('.transporter-dashboard .nav-item[data-tab="available-jobs"]');
    if (transporterNav) {
        transporterNav.addEventListener('click', function() {
            loadTransporterData();
        });
    }
});