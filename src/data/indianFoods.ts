export type Dietary = 'Vegetarian' | 'Vegan' | 'Non-vegetarian';
export type MealName = 'Breakfast' | 'Lunch' | 'Evening snacks' | 'Dinner';

export interface Nutrients {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface ServingOption {
  label: string;
  grams: number;
}

export interface Food {
  id: string;
  name: string;
  region: string;
  categories: string[];
  dietary: Dietary;
  meals: MealName[];
  tags: string[];
  serving: ServingOption;
  commonServings: ServingOption[];
  per100: Nutrients;
  ingredients: string[];
  description: string;
  preparation: string;
  source: string;
  image: string;
  imageAlt: string;
  imageCredit?: string;
  imageCreditUrl?: string;
  imageLicenseUrl?: string;
}

export interface Recipe {
  id: string;
  name: string;
  region: string;
  dietary: Dietary;
  meal: MealName;
  minutes: number;
  serves: number;
  nutrition: Nutrients;
  image: string;
  imageAlt: string;
  ingredients: string[];
  instructions: string[];
  note: string;
}

const photo = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

const makeFood = (
  food: Omit<Food, 'commonServings' | 'source'> & { commonServings?: ServingOption[]; source?: string },
): Food => ({
  ...food,
  source: food.source ?? 'ICMR–NIN IFCT 2017 ingredient references; rounded home-recipe estimate.',
  commonServings: food.commonServings ?? [food.serving, { label: '100 g', grams: 100 }],
});

export const foodDatabase: Food[] = [
  makeFood({
    id: 'roti', name: 'Whole-wheat roti', region: 'North India', categories: ['North Indian', 'Healthy Meals'], dietary: 'Vegan', meals: ['Lunch', 'Dinner'], tags: ['whole wheat', 'everyday', 'high fiber'], serving: { label: '1 roti · 35 g', grams: 35 },
    per100: { calories: 295, protein: 9, carbs: 55, fat: 4, fiber: 8 }, ingredients: ['Whole-wheat atta', 'Water', 'A pinch of salt'],
    description: 'A soft, everyday flatbread made from whole-wheat flour and cooked on a hot tawa.', preparation: 'Home-style, without ghee brushed on top. Adding ghee changes the energy and fat.',
    image: photo('photo-1601050690597-df0568f70950'), imageAlt: 'Freshly cooked Indian flatbreads on a plate',
  }),
  makeFood({
    id: 'chapati', name: 'Chapati', region: 'North India', categories: ['North Indian', 'Healthy Meals'], dietary: 'Vegan', meals: ['Lunch', 'Dinner'], tags: ['whole wheat', 'everyday'], serving: { label: '1 chapati · 40 g', grams: 40 },
    per100: { calories: 290, protein: 9, carbs: 54, fat: 4, fiber: 8 }, ingredients: ['Whole-wheat flour', 'Water'],
    description: 'A thin unleavened flatbread, rolled by hand and cooked until lightly puffed.', preparation: 'Plain chapati estimate; size, flour and added fat vary by household.',
    image: photo('photo-1606491956689-2ea866880c84'), imageAlt: 'Indian flatbread served with a home-style meal',
  }),
  makeFood({
    id: 'steamed-rice', name: 'Steamed rice', region: 'Across India', categories: ['Healthy Meals'], dietary: 'Vegan', meals: ['Lunch', 'Dinner'], tags: ['rice', 'gluten-free'], serving: { label: '1 katori · 150 g', grams: 150 }, commonServings: [{ label: '1 katori · 150 g', grams: 150 }, { label: '1 bowl · 200 g', grams: 200 }, { label: '100 g', grams: 100 }],
    per100: { calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4 }, ingredients: ['White rice', 'Water'],
    description: 'Plain cooked rice, a familiar staple served across regional Indian meals.', preparation: 'Cooked weight estimate; rice variety and water absorption change values.',
    image: photo('photo-1512621776951-a57141f2eefd'), imageAlt: 'A balanced meal with rice and vegetables',
  }),
  makeFood({
    id: 'dal-tadka', name: 'Dal tadka', region: 'North India', categories: ['North Indian', 'Punjabi', 'Healthy Meals'], dietary: 'Vegan', meals: ['Lunch', 'Dinner'], tags: ['lentils', 'high fiber', 'protein'], serving: { label: '1 katori · 200 g', grams: 200 },
    per100: { calories: 116, protein: 6, carbs: 16, fat: 3, fiber: 4 }, ingredients: ['Toor or masoor dal', 'Tomato', 'Onion', 'Cumin', 'Garlic', 'Oil'],
    description: 'Comforting lentils finished with a fragrant cumin, garlic and chilli tempering.', preparation: 'Home-style estimate; dal variety, water and tadka oil change each serving.',
    image: photo('photo-1546833999-b9f581a1996d'), imageAlt: 'A bowl of Indian dal with herbs and spices',
  }),
  makeFood({
    id: 'rajma', name: 'Rajma', region: 'North India', categories: ['North Indian', 'Punjabi', 'Healthy Meals'], dietary: 'Vegan', meals: ['Lunch', 'Dinner'], tags: ['beans', 'high fiber', 'protein'], serving: { label: '1 bowl · 200 g', grams: 200 },
    per100: { calories: 127, protein: 7, carbs: 19, fat: 3, fiber: 6 }, ingredients: ['Kidney beans', 'Tomato', 'Onion', 'Ginger', 'Spices'],
    description: 'Slow-simmered red kidney beans in a warming tomato and spice gravy.', preparation: 'Recipe estimate; bean-to-gravy ratio and cooking oil vary.',
    image: photo('photo-1631452180519-c014fe946bc7'), imageAlt: 'Rajma curry garnished with fresh herbs',
  }),
  makeFood({
    id: 'chole', name: 'Chole masala', region: 'Punjab', categories: ['North Indian', 'Punjabi', 'Healthy Meals'], dietary: 'Vegan', meals: ['Lunch', 'Dinner'], tags: ['chickpeas', 'high fiber', 'protein'], serving: { label: '1 bowl · 200 g', grams: 200 },
    per100: { calories: 165, protein: 8, carbs: 23, fat: 5, fiber: 6 }, ingredients: ['Chickpeas', 'Tomato', 'Onion', 'Ginger', 'Chole masala'],
    description: 'Chickpeas simmered until tender in a tangy, deeply spiced Punjabi gravy.', preparation: 'Home-style estimate; oil and chickpea portion can shift the total.',
    image: photo('photo-1603894584373-5ac82b2ae398'), imageAlt: 'Spiced chickpea curry served in a bowl',
  }),
  makeFood({
    id: 'paneer-butter-masala', name: 'Paneer butter masala', region: 'Punjab', categories: ['North Indian', 'Punjabi'], dietary: 'Vegetarian', meals: ['Lunch', 'Dinner'], tags: ['paneer', 'rich', 'protein'], serving: { label: '1 bowl · 250 g', grams: 250 },
    per100: { calories: 185, protein: 8, carbs: 9, fat: 13, fiber: 2 }, ingredients: ['Paneer', 'Tomato', 'Cream', 'Butter', 'Cashews', 'Spices'],
    description: 'Paneer in a gently sweet, tomato-forward sauce enriched with butter and cream.', preparation: 'Recipe estimate; restaurant portions may contain more cream, butter or oil.',
    image: photo('photo-1565557623262-b51c2513a641'), imageAlt: 'Paneer curry in a rich orange tomato sauce',
  }),
  makeFood({
    id: 'chicken-curry', name: 'Chicken curry', region: 'Across India', categories: ['North Indian'], dietary: 'Non-vegetarian', meals: ['Lunch', 'Dinner'], tags: ['chicken', 'protein'], serving: { label: '1 bowl · 250 g', grams: 250 },
    per100: { calories: 150, protein: 15, carbs: 5, fat: 8, fiber: 1 }, ingredients: ['Chicken', 'Onion', 'Tomato', 'Ginger', 'Garlic', 'Spices'],
    description: 'A homestyle chicken curry with a gently spiced onion and tomato gravy.', preparation: 'Recipe estimate including gravy; cut of chicken and oil amount matter.',
    image: photo('photo-1603894584373-5ac82b2ae398'), imageAlt: 'Chicken curry with herbs and warm Indian spices',
  }),
  makeFood({
    id: 'idli', name: 'Idli', region: 'South India', categories: ['South Indian', 'Healthy Meals'], dietary: 'Vegan', meals: ['Breakfast', 'Evening snacks'], tags: ['fermented', 'steamed', 'gluten-free'], serving: { label: '2 idli · 120 g', grams: 120 }, commonServings: [{ label: '1 idli · 60 g', grams: 60 }, { label: '2 idli · 120 g', grams: 120 }, { label: '100 g', grams: 100 }],
    per100: { calories: 146, protein: 4, carbs: 30, fat: 1, fiber: 2 }, ingredients: ['Parboiled rice', 'Urad dal', 'Fenugreek', 'Salt'],
    description: 'Soft, steamed cakes made from a fermented rice and urad dal batter.', preparation: 'Plain idli estimate; accompaniments are not included.',
    image: photo('photo-1630383249896-424e482df921'), imageAlt: 'Steamed idlis served with chutney',
  }),
  makeFood({
    id: 'dosa', name: 'Plain dosa', region: 'South India', categories: ['South Indian'], dietary: 'Vegan', meals: ['Breakfast', 'Lunch'], tags: ['fermented', 'crisp'], serving: { label: '1 dosa · 120 g', grams: 120 },
    per100: { calories: 168, protein: 4, carbs: 29, fat: 4, fiber: 2 }, ingredients: ['Rice', 'Urad dal', 'Fenugreek', 'Oil'],
    description: 'A thin, golden fermented crepe with crisp edges and a soft centre.', preparation: 'Plain dosa estimate; pan oil and batter ratio vary. Masala filling is not included.',
    image: photo('photo-1630383249896-424e482df921'), imageAlt: 'Golden dosa served with chutney and sambar',
  }),
  makeFood({
    id: 'poha', name: 'Kanda poha', region: 'Maharashtra', categories: ['Maharashtrian', 'Healthy Meals'], dietary: 'Vegan', meals: ['Breakfast', 'Evening snacks'], tags: ['flattened rice', 'peanuts'], serving: { label: '1 bowl · 200 g', grams: 200 },
    per100: { calories: 155, protein: 4, carbs: 26, fat: 4, fiber: 2 }, ingredients: ['Flattened rice', 'Onion', 'Peanuts', 'Mustard seed', 'Curry leaves'],
    description: 'Flattened rice tossed with onion, curry leaves, mustard and a little peanut.', preparation: 'Home-style estimate; peanut and oil quantities make a difference.',
    image: photo('photo-1504674900247-0877df9cc836'), imageAlt: 'A bowl of poha garnished with herbs and peanuts',
  }),
  makeFood({
    id: 'upma', name: 'Vegetable upma', region: 'South India', categories: ['South Indian', 'Healthy Meals'], dietary: 'Vegan', meals: ['Breakfast'], tags: ['semolina', 'breakfast'], serving: { label: '1 bowl · 200 g', grams: 200 },
    per100: { calories: 160, protein: 4, carbs: 25, fat: 5, fiber: 2 }, ingredients: ['Semolina', 'Mixed vegetables', 'Mustard seed', 'Curry leaves', 'Oil'],
    description: 'A savoury semolina porridge gently cooked with vegetables and spices.', preparation: 'Recipe estimate; semolina quantity and cooking fat vary.',
    image: photo('photo-1512621776951-a57141f2eefd'), imageAlt: 'A bowl of warm Indian breakfast with vegetables',
  }),
  makeFood({
    id: 'veg-biryani', name: 'Vegetable biryani', region: 'Hyderabad', categories: ['North Indian'], dietary: 'Vegetarian', meals: ['Lunch', 'Dinner'], tags: ['rice', 'one-pot'], serving: { label: '1 plate · 300 g', grams: 300 },
    per100: { calories: 165, protein: 4, carbs: 25, fat: 5, fiber: 2 }, ingredients: ['Basmati rice', 'Mixed vegetables', 'Yogurt', 'Whole spices', 'Oil'],
    description: 'Fragrant basmati rice layered with seasonal vegetables and whole spices.', preparation: 'Recipe estimate; rice-to-vegetable ratio and oil/ghee vary widely.',
    image: photo('photo-1565557623262-b51c2513a641'), imageAlt: 'A plate of fragrant biryani with herbs',
  }),
  makeFood({
    id: 'samosa', name: 'Vegetable samosa', region: 'Across India', categories: ['Street Food'], dietary: 'Vegan', meals: ['Evening snacks'], tags: ['fried', 'potato'], serving: { label: '1 piece · 90 g', grams: 90 },
    per100: { calories: 262, protein: 5, carbs: 31, fat: 13, fiber: 3 }, ingredients: ['Wheat flour', 'Potato', 'Peas', 'Spices', 'Oil'],
    description: 'Crisp pastry filled with spiced potato and peas, a much-loved teatime snack.', preparation: 'Fried samosa estimate; size and oil absorption vary.',
    image: photo('photo-1601050690597-df0568f70950'), imageAlt: 'Crisp golden samosas with chutney',
  }),
  makeFood({
    id: 'pav-bhaji', name: 'Pav bhaji', region: 'Mumbai', categories: ['Maharashtrian', 'Street Food'], dietary: 'Vegetarian', meals: ['Lunch', 'Evening snacks'], tags: ['street food', 'vegetables'], serving: { label: '1 plate · 300 g', grams: 300 },
    per100: { calories: 145, protein: 4, carbs: 20, fat: 6, fiber: 3 }, ingredients: ['Potato', 'Tomato', 'Peas', 'Cauliflower', 'Pav bread', 'Butter'],
    description: 'A buttery mash of vegetables and spices served with toasted pav.', preparation: 'Typical street-style estimate; butter and bread portions vary substantially.',
    image: photo('photo-1547592180-85f173990554'), imageAlt: 'Mumbai-style pav bhaji with toasted bread',
  }),
  makeFood({
    id: 'pani-puri', name: 'Pani puri', region: 'Across India', categories: ['Street Food'], dietary: 'Vegan', meals: ['Evening snacks'], tags: ['street food', 'tangy'], serving: { label: '6 pieces · 180 g', grams: 180 },
    per100: { calories: 165, protein: 4, carbs: 26, fat: 5, fiber: 3 }, ingredients: ['Semolina puri', 'Potato', 'Chickpeas', 'Tamarind', 'Mint water'],
    description: 'Crisp puris filled with potato, chickpeas and tangy spiced water.', preparation: 'Six-piece recipe estimate; puri size, filling and sweet chutney affect totals.',
    image: photo('photo-1504674900247-0877df9cc836'), imageAlt: 'Colourful Indian street-food snacks arranged on a plate',
  }),
  makeFood({
    id: 'gulab-jamun', name: 'Gulab jamun', region: 'Across India', categories: ['Indian Sweets'], dietary: 'Vegetarian', meals: ['Evening snacks'], tags: ['sweet', 'dessert'], serving: { label: '1 piece · 50 g', grams: 50 },
    per100: { calories: 350, protein: 5, carbs: 55, fat: 12, fiber: 1 }, ingredients: ['Milk solids', 'Flour', 'Sugar syrup', 'Cardamom'],
    description: 'A soft milk-solid dumpling gently soaked in cardamom-scented syrup.', preparation: 'One medium piece estimate; size and syrup absorption differ.',
    image: photo('photo-1571115177098-24ec42ed204d'), imageAlt: 'Indian syrup-soaked dessert garnished with pistachio',
  }),
  makeFood({
    id: 'jalebi', name: 'Jalebi', region: 'Across India', categories: ['Indian Sweets'], dietary: 'Vegetarian', meals: ['Breakfast', 'Evening snacks'], tags: ['sweet', 'dessert'], serving: { label: '1 portion · 50 g', grams: 50 },
    per100: { calories: 430, protein: 3, carbs: 75, fat: 13, fiber: 1 }, ingredients: ['Flour', 'Yogurt', 'Sugar syrup', 'Saffron'],
    description: 'Crisp, coiled batter fried and dipped in fragrant sugar syrup.', preparation: 'Small portion estimate; size and syrup uptake make values vary.',
    image: photo('photo-1578985545062-69928b1d9587'), imageAlt: 'A plate of golden Indian sweets',
  }),
  makeFood({
    id: 'dhokla', name: 'Khaman dhokla', region: 'Gujarat', categories: ['Gujarati', 'Healthy Meals'], dietary: 'Vegan', meals: ['Breakfast', 'Evening snacks'], tags: ['steamed', 'fermented'], serving: { label: '2 pieces · 120 g', grams: 120 },
    per100: { calories: 160, protein: 7, carbs: 25, fat: 3, fiber: 3 }, ingredients: ['Chickpea flour', 'Lemon', 'Green chilli', 'Mustard seed', 'Curry leaves'],
    description: 'A tender, savoury steamed chickpea cake finished with a light tempering.', preparation: 'Recipe estimate; tempering oil and sugar in the batter vary.',
    image: photo('photo-1547592180-85f173990554'), imageAlt: 'Soft steamed dhokla garnished with herbs',
  }),
  makeFood({
    id: 'vada-pav', name: 'Vada pav', region: 'Maharashtra', categories: ['Maharashtrian', 'Street Food'], dietary: 'Vegan', meals: ['Lunch', 'Evening snacks'], tags: ['street food', 'potato'], serving: { label: '1 piece · 180 g', grams: 180 },
    per100: { calories: 230, protein: 5, carbs: 34, fat: 8, fiber: 3 }, ingredients: ['Potato', 'Pav bread', 'Chickpea flour', 'Chutneys', 'Spices'],
    description: 'Mumbai’s much-loved spiced potato fritter tucked into a soft pav with chutneys.', preparation: 'One street-style serving estimate; bun size and frying oil vary.',
    image: photo('photo-1601050690597-df0568f70950'), imageAlt: 'Mumbai street food with a fried potato filling in bread',
  }),
  makeFood({
    id: 'rasgulla', name: 'Rasgulla', region: 'Bengal', categories: ['Bengali', 'Indian Sweets'], dietary: 'Vegetarian', meals: ['Evening snacks'], tags: ['sweet', 'dessert'], serving: { label: '1 piece · 60 g', grams: 60 },
    per100: { calories: 180, protein: 4, carbs: 38, fat: 1, fiber: 0 }, ingredients: ['Chenna', 'Sugar', 'Cardamom', 'Water'],
    description: 'A delicate chenna dumpling simmered until spongy in light sugar syrup.', preparation: 'One piece estimate; size and syrup concentration vary.',
    image: photo('photo-1571115177098-24ec42ed204d'), imageAlt: 'Soft Bengali syrup dessert served in a small bowl',
  }),
  makeFood({
    id: 'dal-baati', name: 'Dal baati', region: 'Rajasthan', categories: ['Rajasthani'], dietary: 'Vegetarian', meals: ['Lunch', 'Dinner'], tags: ['wheat', 'traditional'], serving: { label: '1 plate · 300 g', grams: 300 },
    per100: { calories: 210, protein: 8, carbs: 30, fat: 7, fiber: 5 }, ingredients: ['Wheat flour', 'Mixed lentils', 'Ghee', 'Spices'],
    description: 'Crumbly baked baati served with spiced lentils, a celebratory Rajasthani classic.', preparation: 'Combined plate estimate; baati count and ghee change energy considerably.',
    image: photo('photo-1546833999-b9f581a1996d'), imageAlt: 'Traditional lentil meal with baked wheat baati',
  }),
  makeFood({
    id: 'moong-khichdi', name: 'Moong dal khichdi', region: 'Across India', categories: ['Healthy Meals', 'Gujarati'], dietary: 'Vegan', meals: ['Lunch', 'Dinner'], tags: ['one-pot', 'comfort food', 'high fiber'], serving: { label: '1 bowl · 250 g', grams: 250 },
    per100: { calories: 110, protein: 4, carbs: 19, fat: 2, fiber: 3 }, ingredients: ['Rice', 'Moong dal', 'Turmeric', 'Cumin', 'Ginger'],
    description: 'A soft, soothing one-pot combination of rice and split mung lentils.', preparation: 'Simple recipe estimate; ghee or vegetables are not included.',
    image: photo('photo-1512621776951-a57141f2eefd'), imageAlt: 'A nourishing bowl of lentils, rice and vegetables',
  }),
  makeFood({
    id: 'sambar', name: 'Sambar', region: 'South India', categories: ['South Indian', 'Healthy Meals'], dietary: 'Vegan', meals: ['Breakfast', 'Lunch', 'Dinner'], tags: ['lentils', 'vegetables', 'high fiber'], serving: { label: '1 katori · 200 g', grams: 200 },
    per100: { calories: 72, protein: 3, carbs: 11, fat: 2, fiber: 3 }, ingredients: ['Toor dal', 'Tamarind', 'Mixed vegetables', 'Sambar powder'],
    description: 'Tamarind-bright lentil stew with vegetables and a toasted spice blend.', preparation: 'Recipe estimate; dal thickness and tempering oil vary.',
    image: photo('photo-1546833999-b9f581a1996d'), imageAlt: 'A bowl of South Indian lentil stew',
  }),
  makeFood({
    id: 'mango-lassi', name: 'Mango lassi', region: 'Punjab', categories: ['North Indian', 'Punjabi'], dietary: 'Vegetarian', meals: ['Breakfast', 'Lunch'], tags: ['yogurt', 'mango', 'drink'], serving: { label: '1 glass · 250 ml', grams: 250 }, commonServings: [{ label: '1 glass · 250 ml', grams: 250 }, { label: 'small glass · 180 ml', grams: 180 }, { label: '100 g', grams: 100 }],
    per100: { calories: 92, protein: 3.5, carbs: 14, fat: 2.5, fiber: 0.5 }, ingredients: ['Yogurt', 'Mango', 'Water or milk', 'Sugar (optional)', 'Cardamom'],
    description: 'A cool, creamy yogurt drink blended with ripe mango and a hint of cardamom.', preparation: 'Recipe estimate; yogurt fat, mango ripeness, added milk and sugar change the values.',
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mango-Lassi.jpg?width=900', imageAlt: 'Mango lassi served in a glass', imageCredit: 'Kaethe17', imageCreditUrl: 'https://commons.wikimedia.org/wiki/File:Mango-Lassi.jpg', imageLicenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  }),
  makeFood({
    id: 'fish-curry', name: 'Bengali fish curry', region: 'Bengal', categories: ['Bengali'], dietary: 'Non-vegetarian', meals: ['Lunch', 'Dinner'], tags: ['fish', 'protein'], serving: { label: '1 bowl · 220 g', grams: 220 },
    per100: { calories: 135, protein: 13, carbs: 4, fat: 7, fiber: 1 }, ingredients: ['Freshwater fish', 'Mustard oil', 'Tomato', 'Turmeric', 'Nigella seed'],
    description: 'A mustard-scented Bengali fish curry with a light, turmeric-rich gravy.', preparation: 'Recipe estimate; fish variety, cut and oil change the values.',
    image: photo('photo-1565557623262-b51c2513a641'), imageAlt: 'Fish curry with a mustard-coloured sauce and herbs',
  }),
];

export const foodCategories = [
  { name: 'North Indian', descriptor: 'Slow-simmered favourites', image: photo('photo-1631452180519-c014fe946bc7', 600), imageAlt: 'North Indian curry and rice' },
  { name: 'South Indian', descriptor: 'Fermented, steamed, soulful', image: photo('photo-1630383249896-424e482df921', 600), imageAlt: 'South Indian dosa with chutney' },
  { name: 'Bengali', descriptor: 'Mustard, fish & sweetness', image: photo('photo-1565557623262-b51c2513a641', 600), imageAlt: 'Bengali-inspired curry' },
  { name: 'Gujarati', descriptor: 'Bright, balanced plates', image: photo('photo-1547592180-85f173990554', 600), imageAlt: 'Gujarati savoury snacks' },
  { name: 'Maharashtrian', descriptor: 'Street-side and home-style', image: photo('photo-1504674900247-0877df9cc836', 600), imageAlt: 'A colorful Maharashtrian meal' },
  { name: 'Punjabi', descriptor: 'Generous, warming classics', image: photo('photo-1603894584373-5ac82b2ae398', 600), imageAlt: 'Punjabi chickpea curry' },
  { name: 'Rajasthani', descriptor: 'Desert kitchens, deep flavour', image: photo('photo-1546833999-b9f581a1996d', 600), imageAlt: 'Rajasthani lentils and bread' },
  { name: 'Street Food', descriptor: 'A little bite of the city', image: photo('photo-1601050690597-df0568f70950', 600), imageAlt: 'Crisp Indian street food' },
  { name: 'Indian Sweets', descriptor: 'Small joys, richly made', image: photo('photo-1571115177098-24ec42ed204d', 600), imageAlt: 'Traditional Indian sweets' },
  { name: 'Healthy Meals', descriptor: 'Everyday food, in balance', image: photo('photo-1512621776951-a57141f2eefd', 600), imageAlt: 'A balanced meal with vegetables' },
];

export const recipes: Recipe[] = [
  {
    id: 'lemon-poha', name: 'Lemon & peanut poha', region: 'Maharashtra', dietary: 'Vegan', meal: 'Breakfast', minutes: 20, serves: 2,
    nutrition: { calories: 310, protein: 8, carbs: 48, fat: 10, fiber: 4 }, image: photo('photo-1504674900247-0877df9cc836'), imageAlt: 'A bright bowl of poha with lemon and herbs',
    ingredients: ['2 cups thick poha', '1 small onion, diced', '2 tbsp roasted peanuts', '½ tsp mustard seeds', 'Curry leaves', 'Lemon and coriander'],
    instructions: ['Rinse poha briefly and let it soften in a sieve.', 'Temper mustard seeds and curry leaves in a little oil; soften the onion.', 'Fold in poha, turmeric and salt. Warm through, then finish with lemon, peanuts and coriander.'],
    note: 'Nutrition is a recipe estimate per serving; oil and peanut amounts are the main variables.',
  },
  {
    id: 'masoor-dal', name: 'Everyday masoor dal', region: 'North India', dietary: 'Vegan', meal: 'Dinner', minutes: 30, serves: 3,
    nutrition: { calories: 225, protein: 14, carbs: 32, fat: 5, fiber: 9 }, image: photo('photo-1546833999-b9f581a1996d'), imageAlt: 'A bowl of red lentil dal with coriander',
    ingredients: ['1 cup red lentils', '1 tomato, chopped', '½ onion, chopped', 'Cumin and turmeric', 'Garlic and ginger', 'Fresh coriander'],
    instructions: ['Rinse the lentils and simmer with turmeric until soft.', 'Cook onion, tomato, ginger and garlic with cumin until fragrant.', 'Stir the tempering into the lentils, season and finish with coriander.'],
    note: 'Approximate values per bowl; consistency and tempering oil change the numbers.',
  },
  {
    id: 'chana-salad', name: 'Chana, cucumber & lime', region: 'Across India', dietary: 'Vegan', meal: 'Lunch', minutes: 15, serves: 2,
    nutrition: { calories: 285, protein: 13, carbs: 43, fat: 7, fiber: 11 }, image: photo('photo-1547592180-85f173990554'), imageAlt: 'A fresh chickpea and cucumber salad',
    ingredients: ['1½ cups cooked chickpeas', '½ cucumber, diced', '1 tomato, diced', 'Lime juice', 'Roasted cumin', 'Mint and coriander'],
    instructions: ['Combine chickpeas, cucumber and tomato in a bowl.', 'Season with lime, roasted cumin and salt.', 'Scatter over chopped mint and coriander; serve cool or at room temperature.'],
    note: 'Values depend on chickpea portion and any optional dressing.',
  },
  {
    id: 'vegetable-upma', name: 'Garden vegetable upma', region: 'South India', dietary: 'Vegan', meal: 'Breakfast', minutes: 25, serves: 2,
    nutrition: { calories: 320, protein: 8, carbs: 48, fat: 10, fiber: 5 }, image: photo('photo-1512621776951-a57141f2eefd'), imageAlt: 'A warm bowl of semolina with vegetables',
    ingredients: ['1 cup semolina', '1 cup mixed vegetables', 'Mustard seeds and curry leaves', 'Ginger', 'Lemon', 'Coriander'],
    instructions: ['Dry-toast semolina over low heat until aromatic and set aside.', 'Temper mustard seeds, curry leaves and ginger; soften the vegetables.', 'Add water, bring to a simmer, then stir in semolina until fluffy. Finish with lemon.'],
    note: 'Estimated per serving; semolina and oil portions determine the final values.',
  },
  {
    id: 'paneer-bhurji', name: 'Tomato paneer bhurji', region: 'Punjab', dietary: 'Vegetarian', meal: 'Dinner', minutes: 20, serves: 2,
    nutrition: { calories: 340, protein: 20, carbs: 14, fat: 23, fiber: 3 }, image: photo('photo-1565557623262-b51c2513a641'), imageAlt: 'Paneer cooked with tomato, chilli and coriander',
    ingredients: ['200 g paneer, crumbled', '1 tomato, diced', '½ onion, diced', 'Ginger and green chilli', 'Cumin and turmeric', 'Fresh coriander'],
    instructions: ['Soften onion, ginger and green chilli in a pan with a little oil.', 'Add tomato, cumin and turmeric; cook until jammy.', 'Fold in crumbled paneer, warm through and finish with coriander.'],
    note: 'Estimate per serving; paneer fat content and cooking oil vary by brand and recipe.',
  },
  {
    id: 'moong-khichdi', name: 'One-pot moong khichdi', region: 'Across India', dietary: 'Vegan', meal: 'Dinner', minutes: 35, serves: 3,
    nutrition: { calories: 295, protein: 12, carbs: 52, fat: 4, fiber: 6 }, image: photo('photo-1512621776951-a57141f2eefd'), imageAlt: 'A comforting bowl of rice and lentils',
    ingredients: ['¾ cup rice', '½ cup split moong dal', '½ tsp turmeric', 'Cumin seeds', 'Ginger', 'Seasonal vegetables (optional)'],
    instructions: ['Rinse rice and dal together until the water runs clear.', 'Warm cumin and ginger in a little oil; add turmeric, rice, dal and water.', 'Cover and simmer until soft and creamy, adding water for a looser texture.'],
    note: 'Recipe estimate per bowl; ghee and added vegetables are not included.',
  },
];

export const nutritionSource = {
  title: 'Indian Food Composition Tables 2017',
  organization: 'ICMR–National Institute of Nutrition',
  url: 'https://www.nin.res.in/ebooks/IFCT2017.pdf',
  caveat: 'IFCT 2017 reports analytical values for raw ingredients, not finished home recipes. Composite dish values here are illustrative, unverified estimates for this demo, not official IFCT values or lab-tested nutrition; actual nutrition changes with portion size, oil, ghee, brand and preparation.',
};