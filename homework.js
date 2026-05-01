// ========================================
// 第五週作業：電商資料處理系統
// ========================================

// ========== 提供的資料結構 ==========

// 產品資料
const products = [
  {
    id: "prod-1",
    title: "經典白T",
    category: "衣服",
    origin_price: 500,
    price: 399,
    images: "https://example.com/t1.jpg",
  },
  {
    id: "prod-2",
    title: "牛仔褲",
    category: "褲子",
    origin_price: 1200,
    price: 899,
    images: "https://example.com/p1.jpg",
  },
  {
    id: "prod-3",
    title: "帆布鞋",
    category: "鞋子",
    origin_price: 1800,
    price: 1299,
    images: "https://example.com/s1.jpg",
  },
  {
    id: "prod-4",
    title: "棒球帽",
    category: "配件",
    origin_price: 350,
    price: 299,
    images: "https://example.com/h1.jpg",
  },
  {
    id: "prod-5",
    title: "運動外套",
    category: "衣服",
    origin_price: 2000,
    price: 1599,
    images: "https://example.com/j1.jpg",
  },
];

// 購物車資料
const carts = [
  { id: "cart-1", product: products[0], quantity: 2 },
  { id: "cart-2", product: products[2], quantity: 1 },
  { id: "cart-3", product: products[4], quantity: 1 },
];

// 訂單資料
const orders = [
  {
    id: "order-1",
    createdAt: 1704067200, // Unix timestamp
    paid: false,
    total: 2097,
    user: {
      name: "王小明",
      tel: "0912345678",
      email: "ming@example.com",
      address: "台北市信義區",
      payment: "ATM",
    },
    products: [
      { ...products[0], quantity: 2 },
      { ...products[2], quantity: 1 },
    ],
  },
  {
    id: "order-2",
    createdAt: 1704153600,
    paid: true,
    total: 899,
    user: {
      name: "李小華",
      tel: "0923456789",
      email: "hua@example.com",
      address: "台中市西區",
      payment: "Credit Card",
    },
    products: [{ ...products[1], quantity: 1 }],
  },
];

// ========================================
// 任務一：產品查詢模組 (基礎)
// ========================================

/**
 * 1. 根據 ID 查詢產品
 */
function getProductById(products, productId) {
  return products.find((product) => product.id === productId) || null;
}

/**
 * 2. 根據分類篩選產品
 */
function getProductsByCategory(products, category) {
  if (category === "全部") return products;
  return products.filter((product) => product.category === category);
}

/**
 * 3. 計算產品折扣率
 * 計算方式：Math.round((price / origin_price) * 100) / 10
 * 例如 0.8 => 8折, 0.79 => 7.9折 (測試只要求含「折」及合理數值)
 */
function getDiscountRate(product) {
  const discount =
    Math.round((product.price / product.origin_price) * 100) / 10;
  return `${discount}折`;
}

/**
 * 4. 取得所有產品分類（不重複）
 */
function getAllCategories(products) {
  return [...new Set(products.map((product) => product.category))];
}

// ========================================
// 任務二：購物車計算模組 (中階)
// ========================================

function calculateCartOriginalTotal(carts) {
  return carts.reduce(
    (total, cart) => total + cart.product.origin_price * cart.quantity,
    0,
  );
}

function calculateCartTotal(carts) {
  return carts.reduce(
    (total, cart) => total + cart.product.price * cart.quantity,
    0,
  );
}

function calculateSavings(carts) {
  const originalTotal = calculateCartOriginalTotal(carts);
  const saleTotal = calculateCartTotal(carts);
  return originalTotal - saleTotal;
}

function calculateCartItemCount(carts) {
  return carts.reduce((total, cart) => total + cart.quantity, 0);
}

function isProductInCart(carts, productId) {
  return carts.some((cart) => cart.product.id === productId);
}

// ========================================
// 任務三：購物車操作模組 (進階)
// ========================================

