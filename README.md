# 👟 SHUKRANI SHOES

> **Step Into Elegance** — A premium online shoe store built with HTML, CSS, JavaScript, and Supabase.

🌐 **Live Website:** [https://shukrani-shoes-store.web.app](https://shukrani-shoes-store.web.app)

---

## 📖 Overview

**Shukrani Shoes** is a modern, elegant e-commerce website for a shoe store. It features a beautiful dark-themed UI with gold accents, a customer-facing storefront, an order system, and a password-protected **Manager Dashboard** for inventory and sales management.

All data (shoes, orders, images) is stored in **Supabase** (PostgreSQL + Storage), providing real-time updates across all users.

---

## ✨ Features

### 🛍️ Customer Features
| Feature | Description |
|---------|-------------|
| **Browse Shoes** | View the full shoe collection with images, prices, and available sizes |
| **Place Orders** | Click "Order Now" on any shoe, enter your name, phone, and select a size |
| **Track Orders** | Look up all your orders by phone number |
| **Order Totals** | See a summary of all your orders and total cost |

### 🔐 Manager Dashboard (Password Protected)
| Feature | Description |
|---------|-------------|
| **Add Shoes** | Upload a shoe image from your device, set the name, price, and available sizes |
| **View All Orders** | See every order placed by customers with filtering (All / Pending / Sold) |
| **Mark Orders as Sold** | Update order status from "Pending" to "Sold" |
| **Sales Analytics** | Real-time stats: Total Orders, Shoes Sold, Total Revenue, Pending Orders |
| **Manage Inventory** | View and delete shoes from the collection |
| **Cumulative Revenue** | Revenue counter updates continuously as orders are marked sold |

---

## 🔑 Manager Access

To access the Manager Dashboard:

1. Click the **🔒 Manager** tab in the navigation bar
2. Enter the password: **`ShukraniS`**
3. Click **Unlock Dashboard**

---

## 🏗️ Tech Stack

| Technology | Purpose |
|-----------|---------|
| **HTML5** | Page structure and semantic markup |
| **CSS3** | Premium dark theme with gold accents, animations, glassmorphism |
| **JavaScript (Vanilla)** | Application logic, Supabase integration, DOM manipulation |
| **Supabase Database** | PostgreSQL for shoes and orders data |
| **Supabase Storage** | Cloud storage for shoe images |
| **Firebase Hosting** | Website deployment and hosting (optional) |

---

## 📁 Project Structure

```
shukranishoes/
├── shuku.html          # Main HTML page (entry point)
├── shuku.css           # All styling (dark theme, responsive, animations)
├── shuku.js            # Application logic (navigation, orders, manager)
├── supabase.js         # Supabase configuration and initialization
└── README.md           # This file
```

---

## 🎨 Design System

### Color Palette
| Color | Hex | Usage |
|-------|-----|-------|
| **Near Black** | `#0A0A0F` | Primary background |
| **Dark Navy** | `#1A1A28` | Card backgrounds |
| **Gold** | `#C9A96E` | Primary accent, headings, prices |
| **Burgundy** | `#722F37` | Secondary accent |
| **Rose** | `#B76E79` | Tertiary accent |
| **Cream** | `#F5F0E8` | Primary text |

### Typography
- **Headings:** Playfair Display (serif) — elegant, premium feel
- **Body:** Inter (sans-serif) — clean, modern readability

### Design Features
- 🌙 Dark theme with glassmorphism effects
- ✨ Smooth micro-animations and hover effects
- 📱 Fully responsive (mobile, tablet, desktop)
- 🎯 Floating badges and pulsing glow effects
- 🔔 Toast notifications for user feedback

---

### `shoes` Table
```json
{
  "id": "uuid",
  "name": "Classic Oxford",
  "price": 3500,
  "sizes": "38, 39, 40, 41, 42, 43, 44",
  "image_url": "https://...supabase.co/storage/v1/object/public/shoes/...",
  "created_at": "Timestamp"
}
```

### `orders` Table
```json
{
  "id": "uuid",
  "client_name": "John Doe",
  "client_phone": "0712345678",
  "shoe_name": "Classic Oxford",
  "shoe_size": "42",
  "shoe_price": 3500,
  "shoe_image": "https://...",
  "shoe_id": "uuid",
  "status": "pending | sold",
  "created_at": "Timestamp"
}
```

---

## 🚀 How to Use

### For Customers
1. Visit [https://shukrani-shoes-store.web.app](https://shukrani-shoes-store.web.app)
2. Click **"Explore Collection"** or the **Shop** tab
3. Browse available shoes
4. Click **"Order Now"** on a shoe you like
5. Fill in your name, phone number, and select a size
6. Click **"Place Order"**
7. To view your orders, go to **"My Orders"** tab and enter your phone number

### For the Manager
1. Click the **🔒 Manager** tab
2. Enter password: `ShukraniS`
3. **Add shoes:** Fill in the form with image, name, price, and sizes
4. **View orders:** Scroll to "All Orders" section, use filters
5. **Mark as sold:** Click "Mark Sold" on pending orders
6. **Track revenue:** Stats cards at the top update in real-time
7. **Manage inventory:** Delete shoes from the inventory section

---

## 🔒 Security Notes

- Manager dashboard is protected by password authentication
- Firestore and Storage rules are currently in **open/test mode** for development
- For production, update `firestore.rules` and `storage.rules` to restrict write access

---

## 📞 Support

For any issues or questions about the website, please contact the Shukrani Shoes team.

---

**Built with ❤️ for Shukrani Shoes**
