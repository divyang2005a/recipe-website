# 🍲 ZaikaCraft — 850+ Authentic Global Recipes Platform

React 18 + Tailwind CSS ke sath banaya gaya ek premium, ultra-modern Recipe Platform jo **850+ authentic global recipes** aur live Free Recipe API se connected hai!

---

## ✨ Features (Khaas Khubiyan)

1. **850+ Authentic Complete Recipes**:
   - TheMealDB free culinary database + DummyJSON + Curated Indian Master recipes ko mila kar **850+ complete recipes** shamil hain.
   - Har recipe me:
     - 📸 **High-Resolution Photography**
     - ⏱️ **Cooking Metrics**: Prep Time, Cook Time, Total Time, Calories, Difficulty level
     - 👥 **Dynamic Servings Scaler (- / +)**: Servings badhane ya ghatane par sare ingredients auto-calculate hote hain!
     - ☑️ **Interactive Ingredients Checklist**: Checkbox tick mark karke ingredients gather karein
     - ⏳ **Step-by-Step Cooking Timers**: Har step ke liye dedicated countdown timer (Play / Pause / Reset)
     - 🥗 **Nutritional Breakdown**: Calories, Protein, Carbs, Fats, Fiber
     - 📺 **Video Tutorials**: Direct YouTube cooking video tutorial button
     - ⭐ **Customer Reviews**: Star ratings aur review posting
     - 🖨️ **Print & Share**: 1-click recipe print & link copy

2. **Instant Search for Any Dish**:
   - Search bar me koi bhi dish search karein (e.g. *Biryani, Paneer, Pizza, Pasta, Chicken, Tacos, Cake, Salad, Sushi, Ramen, Burger*).
   - 850+ local recipes aur live Free API se turant search results aate hain.

3. **100% Clean & Serverless**:
   - Koi backend, database ya server setup ki zaroorat nahi hai.
   - Saari unneeded backend files delete kar di gayi hain.
   - Client-side fast loading aur offline ready.

4. **🎲 Surprise Me / Random Recipe**:
   - Navbar me "Surprise Me" button dabane par 850+ recipes me se ek instant random dish popup hoti hai!

---

## 🚀 Website Chalane Ka Tarika (How to Run)

Terminal me bas yeh command chalayein:
```bash
npm run dev
```

👉 Browser me kholein: **`http://localhost:3000`** *(ya `http://localhost:3001`)*

---

## 📁 Clean Project Structure

```
recipe-website/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx            # Header & Surprise Me Button
│   │   │   ├── Hero.jsx              # Search & Quick Tags
│   │   │   ├── CategoryFilter.jsx    # Category & Diet Pills
│   │   │   ├── RecipeCard.jsx        # Premium Recipe Card
│   │   │   ├── RecipeDetailModal.jsx # Complete Recipe Details View
│   │   │   ├── CookingTimer.jsx      # Countdown Cooking Timer
│   │   │   ├── FavoritesModal.jsx    # Saved Recipes Drawer
│   │   │   └── Footer.jsx            # Modern Footer
│   │   ├── context/
│   │   │   └── RecipeContext.jsx     # Fast Paginated State
│   │   ├── services/
│   │   │   └── recipeApiService.js   # 850+ Catalog & Live Free API
│   │   ├── data/
│   │   │   └── masterRecipes500.js   # 850+ Complete Recipes Collection
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── package.json
└── README.md
```
