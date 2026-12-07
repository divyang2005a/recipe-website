/**
 * personalizationEngine.js
 * Centralized Ingredient-Level Dietary Validation & Global Cuisine Authenticity Engine.
 * Supports: Vegetarian, Vegan, Non-Vegetarian, Eggetarian, Pescatarian, Jain, Swaminarayan,
 * Gluten-Free, Dairy-Free, Keto, High-Protein, Low-Carb, and User Allergies/Dislikes.
 */

// Hidden & explicit ingredient classification rules
const MEAT_POULTRY_TERMS = [
  'chicken', 'mutton', 'lamb', 'beef', 'pork', 'bacon', 'ham', 'prosciutto', 'pancetta',
  'guanciale', 'sausage', 'pepperoni', 'turkey', 'duck', 'veal', 'lard', 'tallow',
  'gelatin', 'meat stock', 'chicken stock', 'chicken broth', 'beef broth', 'bone broth', 'chashu'
];

const SEAFOOD_TERMS = [
  'fish', 'salmon', 'tuna', 'cod', 'tilapia', 'prawn', 'prawns', 'shrimp', 'crab', 'lobster',
  'squid', 'calamari', 'octopus', 'clam', 'mussel', 'oyster', 'anchovy', 'anchovies',
  'fish sauce', 'oyster sauce', 'shrimp paste', 'bonito', 'katsuobushi', 'fish dashi', 'worcestershire'
];

const EGG_TERMS = ['egg', 'eggs', 'egg white', 'egg yolk', 'omelet', 'omelette', 'mayonnaise', 'mayo', 'meringue'];

const DAIRY_TERMS = [
  'milk', 'paneer', 'cheese', 'parmesan', 'pecorino', 'mozzarella', 'cheddar', 'feta',
  'butter', 'ghee', 'cream', 'heavy cream', 'curd', 'yogurt', 'dahi', 'whey', 'casein', 'buttermilk', 'khoya'
];

const GLUTEN_TERMS = [
  'wheat', 'maida', 'atta', 'all purpose flour', 'flour', 'bread', 'roti', 'naan', 'paratha',
  'pasta', 'spaghetti', 'penne', 'macaroni', 'ramen noodles', 'wheat noodles', 'udon',
  'soy sauce', 'teriyaki sauce', 'hoisin sauce', 'seitan', 'barley', 'rye', 'couscous', 'semolina', 'breadcrumbs', 'panko'
];

const JAIN_ROOT_TERMS = [
  'onion', 'garlic', 'potato', 'potatoes', 'carrot', 'carrots', 'radish', 'beetroot',
  'sweet potato', 'turnip', 'shallot', 'scallion', 'spring onion', 'leek', 'ginger'
];

const BEE_DERIVED_TERMS = ['honey'];

const ALLERGY_MAP = {
  dairy: DAIRY_TERMS,
  milk: DAIRY_TERMS,
  peanuts: ['peanut', 'peanuts', 'groundnut', 'peanut butter'],
  peanut: ['peanut', 'peanuts', 'groundnut', 'peanut butter'],
  'tree nuts': ['almond', 'almonds', 'cashew', 'cashews', 'walnut', 'pistachio', 'pecan', 'hazelnut', 'pine nut'],
  nuts: ['almond', 'almonds', 'cashew', 'cashews', 'walnut', 'pistachio', 'pecan', 'hazelnut', 'peanut', 'peanuts'],
  gluten: GLUTEN_TERMS,
  wheat: GLUTEN_TERMS,
  egg: EGG_TERMS,
  eggs: EGG_TERMS,
  soy: ['soy', 'soya', 'tofu', 'edamame', 'tempeh', 'soy sauce', 'tamari', 'miso'],
  shellfish: ['prawn', 'prawns', 'shrimp', 'crab', 'lobster', 'clam', 'mussel', 'oyster', 'scallop'],
  fish: ['fish', 'salmon', 'tuna', 'cod', 'anchovy', 'bonito', 'katsuobushi', 'fish sauce'],
  sesame: ['sesame', 'tahini', 'til']
};

