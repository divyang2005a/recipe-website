import { generateRecipeWithAI, chatWithRecipeAssistant } from './server/aiService.js';
import { recipeApiService } from './frontend/src/services/recipeApiService.js';

const REQUIRED_SEARCHES = [
  'Paneer Butter Masala',
  'Chicken Biryani',
  'Pizza',
  'Gujarati Dhokla',
  'Healthy Breakfast',
  'Chinese Noodles'
];

async function runTests() {
  console.log('====================================================');
  console.log('🧪 TESTING AI-POWERED RECIPE WEBSITE FEATURES');
  console.log('====================================================\n');

  let allPassed = true;

  for (const dish of REQUIRED_SEARCHES) {
    console.log(`\n🔎 Testing Recipe Search: "${dish}"...`);
    try {
      const pageResult = await recipeApiService.getRecipePage({ page: 1, search: dish });
      const recipes = pageResult.recipes;

      if (!recipes || recipes.length === 0) {
        console.error(`❌ FAILED: No recipes returned for "${dish}"`);
        allPassed = false;
        continue;
      }

      const recipe = recipes[0];
      console.log(`  ✓ Recipe Title: ${recipe.title}`);
      console.log(`  ✓ Cuisine: ${recipe.cuisine} | Category: ${recipe.category} | Dietary: ${recipe.dietary}`);
      console.log(`  ✓ Prep Time: ${recipe.prep_time}m | Cook Time: ${recipe.cook_time}m | Servings: ${recipe.servings}`);
      console.log(`  ✓ Food Image URL: ${recipe.image_url}`);
      console.log(`  ✓ Ingredients Count: ${recipe.ingredients?.length || 0}`);
      console.log(`  ✓ Instructions Count: ${recipe.instructions?.length || 0}`);
      console.log(`  ✓ Nutrition: Calories ${recipe.calories} | Protein ${recipe.nutrition?.protein_g}g | Carbs ${recipe.nutrition?.carbs_g}g | Fat ${recipe.nutrition?.fat_g}g`);
      console.log(`  ✓ Chef Tip: ${recipe.chef_tip}`);

      // Validations
      if (!recipe.title || !recipe.image_url || !recipe.ingredients?.length || !recipe.instructions?.length) {
        console.error(`❌ FAILED: Incomplete recipe fields for "${dish}"`);
        allPassed = false;
      }

      // Check ingredient quantities
      const sampleIng = recipe.ingredients[0];
      if (!sampleIng.item || !sampleIng.quantity) {
        console.error(`❌ FAILED: Missing ingredient quantity/name for "${dish}"`);
        allPassed = false;
      }

      // Check step instruction
      const sampleStep = recipe.instructions[0];
      if (!sampleStep.instruction) {
        console.error(`❌ FAILED: Missing instruction text for "${dish}"`);
        allPassed = false;
      }

      console.log(`  ✅ Recipe "${dish}" VALIDATED SUCCESSFULLY!`);
    } catch (err) {
      console.error(`❌ Error testing "${dish}":`, err);
      allPassed = false;
    }
  }

  console.log('\n====================================================');
  console.log('🤖 TESTING AI CHAT RECIPE ASSISTANT QUESTIONS');
  console.log('====================================================\n');

  const sampleRecipe = await generateRecipeWithAI('Paneer Butter Masala');
  const chatQuestions = [
    'How can I make this recipe spicier?',
    'What can I use instead of butter?',
    'Can I make this recipe without onions?',
    'How much ingredient is required for 5 people?',
    'Explain this cooking step in simple language.'
  ];

  for (const q of chatQuestions) {
    console.log(`❓ Question: "${q}"`);
    const res = await chatWithRecipeAssistant({
      recipe: sampleRecipe,
      message: q,
      history: []
    });
    console.log(`💡 Chef AI Reply (${res.provider}):\n   "${res.reply}"\n`);

    if (!res.reply || res.reply.length < 20) {
      console.error(`❌ FAILED: AI Chat returned weak/empty reply for "${q}"`);
      allPassed = false;
    }
  }

  console.log('====================================================');
  if (allPassed) {
    console.log('🎉 ALL 6 SEARCHES & AI ASSISTANT CHECKS PASSED PERFECTLY!');
  } else {
    console.error('⚠️ SOME TESTS ENCOUNTERED ISSUES.');
  }
  console.log('====================================================');
}

runTests();