function addToCart(carts, product, quantity) {
  // 不修改原陣列，先複製一份
  const newCarts = carts.map((cart) => ({ ...cart }));
  const existingCart = newCarts.find((cart) => cart.product.id === product.id);

  if (existingCart) {
    existingCart.quantity += quantity;
  } else {
    const newCartId = `cart-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    newCarts.push({ id: newCartId, product, quantity });
  }

  return newCarts;
}

function updateCartItemQuantity(carts, cartId, newQuantity) {
  if (newQuantity <= 0) {
    // 數量 <= 0 直接移除
    return carts.filter((cart) => cart.id !== cartId);
  }

  return carts.map((cart) => {
    if (cart.id === cartId) {
      return { ...cart, quantity: newQuantity };
    }
    return cart;
  });
}

function removeFromCart(carts, cartId) {
  return carts.filter((cart) => cart.id !== cartId);
}

function clearCart() {
  return [];
}

// ========================================
// 任務四：訂單統計模組 (挑戰)
// ========================================

function calculateTotalRevenue(orders) {
  return orders
    .filter((order) => order.paid)
    .reduce((total, order) => total + order.total, 0);
}

function filterOrdersByStatus(orders, isPaid) {
  return orders.filter((order) => order.paid === isPaid);
}

function generateOrderReport(orders) {
  const totalOrders = orders.length;
  const paidOrders = orders.filter((order) => order.paid).length;
  const unpaidOrders = totalOrders - paidOrders;
  const totalRevenue = calculateTotalRevenue(orders);
  const averageOrderValue =
    totalOrders > 0
      ? Math.round(
          orders.reduce((sum, order) => sum + order.total, 0) / totalOrders,
        )
      : 0;

  return {
    totalOrders,
    paidOrders,
    unpaidOrders,
    totalRevenue,
    averageOrderValue,
  };
}

function groupOrdersByPayment(orders) {
  return orders.reduce((grouped, order) => {
    // 付款方式在 user.payment
    const paymentMethod = order.user.payment;
    if (!grouped[paymentMethod]) {
      grouped[paymentMethod] = [];
    }
    grouped[paymentMethod].push(order);
    return grouped;
  }, {});
}

// ========================================
// 測試區（可保留，也可暫時註解）
// ========================================

console.log("=== 任務一測試 ===");
console.log("getProductById:", getProductById(products, "prod-1"));
console.log("getProductsByCategory:", getProductsByCategory(products, "衣服"));
console.log("getDiscountRate:", getDiscountRate(products[0]));
console.log("getAllCategories:", getAllCategories(products));

console.log("\n=== 任務二測試 ===");
console.log("calculateCartOriginalTotal:", calculateCartOriginalTotal(carts));
console.log("calculateCartTotal:", calculateCartTotal(carts));
console.log("calculateSavings:", calculateSavings(carts));
console.log("calculateCartItemCount:", calculateCartItemCount(carts));
console.log("isProductInCart:", isProductInCart(carts, "prod-1"));

console.log("\n=== 任務三測試 ===");
console.log("addToCart:", addToCart(carts, products[1], 2));
console.log(
  "updateCartItemQuantity:",
  updateCartItemQuantity(carts, "cart-1", 5),
);
console.log("removeFromCart:", removeFromCart(carts, "cart-1"));
console.log("clearCart:", clearCart());

console.log("\n=== 任務四測試 ===");
console.log("calculateTotalRevenue:", calculateTotalRevenue(orders));
console.log("filterOrdersByStatus:", filterOrdersByStatus(orders, true));
console.log("generateOrderReport:", generateOrderReport(orders));
console.log("groupOrdersByPayment:", groupOrdersByPayment(orders));

// ========================================
// 匯出函式供測試使用
// ========================================

module.exports = {
  getProductById,
  getProductsByCategory,
  getDiscountRate,
  getAllCategories,
  calculateCartOriginalTotal,
  calculateCartTotal,
  calculateSavings,
  calculateCartItemCount,
  isProductInCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart,
  calculateTotalRevenue,
  filterOrdersByStatus,
  generateOrderReport,
  groupOrdersByPayment,
};