function matchesWord(text, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

function hasAnyTerm(text, terms) {
  return terms.some((t) => matchesWord(text, t));
}

function hasAnyGlutenTerm(text) {
  const cleaned = text
    .replace(/\bgluten[-\s]?free\b/gi, '')
    .replace(/\bbuckwheat\b/gi, '');
  return hasAnyTerm(cleaned, GLUTEN_TERMS);
}

function hasAnyDairyTerm(text) {
  const cleaned = text
    .replace(/\b(almond|oat|soy|coconut|rice|cashew)\s+milk\b/gi, '')
    .replace(/\b(coconut|soy|almond|oat|plant-based)\s+yogurt\b/gi, '')
    .replace(/\bvegan\s+(cheese|parmesan|butter|cream|milk)\b/gi, '');
  return hasAnyTerm(cleaned, DAIRY_TERMS);
}

function parseRestrictions(profile = {}) {
  const dietStr = `${profile.dietPlan || ''} ${profile.dietary || ''} ${(profile.nutritionPriorities || []).join(' ')}`.toLowerCase();
  const allergies = (profile.selectedAllergies || []).map((a) => String(a).toLowerCase().trim()).filter(Boolean);
  if (profile.customAllergies) {
    String(profile.customAllergies).split(',').forEach((c) => {
      if (c.trim()) allergies.push(c.trim().toLowerCase());
    });
  }
  const dislikes = (profile.selectedDislikes || []).map((d) => String(d).toLowerCase().trim()).filter(Boolean);
  if (profile.customDislikes) {
    String(profile.customDislikes).split(',').forEach((c) => {
      if (c.trim()) dislikes.push(c.trim().toLowerCase());
    });
  }

  return {
    isVegan: dietStr.includes('vegan'),
    isJain: dietStr.includes('jain'),
    isSwaminarayan: dietStr.includes('swaminarayan'),
    isEggetarian: dietStr.includes('eggetarian'),
    isPescatarian: dietStr.includes('pescatarian'),
    isVegetarian: (dietStr.includes('vegetarian') || dietStr.includes('pure veg') || dietStr.includes('veg')) && !dietStr.includes('non-veg') && !dietStr.includes('non vegetarian'),
    isNonVeg: dietStr.includes('non-veg') || dietStr.includes('non vegetarian'),
    isGlutenFree: dietStr.includes('gluten-free') || dietStr.includes('gluten free') || allergies.includes('gluten') || allergies.includes('wheat'),
    isDairyFree: dietStr.includes('dairy-free') || dietStr.includes('dairy free') || dietStr.includes('lactose') || allergies.includes('dairy') || allergies.includes('milk'),
    isKeto: dietStr.includes('keto'),
    isLowCarb: dietStr.includes('low-carb') || dietStr.includes('low carb'),
    isHighProtein: dietStr.includes('high-protein') || dietStr.includes('high protein'),
    allergies,
    dislikes
  };
}

// Authentic international dish templates & ingredient-role blueprints
const INTERNATIONAL_BLUEPRINTS = [
  {
    keywords: ['ramen'],
    cuisine: 'Japanese',
    category: 'Dinner',
    title: 'Japanese Ramen',
    baseIngredients: [
      { item: 'Pork chashu slices', quantity: '150', unit: 'g', role: 'protein', notes: 'seared' },
      { item: 'Bonito fish dashi & pork bone broth', quantity: '600', unit: 'ml', role: 'broth', notes: 'simmered' },
      { item: 'Wheat ramen noodles', quantity: '180', unit: 'g', role: 'noodles', notes: 'boiled' },
      { item: 'Regular soy sauce (shoyu) & mirin', quantity: '2', unit: 'tbsp', role: 'seasoning', notes: 'tare base' },
      { item: 'Soft-boiled egg (ajitsuke tamago)', quantity: '1', unit: 'piece', role: 'egg', notes: 'halved' },
      { item: 'Scallions, bamboo shoots & nori seaweed', quantity: '60', unit: 'g', role: 'aromatics', notes: 'sliced' },
      { item: 'Toasted sesame oil', quantity: '1', unit: 'tsp', role: 'fat', notes: 'finishing drizzle' }
    ],
    steps: [
      'Prepare the tare by warming soy-based seasoning with mirin and aromatics.',
      'Simmer the traditional broth base for 15 minutes until deeply savory and fragrant.',
      'Boil the noodles separately until al dente, then drain thoroughly.',
      'Pour hot broth over tare in bowls, add noodles, and arrange protein, toppings, and sesame oil.'
    ]
  },
  {
    keywords: ['carbonara'],
    cuisine: 'Italian',
    category: 'Dinner',
    title: 'Italian Spaghetti Carbonara',
    baseIngredients: [
      { item: 'Wheat spaghetti pasta', quantity: '200', unit: 'g', role: 'pasta', notes: 'al dente' },
      { item: 'Guanciale or pancetta', quantity: '100', unit: 'g', role: 'protein', notes: 'diced crisp' },
      { item: 'Egg yolks & whole egg', quantity: '2', unit: 'piece', role: 'egg', notes: 'whisked' },
      { item: 'Pecorino Romano cheese', quantity: '60', unit: 'g', role: 'dairy', notes: 'finely grated' },
      { item: 'Freshly cracked black pepper', quantity: '1', unit: 'tsp', role: 'spice', notes: 'toasted' }
    ],
    steps: [
      'Boil pasta in salted water until al dente, reserving 1/2 cup starchy pasta water.',
      'Crisp the savory protein base in a skillet over medium heat with black pepper.',
      'Whisk the creamy emulsion base off the heat until smooth.',
      'Toss hot drained pasta with the skillet base off the heat, adding emulsion and pasta water until glossy.'
    ]
  },
  {
    keywords: ['pasta', 'alfredo', 'arrabbiata', 'penne', 'spaghetti'],
    cuisine: 'Italian',
    category: 'Dinner',
    title: 'Italian Herb & Garlic Pasta',
    baseIngredients: [
      { item: 'Wheat penne pasta', quantity: '200', unit: 'g', role: 'pasta', notes: 'boiled al dente' },
      { item: 'Extra virgin olive oil', quantity: '2', unit: 'tbsp', role: 'fat', notes: '' },
      { item: 'Garlic cloves & fresh tomatoes', quantity: '200', unit: 'g', role: 'aromatics', notes: 'crushed' },
      { item: 'Parmesan cheese', quantity: '40', unit: 'g', role: 'dairy', notes: 'grated' },
      { item: 'Fresh basil & oregano', quantity: '1', unit: 'tbsp', role: 'herb', notes: 'torn' }
    ],
    steps: [
      'Cook pasta in salted boiling water until al dente; reserve a splash of pasta water.',
      'Warm extra virgin olive oil and gently infuse aromatics without browning.',
      'Simmer crushed tomatoes with herbs for 8–10 minutes.',
      'Toss pasta in sauce with pasta water and finishing garnish.'
    ]
  },
  {
    keywords: ['taco', 'tacos'],
    cuisine: 'Mexican',
    category: 'Dinner',
    title: 'Mexican Street Tacos',
    baseIngredients: [
      { item: 'Corn tortillas', quantity: '4', unit: 'piece', role: 'wrap', notes: 'charred warm' },
      { item: 'Spiced grilled chicken', quantity: '220', unit: 'g', role: 'protein', notes: 'diced' },
      { item: 'White onion & fresh cilantro', quantity: '60', unit: 'g', role: 'aromatics', notes: 'finely diced' },
      { item: 'Avocado & lime juice', quantity: '100', unit: 'g', role: 'topping', notes: 'sliced' },
      { item: 'Cumin, smoked paprika & chili powder', quantity: '1.5', unit: 'tsp', role: 'spice', notes: '' },
      { item: 'Cotija cheese', quantity: '30', unit: 'g', role: 'dairy', notes: 'crumbled' }
    ],
    steps: [
      'Season protein with cumin, smoked paprika, chili, and lime juice; sear until charred.',
      'Warm corn tortillas on a dry comal or skillet until pliable.',
      'Fill tortillas with seared protein, fresh toppings, and squeeze fresh lime on top.'
    ]
  },
  {
    keywords: ['biryani'],
    cuisine: 'Indian',
    category: 'Lunch',
    title: 'Hyderabadi Dum Biryani',
    baseIngredients: [
      { item: 'Aged Basmati rice', quantity: '250', unit: 'g', role: 'grain', notes: 'parboiled 70%' },
      { item: 'Chicken thighs', quantity: '350', unit: 'g', role: 'protein', notes: 'marinated' },
      { item: 'Yogurt (dahi) & desi ghee', quantity: '80', unit: 'g', role: 'dairy', notes: '' },
      { item: 'Caramelized onions & ginger-garlic paste', quantity: '120', unit: 'g', role: 'aromatics', notes: '' },
      { item: 'Saffron milk, mint, cilantro & whole garam masala', quantity: '30', unit: 'g', role: 'spice', notes: '' }
    ],
    steps: [
      'Marinate main protein in spiced yogurt/herb base for 20 minutes.',
      'Parboil basmati rice with whole bay leaf, cardamom, and cloves until 70% cooked.',
      'Layer protein and rice with saffron infusion, mint, and fat; seal and cook on low dum heat for 15 minutes.'
    ]
  },
  {
    keywords: ['noodle', 'noodles', 'chow mein', 'hakka', 'lo mein', 'stir fry', 'manchurian'],
    cuisine: 'Chinese',
    category: 'Dinner',
    title: 'Wok-Tossed Chinese Noodles',
    baseIngredients: [
      { item: 'Wheat noodles', quantity: '200', unit: 'g', role: 'noodles', notes: 'boiled' },
      { item: 'Oyster sauce & regular soy sauce', quantity: '2', unit: 'tbsp', role: 'seasoning', notes: '' },
      { item: 'Sesame oil', quantity: '1', unit: 'tbsp', role: 'fat', notes: '' },
      { item: 'Garlic, ginger & scallions', quantity: '40', unit: 'g', role: 'aromatics', notes: 'minced' },
      { item: 'Bell peppers, bok choy & shredded cabbage', quantity: '180', unit: 'g', role: 'veg', notes: 'julienned' }
    ],
    steps: [
      'Boil noodles until tender-firm, rinse briefly, and toss with a drop of oil.',
      'Heat wok until smoking, stir-fry aromatics and crisp vegetables over high heat.',
      'Add noodles and savory sauces, tossing briskly for 2 minutes until evenly glazed.'
    ]
  },
  {
    keywords: ['bibimbap', 'kimchi', 'korean'],
    cuisine: 'Korean',
    category: 'Lunch',
    title: 'Korean Bibimbap Bowl',
    baseIngredients: [
      { item: 'Steamed short-grain rice', quantity: '220', unit: 'g', role: 'grain', notes: 'warm' },
      { item: 'Marinated beef bulgogi', quantity: '160', unit: 'g', role: 'protein', notes: 'seared' },
      { item: 'Fried egg', quantity: '1', unit: 'piece', role: 'egg', notes: 'runny yolk' },
      { item: 'Spinach, bean sprouts, carrots & shiitake mushrooms', quantity: '180', unit: 'g', role: 'veg', notes: 'sautéed' },
      { item: 'Gochujang chili paste, regular soy sauce & sesame oil', quantity: '2', unit: 'tbsp', role: 'seasoning', notes: '' }
    ],
    steps: [
      'Blanch and season spinach and bean sprouts with sesame oil and salt.',
      'Sear the protein base in a hot pan with savory aromatics.',
      'Arrange warm rice in bowls, top neatly with vegetables, protein, egg, and gochujang sauce.'
    ]
  },
  {
    keywords: ['french', 'gratin', 'crepe', 'ratatouille', 'quiche', 'omelette'],
    cuisine: 'French',
    category: 'Dinner',
    title: 'French Provençal Herb Skillet',
    baseIngredients: [
      { item: 'French butter & heavy cream', quantity: '45', unit: 'g', role: 'dairy', notes: '' },
      { item: 'Zucchini, eggplant, bell pepper & tomatoes', quantity: '300', unit: 'g', role: 'veg', notes: 'sliced' },
      { item: 'Garlic & shallots', quantity: '30', unit: 'g', role: 'aromatics', notes: 'minced' },
      { item: 'Herbes de Provence (thyme, rosemary, oregano)', quantity: '1', unit: 'tsp', role: 'herb', notes: '' }
    ],
    steps: [
      'Warm cooking fat over medium-low heat and sweat aromatics gently.',
      'Add sliced vegetables and Herbes de Provence, simmering until tender.',
      'Finish with creamy emulsion or herb drizzle and serve warm.'
    ]
  },
  {
    keywords: ['mediterranean', 'greek', 'paella', 'falafel', 'hummus', 'shawarma', 'kebab', 'thai', 'pad thai', 'curry'],
    cuisine: 'Mediterranean',
    category: 'Lunch',
    title: 'Mediterranean Herb & Olive Bowl',
    baseIngredients: [
      { item: 'Cooked quinoa or couscous', quantity: '200', unit: 'g', role: 'grain', notes: 'fluffed' },
      { item: 'Grilled chicken breast', quantity: '180', unit: 'g', role: 'protein', notes: 'herb-rubbed' },
      { item: 'Extra virgin olive oil & lemon juice', quantity: '2', unit: 'tbsp', role: 'fat', notes: '' },
      { item: 'Cucumber, cherry tomatoes & Kalamata olives', quantity: '150', unit: 'g', role: 'veg', notes: 'diced' },
      { item: 'Feta cheese & dried oregano', quantity: '40', unit: 'g', role: 'dairy', notes: 'crumbled' }
    ],
    steps: [
      'Marinate protein in olive oil, lemon juice, and oregano; grill until cooked through.',
      'Fluff cooked grain base and arrange crisp cucumbers, tomatoes, and olives.',
      'Top with sliced protein, garnish, and lemon-herb dressing.'
    ]
  }
];

function adaptIngredientForRestrictions(ing, r, adaptations) {
  const text = `${ing.item || ''}`.toLowerCase();
  const role = ing.role || '';

  // 1. Jain / Swaminarayan root vegetable check
  if ((r.isJain || r.isSwaminarayan) && (hasAnyTerm(text, ['onion', 'garlic', 'scallion', 'shallot', 'leek']) || (r.isJain && hasAnyTerm(text, JAIN_ROOT_TERMS)))) {
    const replacement = 'Asafoetida (hing), fennel & fresh green herbs (cabbage/cucumber crunch)';
    adaptations.push({
      original: ing.item,
      replacement,
      reason: r.isJain ? 'Jain diet avoids underground root vegetables' : 'Swaminarayan diet avoids onion and garlic'
    });
    return { ...ing, item: replacement };
  }

  // 2. Gluten-free check (sauces, noodles, pasta, grains)
  if (r.isGlutenFree && (hasAnyTerm(text, GLUTEN_TERMS) || role === 'noodles' || role === 'pasta')) {
    let replacement = ing.item;
    if (text.includes('ramen') || text.includes('noodle') || text.includes('udon')) {
      replacement = '100% Buckwheat or Brown Rice Noodles (certified gluten-free)';
    } else if (text.includes('pasta') || text.includes('spaghetti') || text.includes('penne')) {
      replacement = 'Brown Rice & Quinoa Gluten-Free Pasta';
    } else if (text.includes('soy sauce') || text.includes('teriyaki') || text.includes('oyster')) {
      replacement = 'Certified Gluten-Free Tamari Sauce';
    } else if (text.includes('couscous')) {
      replacement = 'Fluffed Tri-Color Quinoa (naturally gluten-free)';
    } else {
      replacement = 'Certified Gluten-Free Oat / Rice Alternative';
    }
    adaptations.push({ original: ing.item, replacement, reason: 'Gluten-Free / Wheat allergy safe' });
    return { ...ing, item: replacement };
  }

  // 3. Meat / Seafood / Broth checks for Vegetarian, Vegan, Jain, Swaminarayan, Eggetarian, Pescatarian
  const hasMeat = hasAnyTerm(text, MEAT_POULTRY_TERMS);
  const hasSeafood = hasAnyTerm(text, SEAFOOD_TERMS);

  if ((r.isVegetarian || r.isVegan || r.isJain || r.isSwaminarayan || r.isEggetarian) && (hasMeat || hasSeafood)) {
    let replacement = 'Organic firm tofu & roasted mushrooms';
    if (role === 'broth' || text.includes('dashi') || text.includes('broth') || text.includes('stock')) {
      replacement = 'Kombu kelp & dried shiitake mushroom dashi broth';
    } else if (text.includes('oyster sauce') || text.includes('fish sauce')) {
      replacement = 'Mushroom vegetarian stir-fry sauce & tamari';
    } else if (text.includes('guanciale') || text.includes('pancetta') || text.includes('bacon')) {
      replacement = 'Smoked shiitake & cremini mushrooms seared in olive oil';
    } else if (text.includes('chashu') || text.includes('pork') || text.includes('beef') || text.includes('chicken')) {
      replacement = r.isHighProtein ? 'Seared high-protein firm tofu & edamame' : 'Crispy seared tofu & shiitake mushrooms';
    }
    adaptations.push({ original: ing.item, replacement, reason: 'Plant-based protein/broth preserving umami depth' });
    return { ...ing, item: replacement };
  }

  if (r.isPescatarian && hasMeat && !hasSeafood) {
    const replacement = role === 'broth'
      ? 'Kombu & bonito seafood dashi broth'
      : 'Wild-caught grilled salmon or prawns';
    adaptations.push({ original: ing.item, replacement, reason: 'Pescatarian seafood adaptation' });
    return { ...ing, item: replacement };
  }

  // 4. Egg check (Vegan, Vegetarian if strict, Jain, Swaminarayan, Egg allergy)
  if (hasAnyTerm(text, EGG_TERMS) && (r.isVegan || r.isJain || r.isSwaminarayan || r.isVegetarian || r.allergies.includes('egg') || r.allergies.includes('eggs'))) {
    const replacement = role === 'egg' && text.includes('yolk')
      ? 'Silken tofu & nutritional yeast creamy emulsion'
      : 'Steamed edamame & avocado slices';
    adaptations.push({ original: ing.item, replacement, reason: 'Egg-free creamy/protein replacement' });
    return { ...ing, item: replacement };
  }

  // 5. Dairy check (Vegan, Dairy-Free, Dairy allergy)
  if ((r.isVegan || r.isDairyFree) && hasAnyTerm(text, DAIRY_TERMS)) {
    let replacement = 'Extra virgin olive oil & cashew-nutritional yeast cream';
    if (text.includes('pecorino') || text.includes('parmesan') || text.includes('feta') || text.includes('cheese')) {
      replacement = r.allergies.some((a) => a.includes('nut'))
        ? 'Nutritional yeast & toasted sunflower seed crumble'
        : 'Nutritional yeast & toasted almond savory crumble';
    } else if (text.includes('ghee') || text.includes('butter')) {
      replacement = 'Cold-pressed olive oil or avocado oil';
    } else if (text.includes('yogurt') || text.includes('dahi')) {
      replacement = 'Unsweetened coconut or soy yogurt';
    } else if (text.includes('milk')) {
      replacement = 'Unsweetened almond or oat milk';
    }
    adaptations.push({ original: ing.item, replacement, reason: r.isVegan ? 'Vegan dairy-free alternative' : 'Dairy-Free alternative' });
    return { ...ing, item: replacement };
  }

  // 6. Soy allergy check
  if (r.allergies.includes('soy') && hasAnyTerm(text, ALLERGY_MAP.soy)) {
    const replacement = text.includes('soy sauce') || text.includes('tamari')
      ? 'Coconut aminos'
      : 'Roasted chickpeas or seitan/paneer';
    adaptations.push({ original: ing.item, replacement, reason: 'Soy-allergy safe alternative' });
    return { ...ing, item: replacement };
  }

  // 7. Honey check for Vegan
  if (r.isVegan && hasAnyTerm(text, BEE_DERIVED_TERMS)) {
    adaptations.push({ original: ing.item, replacement: 'Pure maple syrup or date syrup', reason: 'Vegan sweetener (no honey)' });
    return { ...ing, item: 'Pure maple syrup or date syrup' };
  }

  return ing;
}

export const personalizationEngine = {
  parseRestrictions,

  /**
   * Ingredient-level safety & hidden-ingredient validation
   */
  validateIngredient(ingredientText = '', profile = {}) {
    const text = String(ingredientText || '').toLowerCase();
    const r = parseRestrictions(profile);

    for (const allergy of r.allergies) {
      const mapped = ALLERGY_MAP[allergy] || [allergy];
      if (hasAnyTerm(text, mapped)) {
        return { isSafe: false, conflict: allergy, reason: `Contains allergen (${allergy}): ${ingredientText}` };
      }
    }

    if ((r.isVegetarian || r.isVegan || r.isJain || r.isSwaminarayan || r.isEggetarian) && (hasAnyTerm(text, MEAT_POULTRY_TERMS) || hasAnyTerm(text, SEAFOOD_TERMS))) {
      return { isSafe: false, conflict: 'non-veg', reason: `Contains meat/seafood or hidden animal/fish sauce: ${ingredientText}` };
    }
    if (r.isPescatarian && hasAnyTerm(text, MEAT_POULTRY_TERMS) && !hasAnyTerm(text, SEAFOOD_TERMS)) {
      return { isSafe: false, conflict: 'meat', reason: `Contains land meat (non-pescatarian): ${ingredientText}` };
    }
    if ((r.isVegan || r.isJain || r.isSwaminarayan || (r.isVegetarian && !r.isEggetarian)) && hasAnyTerm(text, EGG_TERMS)) {
      return { isSafe: false, conflict: 'egg', reason: `Contains egg: ${ingredientText}` };
    }
    if ((r.isVegan || r.isDairyFree) && hasAnyDairyTerm(text)) {
      return { isSafe: false, conflict: 'dairy', reason: `Contains dairy: ${ingredientText}` };
    }
    if (r.isVegan && hasAnyTerm(text, BEE_DERIVED_TERMS)) {
      return { isSafe: false, conflict: 'honey', reason: `Contains honey (not vegan): ${ingredientText}` };
    }
    if (r.isGlutenFree && hasAnyGlutenTerm(text)) {
      return { isSafe: false, conflict: 'gluten', reason: `Contains gluten/wheat (including hidden sauce/noodle wheat): ${ingredientText}` };
    }
    if (r.isJain && hasAnyTerm(text, JAIN_ROOT_TERMS)) {
      return { isSafe: false, conflict: 'jain', reason: `Contains root vegetable (not Jain): ${ingredientText}` };
    }
    if (r.isSwaminarayan && hasAnyTerm(text, ['onion', 'garlic', 'scallion', 'shallot'])) {
      return { isSafe: false, conflict: 'swaminarayan', reason: `Contains onion/garlic: ${ingredientText}` };
    }
    return { isSafe: true };
  },

  /**
   * Evaluates if a full recipe is compatible with all user allergies, dietary categories, and dislikes
   */
  evaluateRecipeSafety(recipe, profile = {}) {
    if (!recipe) return { isSafe: false, reason: 'Invalid recipe' };
    const r = parseRestrictions(profile);

    const titleLower = (recipe.title || '').toLowerCase();
    const descLower = (recipe.description || '').toLowerCase();
    const ingredients = (recipe.ingredients || []).map((i) => (typeof i === 'string' ? i : i.item || ''));
    const fullText = `${titleLower} ${descLower} ${ingredients.join(' ').toLowerCase()}`;

    // Check every ingredient individually for hidden sauces/broths/allergens
    for (const ing of ingredients) {
      const check = this.validateIngredient(ing, profile);
      if (!check.isSafe) return check;
    }

    // Also validate title + description
    const textCheck = this.validateIngredient(`${titleLower} ${descLower}`, profile);
    if (!textCheck.isSafe) return textCheck;

    // Dietary metadata checks
    const recipeDiet = (recipe.dietary || '').toLowerCase();
    const isRecipeNonVeg = recipeDiet.includes('non-veg') || hasAnyTerm(fullText, MEAT_POULTRY_TERMS) || hasAnyTerm(fullText, SEAFOOD_TERMS);
    if (r.isNonVeg && !r.isPescatarian && !isRecipeNonVeg && !recipeDiet.includes('all')) {
      // Non-veg users can still explore adapted dishes if searching, but personalized feed prioritizes non-veg
      return { isSafe: true, preferenceMatch: 'neutral' };
    }
    if ((r.isVegetarian || r.isVegan || r.isJain || r.isSwaminarayan) && isRecipeNonVeg) {
      return { isSafe: false, conflict: 'vegetarian', reason: 'Recipe is marked or contains non-vegetarian ingredients' };
    }

    // Dislikes
    for (const dislike of r.dislikes) {
      if (dislike && fullText.includes(dislike)) {
        return { isSafe: false, conflict: 'dislike', reason: `Contains disliked ingredient: ${dislike}` };
      }
    }

    // Keto / Low-Carb macro check when nutrition is available
    const carbs = parseFloat(recipe.nutrition?.carbs_g || recipe.carbs);
    if (r.isKeto && !isNaN(carbs) && carbs > 20) {
      return { isSafe: false, conflict: 'keto', reason: `Too high in carbs (${carbs}g) for Keto` };
    }
    if (r.isLowCarb && !isNaN(carbs) && carbs > 35) {
      return { isSafe: false, conflict: 'low-carb', reason: `Exceeds Low-Carb threshold (${carbs}g)` };
    }

    return { isSafe: true };
  },

  /**
   * Builds an authentic international recipe (or transparent dietary adaptation) matching BOTH cuisine & diet
   */
  buildAuthenticAdaptedRecipe(dishQuery, profile = {}) {
    const q = String(dishQuery || '').toLowerCase().trim();
    const r = parseRestrictions(profile);
    const blueprint = INTERNATIONAL_BLUEPRINTS.find((b) => b.keywords.some((k) => q.includes(k)));
    if (!blueprint) return null;

    const adaptations = [];
    const adaptedIngredients = blueprint.baseIngredients.map((ing) => adaptIngredientForRestrictions(ing, r, adaptations));

    // Add High-Protein boost if requested and compatible
    if (r.isHighProtein && !adaptedIngredients.some((i) => i.role === 'protein')) {
      const proteinAdd = r.isNonVeg
        ? { item: 'Grilled chicken breast strips', quantity: '150', unit: 'g', role: 'protein', notes: 'sliced' }
        : (r.isPescatarian
          ? { item: 'Grilled salmon or shrimp', quantity: '150', unit: 'g', role: 'protein', notes: '' }
          : { item: 'Organic roasted edamame & firm tofu', quantity: '150', unit: 'g', role: 'protein', notes: '' });
      adaptedIngredients.push(proteinAdd);
    }

    const dietLabel = r.isVegan
      ? 'Vegan'
      : r.isJain
        ? 'Jain'
        : r.isSwaminarayan
          ? 'Swaminarayan'
          : r.isPescatarian
            ? 'Pescatarian'
            : r.isEggetarian
              ? 'Eggetarian'
              : r.isVegetarian
                ? 'Vegetarian'
                : 'Non-Vegetarian';

    const extraTags = [
      r.isGlutenFree ? 'Gluten-Free' : null,
      r.isDairyFree && !r.isVegan ? 'Dairy-Free' : null,
      r.isHighProtein ? 'High-Protein' : null,
      r.isKeto ? 'Keto' : null
    ].filter(Boolean);

    const isAdapted = adaptations.length > 0;
    const displayTitle = isAdapted
      ? `${blueprint.title} (${[dietLabel, ...extraTags].join(' · ')} Adaptation)`
      : blueprint.title;

    return {
      id: `intl-${blueprint.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      title: displayTitle,
      cuisine: blueprint.cuisine,
      category: blueprint.category,
      dietary: dietLabel,
      dietary_tags: [dietLabel, ...extraTags],
      is_dietary_adaptation: isAdapted,
      adaptation_label: isAdapted ? `Adapted for ${[dietLabel, ...extraTags].join(', ')}` : 'Authentic Traditional',
      adaptations,
      description: isAdapted
        ? `Authentic ${blueprint.cuisine} flavor profile adapted for ${[dietLabel, ...extraTags].join(', ')} using compatible traditional substitutes.`
        : `Authentic traditional ${blueprint.cuisine} preparation with classic herbs, spices, and cooking technique.`,
      prep_time: 15,
      cook_time: 25,
      total_time: 40,
      servings: 2,
      difficulty: 'Medium',
      calories: r.isHighProtein ? 460 : 390,
      is_ai_generated: true,
      ai_provider: 'NutriNest Culinary Intelligence',
      ingredients: adaptedIngredients,
      instructions: blueprint.steps.map((text, idx) => ({
        step_number: idx + 1,
        instruction: text,
        timer_seconds: idx === 1 || idx === 2 ? 300 : 0
      }))
    };
  },

  /**
   * Scores and ranks safe recipes for personalization
   */
  rankRecipesForUser(recipes = [], profile = {}) {
    if (!recipes || recipes.length === 0) return [];
    const goal = (profile.fitnessGoal || 'General Fitness').toLowerCase();
    const priorities = (profile.nutritionPriorities || []).map((p) => p.toLowerCase());
    const favCuisines = (profile.favoriteCuisines || []).map((c) => c.toLowerCase());
    const cookTimePref = profile.cookTimePref || '30 mins';

    return recipes
      .filter((r) => this.evaluateRecipeSafety(r, profile).isSafe)
      .map((r) => {
        let score = 50;
        const cal = Number(r.calories) || 400;
        const protein = Number(r.nutrition?.protein_g || parseInt(r.protein) || 15);
        const carbs = Number(r.nutrition?.carbs_g || 30);
        const fiber = Number(r.nutrition?.fiber_g || 4);
        const rCuisine = (r.cuisine || '').toLowerCase();
        const rTime = Number(r.cook_time) || 25;

        if (goal.includes('muscle') || goal.includes('strength')) {
          if (protein >= 20) score += 35;
          if (cal >= 350 && cal <= 700) score += 15;
        } else if (goal.includes('fat') || goal.includes('weight loss')) {
          if (cal <= 420) score += 35;
          if (protein >= 15) score += 15;
        }

        if (priorities.some((p) => p.includes('protein')) && protein >= 20) score += 20;
        if (priorities.some((p) => p.includes('low carb')) && carbs <= 25) score += 20;
        if (priorities.some((p) => p.includes('fiber')) && fiber >= 6) score += 15;
        if (favCuisines.some((c) => rCuisine.includes(c))) score += 25;
        if (cookTimePref.includes('15') && rTime <= 20) score += 15;
        if (cookTimePref.includes('30') && rTime <= 35) score += 10;

        return { ...r, matchScore: score };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  },

  /**
   * Generates homepage personalized sections for PersonalizedFeed.jsx
   */
  getHomepageSections(recipes = [], profile = {}) {
    const ranked = this.rankRecipesForUser(recipes, profile);
    const highProtein = ranked.filter((r) => {
      const p = Number(r.nutrition?.protein_g || parseInt(r.protein) || 0);
      const t = (r.title || '').toLowerCase();
      return p >= 18 || t.includes('protein') || t.includes('chicken') || t.includes('paneer') || t.includes('dal') || t.includes('egg') || t.includes('tofu');
    });
    return {
      topPicks: ranked.slice(0, 6),
      highProtein: highProtein.slice(0, 6)
    };
  }
};
