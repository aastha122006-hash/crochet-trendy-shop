require('dotenv').config();
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Products - TRENDY CROCHET ITEMS
const products = [
    { id: 1, name: 'Strawberry Keychain', price: 12, image: 'https://images.unsplash.com/photo-1585093738146-39e5a404e991?w=400', stock: 50, category: 'keychain' },
    { id: 2, name: 'Dangle Earrings', price: 18, image: 'https://images.unsplash.com/photo-1608043152266-119e00bcdc4f?w=400', stock: 30, category: 'earrings' },
    { id: 3, name: 'Phone Case Charm', price: 15, image: 'https://images.unsplash.com/photo-1616486024036-e7ddaff91e0b?w=400', stock: 40, category: 'phone' },
    { id: 4, name: 'Taco Keychain', price: 10, image: 'https://images.unsplash.com/photo-1579586140626-0ed97852c275?w=400', stock: 25, category: 'keychain' },
    { id: 5, name: 'Hoop Earrings', price: 22, image: 'https://images.unsplash.com/photo-1608043152266-119e00bcdc4f?w=400', stock: 20, category: 'earrings' },
    { id: 6, name: 'Cactus Keychain', price: 11, image: 'https://images.unsplash.com/photo-1585093738146-39e5a404e991?w=400', stock: 35, category: 'keychain' },
    { id: 7, name: 'Donut Earrings', price: 16, image: 'https://images.unsplash.com/photo-1579586140626-0ed97852c275?w=400', stock: 28, category: 'earrings' },
    { id: 8, name: 'Llama Keychain', price: 14, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400', stock: 22, category: 'keychain' },
    { id: 9, name: 'Airpod Case Cover', price: 20, image: 'https://images.unsplash.com/photo-1616486024036-e7ddaff91e0b?w=400', stock: 18, category: 'phone' },
    { id: 10, name: 'Ice Cream Charm', price: 9, image: 'https://images.unsplash.com/photo-1579586140626-0ed97852c275?w=400', stock: 45, category: 'keychain' },
    { id: 11, name: 'Pineapple Earrings', price: 19, image: 'https://images.unsplash.com/photo-1585093738146-39e5a404e991?w=400', stock: 15, category: 'earrings' },
    { id: 12, name: 'Wallet Chain', price: 25, image: 'https://images.unsplash.com/photo-1608043152266-119e00bcdc4f?w=400', stock: 12, category: 'accessory' },
    { id: 13, name: 'Cherry Keychain', price: 13, image: 'https://images.unsplash.com/photo-1579586140626-0ed97852c275?w=400', stock: 38, category: 'keychain' },
    { id: 14, name: 'Macaron Earrings', price: 17, image: 'https://images.unsplash.com/photo-1608043152266-119e00bcdc4f?w=400', stock: 24, category: 'earrings' },
    { id: 15, name: 'Bag Charm Duo', price: 28, image: 'https://images.unsplash.com/photo-1616486024036-e7ddaff91e0b?w=400', stock: 10, category: 'set' },
    { id: 16, name: 'Sunflower Keychain', price: 12, image: 'https://images.unsplash.com/photo-1585093738146-39e5a404e991?w=400', stock: 32, category: 'keychain' },
    { id: 17, name: 'Cardholder Case', price: 16, image: 'https://images.unsplash.com/photo-1616486024036-e7ddaff91e0b?w=400', stock: 26, category: 'phone' },
    { id: 18, name: 'Bubble Tea Charm', price: 11, image: 'https://images.unsplash.com/photo-1579586140626-0ed97852c275?w=400', stock: 41, category: 'keychain' },
    { id: 19, name: 'Star Earrings', price: 20, image: 'https://images.unsplash.com/photo-1608043152266-119e00bcdc4f?w=400', stock: 19, category: 'earrings' },
    { id: 20, name: 'Melon Keychain', price: 10, image: 'https://images.unsplash.com/photo-1585093738146-39e5a404e991?w=400', stock: 47, category: 'keychain' }
];

// API Routes
app.get('/api/products', (req, res) => {
    res.json(products);
});

app.post('/create-checkout-session', async (req, res) => {
    try {
        const { cart } = req.body;
        const lineItems = cart.map(item => ({
            price_data: {
                currency: 'usd',
                product_data: {
                    name: item.name,
                    images: [item.image],
                    description: `Handmade crochet ${item.name}`,
                },
                unit_amount: item.price * 100,
            },
            quantity: item.quantity,
        }));

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${req.headers.origin}/success.html`,
            cancel_url: `${req.headers.origin}/cancel.html`,
            metadata: { cart: JSON.stringify(cart) }
        });

        res.json({ url: session.url });
    } catch (error) {
        console.error('Stripe error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Success/Cancel pages
app.get('/success.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'success.html'));
});
app.get('/cancel.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'cancel.html'));
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🌟 Crochet Shop LIVE on port ${PORT}`);
    console.log(`🧵 http://localhost:${PORT}`);
});