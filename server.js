const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const products = [
    { id: 1, name: "Conjunto Jessica", desc: "Conjunto para corrida", price: 180.00, badge: "BEST SELLER", image: "conjunto-jessica.png" },
    { id: 2, name: "Conjunto Ava", desc: "Para melhorar sua performance", price: 190.00, badge: "NOVO", image: "conjunto-ava.png" },
    { id: 3, name: "Conjunto Helena", desc: "Para musculação", price: 210.00, badge: "BEST SELLER", image: "conjunto-helena.png" },
    { id: 4, name: "Conjunto Lara", desc: "Para te acompanhar no seu treino", price: 150.00, badge: "PROMOÇÃO", image: "conjunto-lara.png" },
    { id: 5, name: "Conjunto Sofia", desc: "Para alegrar sua atividade física", price: 120.00, badge: "PROMOÇÃO", image: "conjunto-sofia.png" }
];

let cart = [];

app.get('/api/products', (req, res) => {
    const { page = 1, limit = 10, category } = req.query;
    
    let filteredProducts = [...products];
    
    if (category) {
        filteredProducts = filteredProducts.filter(p => p.category === category);
    }
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    res.json({
        products: paginatedProducts,
        total: filteredProducts.length,
        page: parseInt(page),
        totalPages: Math.ceil(filteredProducts.length / limit)
    });
});

app.get('/api/products/:id', (req, res) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ message: "Produto não encontrado" });
    }
});

app.get('/api/categories', (req, res) => {
    const categories = [...new Set(products.map(p => p.category))];
    res.json(categories);
});

app.get('/api/cart', (req, res) => {
    res.json(cart);
});

app.post('/api/cart', (req, res) => {
    const { productId, quantity = 1 } = req.body;
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        return res.status(404).json({ message: "Produto não encontrado" });
    }
    
    const existingItem = cart.find(item => item.productId === productId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({ productId, quantity, product });
    }
    
    res.json(cart);
});

app.delete('/api/cart/:productId', (req, res) => {
    const productId = parseInt(req.params.productId);
    cart = cart.filter(item => item.productId !== productId);
    res.json(cart);
});

app.put('/api/cart/:productId', (req, res) => {
    const productId = parseInt(req.params.productId);
    const { quantity } = req.body;
    
    const item = cart.find(item => item.productId === productId);
    if (item) {
        item.quantity = quantity;
        if (quantity <= 0) {
            cart = cart.filter(i => i.productId !== productId);
        }
    }
    
    res.json(cart);
});

app.delete('/api/cart', (req, res) => {
    cart = [];
    res.json(cart);
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🔥 Servidor GLOWRY rodando em http://localhost:${PORT}`);
});
