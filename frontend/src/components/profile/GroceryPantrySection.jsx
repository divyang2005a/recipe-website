import React from 'react';
import {
  Check, Sparkles, ShoppingBag, Trash2
} from 'lucide-react';
import { groceryPantryService } from '../../services/groceryPantryService';
import { firestoreService } from '../../services/firestoreService';
import { personalizationEngine } from '../../services/personalizationEngine';

export default function GroceryPantrySection({ ctx }) {
  const {
    activeDietChoice,
    budgetConfig,
    colors,
    copiedGroceryExport,
    groceryItems,
    handleAddGrocery,
    handleAddPantry,
    handleAutoGenerateGrocery,
    handleDeleteGrocery,
    handleDeletePantry,
    handleExportGrocery,
    handleToggleGrocery,
    newGroceryName,
    newGroceryQty,
    newPantryCategory,
    newPantryExpiry,
    newPantryName,
    newPantryQty,
    pantryItems,
    pantrySearch,
    recipes,
    selectedAllergies,
    selectedDay,
    selectedDislikes,
    setBudgetConfig,
    setGroceryItems,
    setNewGroceryName,
    setNewGroceryQty,
    setNewPantryCategory,
    setNewPantryExpiry,
    setNewPantryName,
    setNewPantryQty,
    setPantryItems,
    setPantrySearch,
    setSelectedRecipe,
    user
  } = ctx;

  return (
              <div 
                className="p-6 sm:p-8 rounded-2xl border shadow-md space-y-8 workout-glass"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b gap-3" style={{ borderColor: colors.cardBorder }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: colors.primary }}>
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-black tracking-tight" style={{ color: colors.text }}>
                        Grocery & Pantry Manager
                      </h2>
                      <p className="text-xs" style={{ color: colors.secondaryText }}>
                        Keep track of items to buy, auto-generate from meal plans, and export list
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoGenerateGrocery}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-sm active:scale-95"
                      style={{ backgroundColor: colors.primary }}
                    >
                      ✨ Auto-Add from {selectedDay} Plan
                    </button>
                    <button
                      type="button"
                      onClick={handleExportGrocery}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold border active:scale-95 workout-glass-soft" style={{ borderColor: colors.cardBorder, color: copiedGroceryExport ? '#10B981' : colors.text  }}
                    >
                      {copiedGroceryExport ? '✓ Copied List!' : '📋 Export List'}
                    </button>
                  </div>
                </div>

                {/* 2-Columns: Shopping List + Home Pantry */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Shopping List */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: colors.text }}>
                        <span>🛒 Shopping List</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full workout-glass-soft" style={{ color: colors.primary }}>
                          {groceryItems.filter(i => !i.checked).length} items remaining
                        </span>
                      </h3>
                    </div>

                    {/* Add Item Form */}
                    <form onSubmit={handleAddGrocery} className="flex gap-2">
                      <input
                        type="text"
                        value={newGroceryName}
                        onChange={e => setNewGroceryName(e.target.value)}
                        placeholder="Add grocery item (e.g. Eggs)..."
                        className="flex-grow p-2 text-xs rounded-xl border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                      />
                      <input
                        type="text"
                        value={newGroceryQty}
                        onChange={e => setNewGroceryQty(e.target.value)}
                        placeholder="Qty"
                        className="w-16 p-2 text-xs rounded-xl border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                      />
                      <button
                        type="submit"
                        className="px-3 py-2 text-xs font-bold rounded-xl text-white shadow-sm active:scale-95 shrink-0"
                        style={{ backgroundColor: colors.primary }}
                      >
                        Add
                      </button>
                    </form>

                    {/* Grocery Budget Manager Strip */}
                    {(() => {
                      const totalSpent = groceryItems.filter(i => i.checked).reduce((acc, i) => acc + (Number(i.price) || 0), 0);
                      const remaining = Math.max(0, (budgetConfig.weeklyBudget || 2500) - totalSpent);
                      return (
                        <div className="p-3 rounded-xl border grid grid-cols-1 xs:grid-cols-3 gap-2 text-center text-[11px] workout-glass-soft">
                          <div>
                            <span className="text-[#1A3544] dark:text-[#C2D4D3] block font-mono text-[9px]">Weekly Budget</span>
                            <input
                              type="number"
                              value={budgetConfig.weeklyBudget}
                              onChange={e => {
                                const next = groceryPantryService.saveBudgetConfig(user?.uid, { ...budgetConfig, weeklyBudget: Number(e.target.value) || 0 });
                                setBudgetConfig({ ...next });
                                if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'groceryBudget', 'config', next);
                              }}
                              className="w-20 text-center font-black bg-transparent border-b border-[#7B9DA5]/50 focus:outline-none"
                              style={{ color: colors.text }}
                            />
                          </div>
                          <div>
                            <span className="text-[#1A3544] dark:text-[#C2D4D3] block font-mono text-[9px]">Purchased Spent</span>
                            <span className="font-black text-[#7B9DA5] dark:text-[#EAA52C]">{budgetConfig.currency}{totalSpent}</span>
                          </div>
                          <div>
                            <span className="text-[#1A3544] dark:text-[#C2D4D3] block font-mono text-[9px]">Remaining</span>
                            <span className="font-black text-emerald-500">{budgetConfig.currency}{remaining}</span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Grocery items list (with user price input) */}
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {groceryItems.map(item => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl border flex items-center justify-between gap-2 transition-all workout-glass-soft"
                        >
                          <div 
                            className="flex items-center gap-2.5 flex-grow cursor-pointer min-w-0"
                            onClick={() => handleToggleGrocery(item.id)}
                          >
                            <button
                              type="button"
                              className={`w-5 h-5 rounded-md flex items-center justify-center transition-all shrink-0 ${
                                item.checked ? 'bg-emerald-500 text-white' : 'border border-neutral-300 dark:border-white/20 text-transparent'
                              }`}
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </button>
                            <span className={`text-xs truncate ${item.checked ? 'line-through opacity-60' : 'font-semibold'}`} style={{ color: colors.text }}>
                              {item.name}
                            </span>
                            <span className="text-[10px] font-mono text-[#1A3544] dark:text-[#C2D4D3] shrink-0">({item.quantity})</span>
                          </div>
                          <input
                            type="number"
                            placeholder="₹ Price"
                            value={item.price || ''}
                            onChange={e => setGroceryItems(groceryPantryService.updateGroceryItemPrice(user?.uid, item.id, e.target.value))}
                            className="w-16 p-1 text-center text-[10px] font-mono rounded-lg border focus:outline-none shrink-0 workout-glass" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                            title="Enter item price"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteGrocery(item.id)}
                            className="text-[#1A3544] dark:text-[#C2D4D3] hover:text-[#B84F48] dark:hover:text-[#E07A73] p-1 shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Home Pantry (Categories, Expiry, Alerts & Search) */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: colors.text }}>
                        <span>📦 Smart Pantry</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600">
                          {pantryItems.length} in stock
                        </span>
                      </h3>
                      <input
                        type="text"
                        value={pantrySearch}
                        onChange={e => setPantrySearch(e.target.value)}
                        placeholder="Search pantry..."
                        className="w-28 p-1.5 text-[11px] rounded-lg border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                      />
                    </div>

                    {/* Pantry Expiry & Low-Stock Alerts */}
                    {(() => {
                      const alerts = groceryPantryService.getPantryAlerts(pantryItems);
                      if (!alerts.length) return null;
                      return (
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] space-y-1">
                          <span className="font-bold text-amber-600 dark:text-amber-400 block">⚠️ Pantry Alerts ({alerts.length})</span>
                          {alerts.slice(0, 2).map(a => (
                            <p key={a.id} className="text-[10px] text-amber-700 dark:text-amber-300">• {a.message}</p>
                          ))}
                        </div>
                      );
                    })()}

                    {/* Add Pantry Form */}
                    <form onSubmit={handleAddPantry} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={newPantryName}
                        onChange={e => setNewPantryName(e.target.value)}
                        placeholder="Ingredient..."
                        className="col-span-2 p-2 text-xs rounded-xl border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                      />
                      <input
                        type="text"
                        value={newPantryQty}
                        onChange={e => setNewPantryQty(e.target.value)}
                        placeholder="Qty (1 kg)"
                        className="p-2 text-xs rounded-xl border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                      />
                      <select
                        value={newPantryCategory}
                        onChange={e => setNewPantryCategory(e.target.value)}
                        className="p-2 text-xs rounded-xl border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                      >
                        {['Vegetables', 'Dairy', 'Grains', 'Spices', 'Proteins', 'General'].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input
                        type="date"
                        value={newPantryExpiry}
                        onChange={e => setNewPantryExpiry(e.target.value)}
                        className="col-span-2 sm:col-span-3 p-2 text-xs rounded-xl border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                        title="Expiry date (optional)"
                      />
                      <button
                        type="submit"
                        className="px-3 py-2 text-xs font-bold rounded-xl text-white shadow-sm active:scale-95"
                        style={{ backgroundColor: colors.primary }}
                      >
                        Add
                      </button>
                    </form>

                    {/* Pantry Items list */}
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {pantryItems
                        .filter(i => !pantrySearch.trim() || i.name.toLowerCase().includes(pantrySearch.toLowerCase()) || (i.category || '').toLowerCase().includes(pantrySearch.toLowerCase()))
                        .map(item => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl border flex items-center justify-between gap-2 workout-glass-soft"
                        >
                          <div>
                            <span className="text-xs font-bold" style={{ color: colors.text }}>{item.name}</span>
                            <span className="text-[10px] font-mono text-[#1A3544] dark:text-[#C2D4D3] block">
                              {item.quantity} • {item.category || 'General'} {item.expiryDate ? `• Exp: ${item.expiryDate}` : ''}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPantryItems(groceryPantryService.updatePantryItem(user?.uid, item.id, { status: item.status === 'Low Stock' ? 'In Stock' : 'Low Stock' }))}
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${item.status === 'Low Stock' ? 'bg-amber-500/20 text-amber-500' : 'bg-blue-500/10 text-blue-500'}`}
                            >
                              {item.status}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePantry(item.id)}
                              className="text-[#1A3544] dark:text-[#C2D4D3] hover:text-[#B84F48] dark:hover:text-[#E07A73] p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Smart Recipe Suggestions from Available Pantry Ingredients */}
                <div className="pt-4 border-t space-y-3" style={{ borderColor: colors.cardBorder }}>
                  <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: colors.text }}>
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Recipes You Can Cook With Your Pantry (Allergy & Diet Safe)</span>
                  </h3>
                  <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-3">
                    {groceryPantryService.suggestRecipesFromPantry(recipes, pantryItems, personalizationEngine, {
                      selectedAllergies,
                      selectedDislikes,
                      dietary: activeDietChoice,
                      dietPlan: activeDietChoice
                    }).map(r => (
                      <div
                        key={r.id}
                        onClick={() => setSelectedRecipe(r)}
                        className="p-3 rounded-2xl border cursor-pointer hover:border-[#7B9DA5] dark:hover:border-[#EAA52C] transition-all space-y-1 workout-glass-soft"
                      >
                        <p className="text-xs font-bold truncate" style={{ color: colors.text }}>{r.title}</p>
                        <span className="text-[10px] font-mono text-emerald-500 font-bold block">
                          ✓ {r.pantryMatchCount} pantry match(es)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
  );
}
