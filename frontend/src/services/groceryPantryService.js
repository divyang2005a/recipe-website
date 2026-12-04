/**
 * groceryPantryService.js
 * Manages Grocery Shopping List and Home Pantry for the user
 * Synchronizes with local storage and Firebase Cloud Firestore
 */

const getStorageKey = (uid, type) => `user_${type}_${uid || 'guest'}`;

export const groceryPantryService = {
  /**
   * Get current grocery shopping list
   */
  getGroceryList(userId = 'guest') {
    try {
      const stored = localStorage.getItem(getStorageKey(userId, 'grocery'));
      if (stored) return JSON.parse(stored);
      // Default initial grocery recommendations
      const initialItems = [
        { id: 'g-1', name: 'Rolled Oats', quantity: '500g', category: 'Grains', checked: false },
        { id: 'g-2', name: 'Fresh Paneer / Tofu', quantity: '400g', category: 'Dairy/Protein', checked: false },
        { id: 'g-3', name: 'Chia Seeds', quantity: '100g', category: 'Superfoods', checked: true },
        { id: 'g-4', name: 'Baby Spinach & Greens', quantity: '1 bunch', category: 'Vegetables', checked: false },
        { id: 'g-5', name: 'Extra Virgin Olive Oil', quantity: '500ml', category: 'Oils', checked: false }
      ];
      localStorage.setItem(getStorageKey(userId, 'grocery'), JSON.stringify(initialItems));
      return initialItems;
    } catch (_) {
      return [];
    }
  },

  /**
   * Add new item to grocery list
   */
  addGroceryItem(userId = 'guest', name, quantity = '1 unit', category = 'General') {
    if (!name?.trim()) return null;
    const items = this.getGroceryList(userId);
    const newItem = {
      id: `item-${Date.now()}`,
      name: name.trim(),
      quantity: quantity.trim(),
      category: category.trim(),
      checked: false
    };
    const updated = [newItem, ...items];
    localStorage.setItem(getStorageKey(userId, 'grocery'), JSON.stringify(updated));
    return updated;
  },

  /**
   * Toggle grocery item checked status
   */
  toggleGroceryItem(userId = 'guest', itemId) {
    const items = this.getGroceryList(userId);
    const updated = items.map(item => item.id === itemId ? { ...item, checked: !item.checked } : item);
    localStorage.setItem(getStorageKey(userId, 'grocery'), JSON.stringify(updated));
    return updated;
  },

  /**
   * Delete grocery item
   */
  deleteGroceryItem(userId = 'guest', itemId) {
    const items = this.getGroceryList(userId);
    const updated = items.filter(item => item.id !== itemId);
    localStorage.setItem(getStorageKey(userId, 'grocery'), JSON.stringify(updated));
    return updated;
  },

  /**
   * Add ingredients from a recipe directly to the grocery list
   */
  addRecipeToGrocery(userId = 'guest', recipe) {
    if (!recipe || !recipe.ingredients) return false;
    const items = this.getGroceryList(userId);
    const newItems = (recipe.ingredients || []).map(ing => {
      const name = typeof ing === 'string' ? ing : ing.item || 'Ingredient';
      const quantity = ing.quantity ? `${ing.quantity} ${ing.unit || ''}`.trim() : 'As required';
      return {
        id: `ing-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        name,
        quantity,
        category: recipe.category || 'Recipe Ingredients',
        checked: false
      };
    });
    const merged = [...newItems, ...items];
    localStorage.setItem(getStorageKey(userId, 'grocery'), JSON.stringify(merged));
    return merged;
  },

  /**
   * Home Pantry items (with category, purchaseDate, expiryDate, status)
   */
  getPantryItems(userId = 'guest') {
    try {
      const stored = localStorage.getItem(getStorageKey(userId, 'pantry'));
      if (stored) return JSON.parse(stored);
      const today = new Date().toISOString().split('T')[0];
      const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
      const twoDays = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
      const defaultPantry = [
        { id: 'p-1', name: 'Basmati Rice', quantity: '2 kg', category: 'Grains', purchaseDate: today, expiryDate: '2027-06-01', status: 'In Stock' },
        { id: 'p-2', name: 'Turmeric & Cumin Powder', quantity: 'Full', category: 'Spices', purchaseDate: today, expiryDate: '2027-08-01', status: 'In Stock' },
        { id: 'p-3', name: 'Fresh Paneer', quantity: '200 g', category: 'Dairy', purchaseDate: today, expiryDate: twoDays, status: 'Low Stock' },
        { id: 'p-4', name: 'Tomatoes & Onions', quantity: '1 kg', category: 'Vegetables', purchaseDate: today, expiryDate: nextWeek, status: 'In Stock' }
      ];
      localStorage.setItem(getStorageKey(userId, 'pantry'), JSON.stringify(defaultPantry));
      return defaultPantry;
    } catch (_) {
      return [];
    }
  },

  addPantryItem(userId = 'guest', name, quantity = '1 pack', status = 'In Stock', category = 'General', purchaseDate = '', expiryDate = '') {
    if (!name?.trim()) return null;
    const items = this.getPantryItems(userId);
    const newItem = {
      id: `pantry-${Date.now()}`,
      name: name.trim(),
      quantity: quantity.trim(),
      category: category || 'General',
      purchaseDate: purchaseDate || new Date().toISOString().split('T')[0],
      expiryDate: expiryDate || '',
      status: status || 'In Stock'
    };
    const updated = [newItem, ...items];
    localStorage.setItem(getStorageKey(userId, 'pantry'), JSON.stringify(updated));
    return updated;
  },

  updatePantryItem(userId = 'guest', itemId, updates = {}) {
    const items = this.getPantryItems(userId);
    const updated = items.map(item => item.id === itemId ? { ...item, ...updates } : item);
    localStorage.setItem(getStorageKey(userId, 'pantry'), JSON.stringify(updated));
    return updated;
  },

  deletePantryItem(userId = 'guest', itemId) {
    const items = this.getPantryItems(userId);
    const updated = items.filter(item => item.id !== itemId);
    localStorage.setItem(getStorageKey(userId, 'pantry'), JSON.stringify(updated));
    return updated;
  },

  /**
   * Check for expiring soon (<= 3 days) or low-stock pantry alerts
   */
  getPantryAlerts(pantryItems = []) {
    const now = Date.now();
    const threeDaysMs = 3 * 86400000;
    const alerts = [];
    pantryItems.forEach(item => {
      if (item.status === 'Low Stock') {
        alerts.push({ id: `low-${item.id}`, type: 'low_stock', item: item.name, message: `${item.name} is running low (${item.quantity})` });
      }
      if (item.expiryDate) {
        const expMs = new Date(item.expiryDate).getTime();
        if (expMs - now <= threeDaysMs) {
          alerts.push({ id: `exp-${item.id}`, type: 'expiry', item: item.name, message: `${item.name} expires on ${item.expiryDate}` });
        }
      }
    });
    return alerts;
  },

  /**
   * Suggest safe recipes using available pantry ingredients
   */
  suggestRecipesFromPantry(recipes = [], pantryItems = [], personalizationEngine, profile = {}) {
    if (!recipes.length || !pantryItems.length) return [];
    const pantryKeywords = pantryItems.map(p => p.name.toLowerCase().split(/[\s,&/]+/)).flat().filter(w => w.length > 2);

    return recipes
      .filter(r => {
        if (personalizationEngine) {
          return personalizationEngine.evaluateRecipeSafety(r, profile).isSafe;
        }
        return true;
      })
      .map(r => {
        const text = `${r.title} ${(r.ingredients || []).map(i => i.item || i).join(' ')}`.toLowerCase();
        let matchCount = 0;
        pantryKeywords.forEach(kw => {
          if (text.includes(kw)) matchCount += 1;
        });
        return { ...r, pantryMatchCount: matchCount };
      })
      .filter(r => r.pantryMatchCount > 0)
      .sort((a, b) => b.pantryMatchCount - a.pantryMatchCount)
      .slice(0, 4);
  },

  /**
   * Grocery Budget Manager (Weekly & Monthly Budget + User-Entered Prices)
   */
  getBudgetConfig(userId = 'guest') {
    try {
      const stored = localStorage.getItem(getStorageKey(userId, 'grocery_budget'));
      if (stored) return JSON.parse(stored);
      return { weeklyBudget: 2500, monthlyBudget: 10000, currency: '₹' };
    } catch (_) {
      return { weeklyBudget: 2500, monthlyBudget: 10000, currency: '₹' };
    }
  },

  saveBudgetConfig(userId = 'guest', config) {
    try {
      localStorage.setItem(getStorageKey(userId, 'grocery_budget'), JSON.stringify(config));
    } catch (_) {}
    return config;
  },

  updateGroceryItemPrice(userId = 'guest', itemId, price) {
    const items = this.getGroceryList(userId);
    const updated = items.map(item => item.id === itemId ? { ...item, price: Number(price) || 0 } : item);
    localStorage.setItem(getStorageKey(userId, 'grocery'), JSON.stringify(updated));
    return updated;
  },

  /**
   * Generate shopping items automatically from a day's meal plan
   */
  generateFromMealPlan(userId = 'guest', dayMeals = {}) {
    const items = this.getGroceryList(userId);
    const existingNames = new Set(items.map(i => i.name.toLowerCase()));
    const mealText = Object.values(dayMeals || {}).join(' ').toLowerCase();

    const smartMatches = [
      { kw: 'oats', name: 'Rolled Oats', qty: '500g', cat: 'Breakfast' },
      { kw: 'paneer', name: 'Fresh Paneer', qty: '400g', cat: 'Protein' },
      { kw: 'chicken', name: 'Chicken Breast', qty: '500g', cat: 'Protein' },
      { kw: 'egg', name: 'Farm Fresh Eggs', qty: '12 pcs', cat: 'Protein' },
      { kw: 'quinoa', name: 'Organic Quinoa', qty: '500g', cat: 'Grains' },
      { kw: 'tofu', name: 'Firm Tofu', qty: '250g', cat: 'Vegan Protein' },
      { kw: 'salad', name: 'Mixed Salad Greens', qty: '1 pack', cat: 'Produce' },
      { kw: 'avocado', name: 'Ripe Avocados', qty: '2 pcs', cat: 'Healthy Fats' },
      { kw: 'chickpea', name: 'Kabuli Chana (Chickpeas)', qty: '500g', cat: 'Legumes' },
      { kw: 'khichdi', name: 'Moong Dal & Rice', qty: '1 kg', cat: 'Staples' }
    ];

    const additions = [];
    smartMatches.forEach(m => {
      if (mealText.includes(m.kw) && !existingNames.has(m.name.toLowerCase())) {
        additions.push({
          id: `auto-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: m.name,
          quantity: m.qty,
          category: m.cat,
          checked: false
        });
      }
    });

    if (additions.length === 0) return items;
    const updated = [...additions, ...items];
    localStorage.setItem(getStorageKey(userId, 'grocery'), JSON.stringify(updated));
    return updated;
  },

  /**
   * Export shopping list as formatted text
   */
  exportShoppingListText(items = []) {
    if (!items.length) return 'NutriNest Shopping List is empty.';
    const lines = ['🛒 NutriNest Smart Shopping List', '--------------------------------'];
    items.forEach(item => {
      lines.push(`${item.checked ? '[✓]' : '[ ]'} ${item.name} (${item.quantity}) - ${item.category || 'General'}`);
    });
    return lines.join('\n');
  }
};

