import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Flame,
  Leaf,
  Menu,
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import {
  foodCategories,
  foodDatabase,
  nutritionSource,
  recipes,
  type Food,
  type MealName,
  type Nutrients,
  type Recipe,
  type ServingOption,
} from './data/indianFoods';
import {
  createEntry,
  formatNumber,
  nutritionFor,
  totalNutrition,
  type MealEntry,
} from './utils/nutrition';
import PhotoClassifier from './components/PhotoClassifier';

const mealNames: MealName[] = ['Breakfast', 'Lunch', 'Evening snacks', 'Dinner'];
const filterNames = ['All foods', 'Vegetarian', 'Non-vegetarian', 'Vegan', 'High protein', 'Under 300 kcal', 'High fiber', 'Desserts'];
const meals = new Map(foodDatabase.map((food) => [food.id, food]));
const emptyPlan = (): Record<MealName, MealEntry[]> => ({
  Breakfast: [],
  Lunch: [],
  'Evening snacks': [],
  Dinner: [],
});

function readPlanner(): { plan: Record<MealName, MealEntry[]>; target: number } {
  const fallback = { plan: emptyPlan(), target: 2000 };
  try {
    const stored = localStorage.getItem('aahar-planner-v1');
    if (!stored) return fallback;
    const parsed = JSON.parse(stored) as { plan?: Record<MealName, MealEntry[]>; target?: number };
    const plan = emptyPlan();
    for (const meal of mealNames) {
      const entries = parsed.plan?.[meal];
      plan[meal] = Array.isArray(entries)
        ? entries.filter((entry) => meals.has(entry.foodId) && Number.isFinite(entry.grams) && Number.isFinite(entry.quantity))
        : [];
    }
    return {
      plan,
      target: Number.isFinite(parsed.target) && (parsed.target ?? 0) > 0 ? parsed.target! : 2000,
    };
  } catch {
    return fallback;
  }
}

function scrollToSection(id: string, reducedMotion: boolean) {
  document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
}

function NutritionBars({ nutrition }: { nutrition: Nutrients }) {
  const rows = [
    { key: 'protein', name: 'Protein', grams: nutrition.protein, reference: 30, color: 'sage' },
    { key: 'carbs', name: 'Carbohydrates', grams: nutrition.carbs, reference: 60, color: 'terracotta' },
    { key: 'fat', name: 'Fat', grams: nutrition.fat, reference: 20, color: 'olive' },
    { key: 'fiber', name: 'Fiber', grams: nutrition.fiber, reference: 10, color: 'gold' },
  ];
  return (
    <div className="nutrition-bars" aria-label="Macronutrients for this serving">
      {rows.map((row) => (
        <div className="nutrition-bar-row" key={row.key}>
          <div className="nutrition-bar-label"><span>{row.name}</span><b>{formatNumber(row.grams)} g</b></div>
          <div className="nutrition-track"><span className={`nutrition-fill ${row.color}`} style={{ width: `${Math.min(100, (row.grams / row.reference) * 100)}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

function App() {
  const reducedMotion = useReducedMotion();
  const initialPlanner = useMemo(readPlanner, []);
  const [planner, setPlanner] = useState(initialPlanner.plan);
  const [dailyTarget, setDailyTarget] = useState(initialPlanner.target);
  const [notice, setNotice] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroSearch, setHeroSearch] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All foods');
  const [activeCategory, setActiveCategory] = useState('');
  const [mealTypeFilter, setMealTypeFilter] = useState('All meals');
  const [openFoodId, setOpenFoodId] = useState<string | null>(null);
  const [openRecipeId, setOpenRecipeId] = useState<string | null>(null);
  const [selectedServing, setSelectedServing] = useState<ServingOption | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<MealName>('Lunch');
  const [calculatorFoodId, setCalculatorFoodId] = useState(foodDatabase[0].id);
  const [calculatorServing, setCalculatorServing] = useState(foodDatabase[0].serving);
  const [calculatorEntries, setCalculatorEntries] = useState<MealEntry[]>([]);
  const [planSelections, setPlanSelections] = useState<Record<MealName, string>>({
    Breakfast: foodDatabase.find((food) => food.meals.includes('Breakfast'))!.id,
    Lunch: foodDatabase.find((food) => food.meals.includes('Lunch'))!.id,
    'Evening snacks': foodDatabase.find((food) => food.meals.includes('Evening snacks'))!.id,
    Dinner: foodDatabase.find((food) => food.meals.includes('Dinner'))!.id,
  });
  const [comparisonIds, setComparisonIds] = useState(['roti', 'steamed-rice', 'idli']);
  const [recipeRegion, setRecipeRegion] = useState('All regions');
  const [recipeDiet, setRecipeDiet] = useState('Any');
  const [recipeMeal, setRecipeMeal] = useState('All meals');
  const [recipeCalories, setRecipeCalories] = useState('Any calories');
  const [suggestedRecipeId, setSuggestedRecipeId] = useState('');
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    localStorage.setItem('aahar-planner-v1', JSON.stringify({ plan: planner, target: dailyTarget }));
  }, [planner, dailyTarget]);

  useEffect(() => {
    if (!openFoodId && !openRecipeId) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenFoodId(null);
        setOpenRecipeId(null);
        return;
      }
      if (event.key === 'Tab') {
        const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
        const focusable = dialog?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [openFoodId, openRecipeId]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const filteredFoods = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    return foodDatabase.filter((food) => {
      const searchable = [food.name, food.region, food.description, ...food.ingredients, ...food.tags, ...food.categories].join(' ').toLocaleLowerCase();
      if (query && !searchable.includes(query)) return false;
      if (activeCategory && !food.categories.includes(activeCategory)) return false;
      if (mealTypeFilter !== 'All meals' && !food.meals.includes(mealTypeFilter as MealName)) return false;
      const servingNutrition = nutritionFor(food, food.serving.grams);
      if (activeFilter === 'Vegetarian' && food.dietary === 'Non-vegetarian') return false;
      if (activeFilter === 'Non-vegetarian' && food.dietary !== 'Non-vegetarian') return false;
      if (activeFilter === 'Vegan' && food.dietary !== 'Vegan') return false;
      if (activeFilter === 'High protein' && servingNutrition.protein < 10) return false;
      if (activeFilter === 'Under 300 kcal' && servingNutrition.calories >= 300) return false;
      if (activeFilter === 'High fiber' && servingNutrition.fiber < 5) return false;
      if (activeFilter === 'Desserts' && !food.tags.includes('dessert')) return false;
      return true;
    });
  }, [activeCategory, activeFilter, mealTypeFilter, searchQuery]);

  const filteredRecipes = useMemo(() => recipes.filter((recipe) => {
    if (recipeRegion !== 'All regions' && recipe.region !== recipeRegion) return false;
    if (recipeDiet !== 'Any' && recipe.dietary !== recipeDiet) return false;
    if (recipeMeal !== 'All meals' && recipe.meal !== recipeMeal) return false;
    if (recipeCalories === 'Under 300 kcal' && recipe.nutrition.calories >= 300) return false;
    if (recipeCalories === 'Under 400 kcal' && recipe.nutrition.calories >= 400) return false;
    return true;
  }), [recipeCalories, recipeDiet, recipeMeal, recipeRegion]);

  const allPlanEntries = mealNames.flatMap((meal) => planner[meal]);
  const plannerTotals = totalNutrition(allPlanEntries, foodDatabase);
  const calculatorTotals = totalNutrition(calculatorEntries, foodDatabase);
  const selectedFood = openFoodId ? meals.get(openFoodId) : undefined;
  const selectedRecipe = openRecipeId ? recipes.find((recipe) => recipe.id === openRecipeId) : undefined;
  const comparisonFoods = comparisonIds.map((id) => foodDatabase.find((food) => food.id === id));
  const plannedMealCount = mealNames.filter((meal) => planner[meal].length > 0).length;

  const openFood = (food: Food) => {
    setOpenRecipeId(null);
    setOpenFoodId(food.id);
    setSelectedServing(food.serving);
    setSelectedMeal('Lunch');
  };

  const openRecipe = (recipe: Recipe) => {
    setOpenFoodId(null);
    setOpenRecipeId(recipe.id);
  };

  const addFoodToPlanner = (food: Food, meal: MealName, serving = food.serving) => {
    const entry = { ...createEntry(food), grams: serving.grams, servingLabel: serving.label };
    setPlanner((current) => ({ ...current, [meal]: [...current[meal], entry] }));
    setNotice(`${food.name} added to ${meal.toLowerCase()}`);
  };

  const handleHeroSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearchQuery(heroSearch);
    setActiveCategory('');
    scrollToSection('foods', Boolean(reducedMotion));
  };

  const setFoodCategory = (category: string) => {
    setActiveCategory(category);
    setActiveFilter('All foods');
    setSearchQuery('');
    scrollToSection('foods', Boolean(reducedMotion));
  };

  const setCalculatorFood = (foodId: string) => {
    setCalculatorFoodId(foodId);
    const food = meals.get(foodId);
    if (food) setCalculatorServing(food.serving);
  };

  const addCalculatorFood = () => {
    const food = meals.get(calculatorFoodId);
    if (!food) return;
    setCalculatorEntries((entries) => [...entries, { ...createEntry(food), grams: calculatorServing.grams, servingLabel: calculatorServing.label }]);
    setNotice(`${food.name} added to your calorie tally`);
  };

  const addPlateToPlanner = () => {
    if (!calculatorEntries.length) {
      setMobileMenuOpen(false);
      scrollToSection('planner', Boolean(reducedMotion));
      setNotice('Add foods to your plate first');
      return;
    }
    const batchId = Date.now();
    const entries = calculatorEntries.map((entry, index) => ({
      ...entry,
      id: `${entry.id}-plan-${batchId}-${index}`,
    }));
    setPlanner((current) => ({ ...current, Lunch: [...current.Lunch, ...entries] }));
    setNotice('Your plate was added to lunch');
    setMobileMenuOpen(false);
    scrollToSection('planner', Boolean(reducedMotion));
  };

  const addSelectedPlanFood = (meal: MealName) => {
    const food = meals.get(planSelections[meal]);
    if (food) addFoodToPlanner(food, meal);
  };

  const updatePlannerEntry = (meal: MealName, entryId: string, update: Partial<MealEntry>) => {
    setPlanner((current) => ({
      ...current,
      [meal]: current[meal].map((entry) => entry.id === entryId ? { ...entry, ...update } : entry),
    }));
  };

  const setSuggestion = () => {
    const options = filteredRecipes.length ? filteredRecipes : recipes;
    const choices = options.filter((recipe) => recipe.id !== suggestedRecipeId);
    const pick = choices[Math.floor(Math.random() * Math.max(choices.length, 1))] ?? options[0];
    if (pick) setSuggestedRecipeId(pick.id);
  };

  const scroll = (id: string) => {
    setMobileMenuOpen(false);
    scrollToSection(id, Boolean(reducedMotion));
  };

  const suggestedRecipe = recipes.find((recipe) => recipe.id === suggestedRecipeId);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Aahar home">
          <span className="brand-mark"><Leaf size={17} strokeWidth={1.8} /></span>
          <span className="brand-word">aahar<span className="brand-period">.</span><small>FOOD, WITH CONTEXT</small></span>
        </a>
        <button className="mobile-menu-toggle" type="button" aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>
          {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          <a href="#foods" onClick={() => setMobileMenuOpen(false)}>Explore foods</a>
          <a href="#photo-ai" onClick={() => setMobileMenuOpen(false)}>Photo recognition</a>
          <a href="#planner" onClick={() => setMobileMenuOpen(false)}>Meal planner</a>
          <a href="#recipes" onClick={() => setMobileMenuOpen(false)}>Recipes</a>
          <a href="#about" onClick={() => setMobileMenuOpen(false)}>Our approach</a>
        </nav>
        <button className="header-cta" type="button" onClick={() => scroll('calculator')}>Build a plate <ArrowRight size={15} /></button>
      </header>

      <main id="main">
        <section className="hero section-wrap" id="top">
          <motion.div className="hero-copy" initial={reducedMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.65 }}>
            <p className="eyebrow"><span className="eyebrow-rule" /> A little more know-how, a lot more joy</p>
            <h1>Know what you eat.<br /><em>Love what you eat.</em></h1>
            <p className="hero-intro">From your everyday dal and roti to the dishes you grew up with — find the story and nourishment behind every plate.</p>
            <form className="hero-search" onSubmit={handleHeroSubmit} role="search">
              <Search size={19} aria-hidden="true" />
              <label className="sr-only" htmlFor="hero-food-search">Search Indian foods</label>
              <input id="hero-food-search" value={heroSearch} onChange={(event) => setHeroSearch(event.target.value)} placeholder="Search a dish, ingredient, or region" />
              <button type="submit" aria-label="Search foods"><ArrowRight size={19} /></button>
            </form>
            <div className="hero-actions">
              <button className="button button-dark" type="button" onClick={() => scroll('foods')}>Explore foods <ArrowDownRight size={16} /></button>
              <button className="button button-text" type="button" onClick={() => scroll('calculator')}>Calculate a meal <ArrowRight size={16} /></button>
            </div>
            <div className="hero-proof"><span className="proof-icons"><Leaf size={14} /><Utensils size={14} /><BookOpen size={14} /></span><span>Made for real Indian plates, not perfect ones.</span></div>
          </motion.div>
          <motion.div className="hero-visual" initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reducedMotion ? 0 : 0.8, delay: reducedMotion ? 0 : 0.12 }}>
            <img src="https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1400&q=88" alt="A generous Indian meal with richly spiced curry, rice and herbs" fetchPriority="high" />
            <div className="hero-image-caption"><span>ON THE TABLE</span><strong>Everyday comfort,<br />beautifully understood.</strong></div>
            <div className="hero-nutrition-note"><span className="note-icon"><Flame size={17} /></span><span><b>One serving</b><small>Dal tadka · recipe estimate</small></span><strong>232 <small>kcal</small></strong></div>
            <span className="hero-stamp">A plate<br />of India</span>
          </motion.div>
        </section>

        <section className="intro-strip" aria-label="Aahar principles">
          <div><span className="strip-number">01</span><p>Food is more than a number.</p></div>
          <div><span className="strip-number">02</span><p>Recipes have room to vary.</p></div>
          <div><span className="strip-number">03</span><p>Your plate. Your way.</p></div>
        </section>

        <PhotoClassifier />

        <section className="section-wrap category-section" id="categories">
          <div className="section-heading heading-inline">
            <div><p className="eyebrow">A country on a plate</p><h2>Find your kind<br className="mobile-break" /> of <em>comfort.</em></h2></div>
            <p className="section-intro">Every region brings its own rhythm to the table. Take a little tour, one plate at a time.</p>
          </div>
          <div className="category-grid">
            {foodCategories.map((category, index) => (
              <motion.button key={category.name} className="category-card" type="button" onClick={() => setFoodCategory(category.name)} initial={reducedMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reducedMotion ? 0 : 0.4, delay: reducedMotion ? 0 : (index % 5) * 0.035 }}>
                <span className="category-image"><img src={category.image} alt={category.imageAlt} loading="lazy" /><span className="category-arrow"><ArrowDownRight size={15} /></span></span>
                <span className="category-name">{category.name}</span><span className="category-description">{category.descriptor}</span>
              </motion.button>
            ))}
          </div>
        </section>

        <section className="food-section" id="foods">
          <div className="section-wrap">
            <div className="section-heading heading-inline food-heading">
              <div><p className="eyebrow">The everyday, made discoverable</p><h2>A good place<br className="mobile-break" /> to <em>begin.</em></h2></div>
              <p className="section-intro">Browse a growing guide to beloved Indian foods. Nutrition is shown as a helpful estimate, never a verdict.</p>
            </div>
            <div className="food-tools">
              <label className="food-search"><Search size={17} /><span className="sr-only">Search the food guide</span><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Try ‘dal’, ‘peanuts’ or ‘Bengali’" /></label>
              <label className="select-wrap"><span className="sr-only">Filter by meal</span><select value={mealTypeFilter} onChange={(event) => setMealTypeFilter(event.target.value)}><option>All meals</option>{mealNames.map((meal) => <option key={meal}>{meal}</option>)}</select><ChevronDown size={15} /></label>
            </div>
            <div className="filter-row" role="group" aria-label="Filter foods">
              {filterNames.map((filter) => <button key={filter} type="button" className={`filter-chip ${activeFilter === filter ? 'active' : ''}`} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}
              {activeCategory && <button className="filter-chip category-active" type="button" onClick={() => setActiveCategory('')}>{activeCategory}<X size={13} /></button>}
            </div>
            <div className="results-meta"><span>{filteredFoods.length} {filteredFoods.length === 1 ? 'food' : 'foods'} to explore</span><span>Per serving · values rounded</span></div>
            {filteredFoods.length ? (
              <div className="food-grid">
                {filteredFoods.map((food, index) => {
                  const nutrition = nutritionFor(food, food.serving.grams);
                  return (
                    <motion.article className="food-card" key={food.id} initial={reducedMotion ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: reducedMotion ? 0 : 0.36, delay: reducedMotion ? 0 : (index % 4) * 0.035 }}>
                      <button className="food-card-image" type="button" onClick={() => openFood(food)} aria-label={`View nutrition for ${food.name}`}>
                        <img src={food.image} alt={food.imageAlt} loading="lazy" />
                        <span className="food-region">{food.region}</span>
                      </button>
                      <div className="food-card-content">
                        <div className="food-card-title-row"><button className="food-title-button" type="button" onClick={() => openFood(food)}>{food.name}</button><span className="diet-dot" title={food.dietary} aria-label={food.dietary} data-diet={food.dietary} /></div>
                        <div className="food-card-subtitle">{food.serving.label}</div>
                        {food.imageCredit && <span className="image-credit">Photo: <a href={food.imageCreditUrl} target="_blank" rel="noreferrer">{food.imageCredit}</a> · <a href={food.imageLicenseUrl} target="_blank" rel="noreferrer">CC BY-SA 4.0</a></span>}
                        <div className="food-card-nutrition"><strong>{formatNumber(nutrition.calories)} <small>kcal</small></strong><span>P {formatNumber(nutrition.protein)}g</span><span>C {formatNumber(nutrition.carbs)}g</span><span>F {formatNumber(nutrition.fat)}g</span></div>
                        <div className="food-card-actions"><button type="button" className="card-detail-link" onClick={() => openFood(food)}>Nutrition details <ArrowRight size={14} /></button><button type="button" className="quick-add" onClick={() => addFoodToPlanner(food, 'Lunch')} aria-label={`Add ${food.name} to lunch`} title="Quick add to lunch"><Plus size={16} /></button></div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state"><span className="empty-icon"><Search size={20} /></span><h3>No dishes on this plate.</h3><p>Try another name, region or filter — the guide is still growing.</p><button className="button button-outline" type="button" onClick={() => { setSearchQuery(''); setActiveCategory(''); setActiveFilter('All foods'); setMealTypeFilter('All meals'); }}>Clear filters <X size={15} /></button></div>
            )}
            <div className="data-note"><span className="data-note-mark"><BookOpen size={16} /></span><p><strong>A note on the numbers.</strong> Homemade dishes vary with ingredients, oil, ghee, portion size and preparation. These are rounded recipe estimates, not lab-tested values.</p><a href={nutritionSource.url} target="_blank" rel="noreferrer">How we source data <ArrowRight size={14} /></a></div>
          </div>
        </section>

        <section className="section-wrap calculator-section" id="calculator">
          <div className="section-heading heading-inline">
            <div><p className="eyebrow">A plate, your proportions</p><h2>Make the math<br className="mobile-break" /> <em>make sense.</em></h2></div>
            <p className="section-intro">Add a few foods and serving sizes to get an instant estimate. No scoring, just a clearer picture.</p>
          </div>
          <div className="calculator-panel">
            <div className="calculator-main">
              <div className="panel-topline"><span className="panel-icon"><Utensils size={18} /></span><div><h3>Build a plate</h3><p>Pick a food and the portion you actually eat.</p></div></div>
              <div className="calculator-add-row">
                <label className="field-label">Food<select value={calculatorFoodId} onChange={(event) => setCalculatorFood(event.target.value)}>{foodDatabase.map((food) => <option key={food.id} value={food.id}>{food.name}</option>)}</select></label>
                <label className="field-label">Serving<select value={calculatorServing.grams} onChange={(event) => { const food = meals.get(calculatorFoodId); const option = food?.commonServings.find((serving) => serving.grams === Number(event.target.value)); if (option) setCalculatorServing(option); }}>{meals.get(calculatorFoodId)?.commonServings.map((serving) => <option key={`${serving.label}-${serving.grams}`} value={serving.grams}>{serving.label}</option>)}</select></label>
                <button className="button button-dark calculator-add-button" type="button" onClick={addCalculatorFood}><Plus size={16} /> Add food</button>
              </div>
              <div className="calculator-list" aria-live="polite">
                {calculatorEntries.length === 0 ? <div className="calculator-empty"><span><Sparkles size={16} /></span><p>Your plate is waiting. Add your first food above.</p></div> : calculatorEntries.map((entry) => {
                  const food = meals.get(entry.foodId);
                  if (!food) return null;
                  return <div className="calculator-item" key={entry.id}><span className="entry-dot"><Leaf size={13} /></span><div className="calculator-item-name"><strong>{food.name}</strong><small>{entry.servingLabel}</small></div><div className="quantity-control"><button type="button" onClick={() => setCalculatorEntries((items) => items.map((item) => item.id === entry.id ? { ...item, quantity: Math.max(0.25, item.quantity - 0.25) } : item))} aria-label={`Reduce ${food.name} quantity`}><Minus size={13} /></button><span>{entry.quantity.toFixed(entry.quantity % 1 ? 2 : 0)}×</span><button type="button" onClick={() => setCalculatorEntries((items) => items.map((item) => item.id === entry.id ? { ...item, quantity: item.quantity + 0.25 } : item))} aria-label={`Increase ${food.name} quantity`}><Plus size={13} /></button></div><strong className="entry-calories">{formatNumber(nutritionFor(food, entry.grams, entry.quantity).calories)} <small>kcal</small></strong><button className="remove-entry" type="button" aria-label={`Remove ${food.name}`} onClick={() => setCalculatorEntries((items) => items.filter((item) => item.id !== entry.id))}><Trash2 size={15} /></button></div>;
                })}
              </div>
              {calculatorEntries.length > 0 && <button className="clear-link" type="button" onClick={() => setCalculatorEntries([])}>Clear this plate</button>}
            </div>
            <aside className="calculator-summary" aria-live="polite">
              <span className="summary-overline">YOUR PLATE, SO FAR</span>
              <div className="total-calories"><strong>{formatNumber(calculatorTotals.calories)}</strong><span>kcal</span></div>
              <p className="summary-caption">An estimate for the portions you selected.</p>
              <div className="summary-divider" />
              <div className="macro-summary"><span>Protein <b>{formatNumber(calculatorTotals.protein)} g</b></span><span>Carbohydrates <b>{formatNumber(calculatorTotals.carbs)} g</b></span><span>Fat <b>{formatNumber(calculatorTotals.fat)} g</b></span><span>Fiber <b>{formatNumber(calculatorTotals.fiber)} g</b></span></div>
              <button className="summary-plan-link" type="button" onClick={addPlateToPlanner}>{calculatorEntries.length ? 'Add this plate to lunch' : 'View your meal plan'} <ArrowRight size={15} /></button>
            </aside>
          </div>
          <p className="calculator-footnote">Estimates are for general information only; they are not medical or dietary advice.</p>
        </section>

        <section className="planner-section" id="planner">
          <div className="section-wrap">
            <div className="section-heading heading-inline">
              <div><p className="eyebrow">A softer way to plan</p><h2>Today, at your<br className="mobile-break" /> <em>own pace.</em></h2></div>
              <p className="section-intro">Shape a day around the foods you enjoy. Your plan stays on this device, so you can pick up where you left off.</p>
            </div>
            <div className="planner-overview">
              <div className="planner-total-block"><span className="planner-kicker">TODAY'S ESTIMATE</span><div className="planner-total-number">{formatNumber(plannerTotals.calories)} <small>kcal</small></div><span className="planner-total-caption">across {plannedMealCount} {plannedMealCount === 1 ? 'meal' : 'meals'}</span></div>
              <div className="target-block"><div className="target-header"><label htmlFor="daily-target">Your daily calorie target</label><div className="target-input-wrap"><input id="daily-target" type="number" min="800" max="5000" step="50" value={dailyTarget} onChange={(event) => setDailyTarget(Math.min(5000, Math.max(800, Number(event.target.value) || 800)))} /><span>kcal</span></div></div><div className="target-track" role="progressbar" aria-label="Calories toward daily target" aria-valuenow={Math.min(100, Math.round((plannerTotals.calories / dailyTarget) * 100))} aria-valuemin={0} aria-valuemax={100}><motion.span initial={false} animate={{ width: `${Math.min(100, (plannerTotals.calories / dailyTarget) * 100)}%` }} transition={{ duration: reducedMotion ? 0 : 0.45 }} /></div><div className="target-caption"><span>{formatNumber(plannerTotals.calories)} kcal planned</span><span>{formatNumber(Math.max(0, dailyTarget - plannerTotals.calories))} kcal to target</span></div></div>
              <div className="planner-macros"><span>Protein <b>{formatNumber(plannerTotals.protein)}g</b></span><span>Carbs <b>{formatNumber(plannerTotals.carbs)}g</b></span><span>Fat <b>{formatNumber(plannerTotals.fat)}g</b></span></div>
            </div>
            <div className="planner-grid">
              {mealNames.map((meal, index) => {
                const entries = planner[meal];
                const mealTotals = totalNutrition(entries, foodDatabase);
                return (
                  <motion.article className="meal-card" key={meal} initial={reducedMotion ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reducedMotion ? 0 : 0.36, delay: reducedMotion ? 0 : index * 0.06 }}>
                    <div className="meal-card-header"><span className={`meal-number meal-number-${index + 1}`}>0{index + 1}</span><div><h3>{meal}</h3><span>{formatNumber(mealTotals.calories)} kcal · {entries.length} {entries.length === 1 ? 'item' : 'items'}</span></div></div>
                    {entries.length ? <div className="planned-entry-list">{entries.map((entry) => {
                      const food = meals.get(entry.foodId);
                      if (!food) return null;
                      return <div className="planned-entry" key={entry.id}><div className="planned-entry-main"><strong>{food.name}</strong><small>{entry.servingLabel} · {formatNumber(nutritionFor(food, entry.grams, entry.quantity).calories)} kcal</small></div><div className="planned-entry-controls"><button type="button" onClick={() => updatePlannerEntry(meal, entry.id, { quantity: Math.max(0.25, entry.quantity - 0.25) })} aria-label={`Reduce ${food.name} quantity`}><Minus size={12} /></button><span>{entry.quantity.toFixed(entry.quantity % 1 ? 2 : 0)}×</span><button type="button" onClick={() => updatePlannerEntry(meal, entry.id, { quantity: entry.quantity + 0.25 })} aria-label={`Increase ${food.name} quantity`}><Plus size={12} /></button><button className="planned-remove" type="button" onClick={() => setPlanner((current) => ({ ...current, [meal]: current[meal].filter((item) => item.id !== entry.id) }))} aria-label={`Remove ${food.name} from ${meal}`}><X size={13} /></button></div><label className="sr-only" htmlFor={`serving-${entry.id}`}>Serving size for {food.name}</label><select className="planned-serving" id={`serving-${entry.id}`} value={entry.grams} onChange={(event) => { const option = food.commonServings.find((serving) => serving.grams === Number(event.target.value)); if (option) updatePlannerEntry(meal, entry.id, { grams: option.grams, servingLabel: option.label }); }}>{food.commonServings.map((serving) => <option key={`${serving.label}-${serving.grams}`} value={serving.grams}>{serving.label}</option>)}</select></div>;
                    })}</div> : <div className="meal-empty"><span><Leaf size={15} /></span><p>A little space for something good.</p></div>}
                    <div className="meal-add-row"><label className="sr-only" htmlFor={`add-${index}`}>Choose a food for {meal}</label><select id={`add-${index}`} value={planSelections[meal]} onChange={(event) => setPlanSelections((current) => ({ ...current, [meal]: event.target.value }))}>{foodDatabase.map((food) => <option value={food.id} key={food.id}>{food.name}</option>)}</select><button type="button" onClick={() => addSelectedPlanFood(meal)} aria-label={`Add selected food to ${meal}`}><Plus size={17} /></button></div>
                  </motion.article>
                );
              })}
            </div>
            <div className="planner-bottom-note"><span><Check size={15} /></span><p>Saved automatically on this device. Your calorie target is a personal planning input, not a recommendation.</p><button type="button" onClick={() => { setPlanner(emptyPlan()); setNotice('Your meal plan is clear for a fresh start'); }}>Start fresh</button></div>
          </div>
        </section>

        <section className="section-wrap compare-section" id="compare">
          <div className="section-heading heading-inline">
            <div><p className="eyebrow">Curiosity, served simply</p><h2>Two plates.<br className="mobile-break" /> <em>Side by side.</em></h2></div>
            <p className="section-intro">Compare portions with the same calm, useful context. No food gets a gold star or a warning label.</p>
          </div>
          <div className="comparison-panel">
            <div className="comparison-header"><div><span className="panel-icon"><Utensils size={18} /></span><div><h3>Choose your comparison</h3><p>Pick two or three foods to compare, per standard serving.</p></div></div><span className="comparison-caption">Portions are not always the same size.</span></div>
            <div className="comparison-selects">{comparisonIds.map((id, index) => <label className="field-label" key={index}><span>Food {index + 1}</span><select value={id} onChange={(event) => setComparisonIds((current) => current.map((item, position) => position === index ? event.target.value : item))}>{index === 2 && <option value="">No comparison</option>}{foodDatabase.map((food) => <option key={food.id} value={food.id}>{food.name}</option>)}</select></label>)}</div>
            <div className="comparison-table-wrap"><table className="comparison-table"><thead><tr><th scope="col">Per serving</th>{comparisonFoods.map((food, index) => <th scope="col" key={index}>{food ? <>{food.name}<small>{food.serving.label}</small></> : 'Choose food'}</th>)}</tr></thead><tbody>{[
              { label: 'Calories', key: 'calories', unit: 'kcal', limit: 600 },
              { label: 'Protein', key: 'protein', unit: 'g', limit: 30 },
              { label: 'Carbohydrates', key: 'carbs', unit: 'g', limit: 70 },
              { label: 'Fat', key: 'fat', unit: 'g', limit: 30 },
              { label: 'Fiber', key: 'fiber', unit: 'g', limit: 15 },
            ].map((row) => <tr key={row.key}><th scope="row">{row.label}</th>{comparisonFoods.map((food, index) => { const amount = food ? nutritionFor(food, food.serving.grams)[row.key as keyof Nutrients] : 0; return <td key={index}><span className="compare-value">{food ? `${formatNumber(amount)} ${row.unit}` : '—'}</span>{food && <span className="compare-track"><span style={{ width: `${Math.min(100, (amount / row.limit) * 100)}%` }} /></span>}</td>; })}</tr>)}</tbody></table></div>
            <p className="comparison-footnote">Numbers are rounded recipe estimates based on a typical serving; recipes and portion weights differ.</p>
          </div>
        </section>

        <section className="recipe-section" id="recipes">
          <div className="section-wrap">
            <div className="section-heading heading-inline">
              <div><p className="eyebrow">A little inspiration for later</p><h2>Make room for<br className="mobile-break" /> <em>something lovely.</em></h2></div>
              <p className="section-intro">Simple, familiar ideas with ingredients you can find and nutrition estimates you can understand.</p>
            </div>
            <div className="recipe-controls"><div className="recipe-filter-label"><SlidersLabel /> Refine ideas</div><label className="select-wrap"><span className="sr-only">Filter recipes by region</span><select value={recipeRegion} onChange={(event) => setRecipeRegion(event.target.value)}><option>All regions</option>{Array.from(new Set(recipes.map((recipe) => recipe.region))).sort().map((region) => <option key={region}>{region}</option>)}</select><ChevronDown size={15} /></label><label className="select-wrap"><span className="sr-only">Filter by dietary preference</span><select value={recipeDiet} onChange={(event) => setRecipeDiet(event.target.value)}><option>Any</option><option>Vegetarian</option><option>Vegan</option><option>Non-vegetarian</option></select><ChevronDown size={15} /></label><label className="select-wrap"><span className="sr-only">Filter recipes by meal</span><select value={recipeMeal} onChange={(event) => setRecipeMeal(event.target.value)}><option>All meals</option>{mealNames.map((meal) => <option key={meal}>{meal}</option>)}</select><ChevronDown size={15} /></label><label className="select-wrap"><span className="sr-only">Filter by calories per serving</span><select value={recipeCalories} onChange={(event) => setRecipeCalories(event.target.value)}><option>Any calories</option><option>Under 300 kcal</option><option>Under 400 kcal</option></select><ChevronDown size={15} /></label></div>
            <div className="recipe-grid">
              {filteredRecipes.map((recipe, index) => <motion.article className="recipe-card" key={recipe.id} initial={reducedMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.16 }} transition={{ duration: reducedMotion ? 0 : 0.38, delay: reducedMotion ? 0 : index * 0.05 }}>
                <button className="recipe-image-button" type="button" onClick={() => openRecipe(recipe)} aria-label={`Open ${recipe.name} recipe`}><img src={recipe.image} alt={recipe.imageAlt} loading="lazy" /><span className="recipe-time"><Clock3 size={13} /> {recipe.minutes} min</span></button>
                <div className="recipe-card-body"><div className="recipe-meta-line"><span>{recipe.region}</span><span className="recipe-diet-mark">{recipe.dietary}</span></div><h3>{recipe.name}</h3><div className="recipe-card-nutrition"><span><Flame size={14} /> {formatNumber(recipe.nutrition.calories)} kcal / serving</span><span>P {formatNumber(recipe.nutrition.protein)}g</span></div><button className="recipe-link" type="button" onClick={() => openRecipe(recipe)}>Read the recipe <ArrowRight size={15} /></button></div>
              </motion.article>)}
            </div>
            {!filteredRecipes.length && <div className="recipe-empty"><p>No recipes match all those filters just yet.</p><button type="button" onClick={() => { setRecipeRegion('All regions'); setRecipeDiet('Any'); setRecipeMeal('All meals'); setRecipeCalories('Any calories'); }}>Reset recipe filters</button></div>}
            <div className="suggestion-strip"><div className="suggestion-mark"><Sparkles size={19} /></div><div className="suggestion-copy"><span>A QUESTION FOR YOUR DAY</span><strong>{suggestedRecipe ? `What about ${suggestedRecipe.name.toLowerCase()}?` : 'What can I eat today?'}</strong><small>{suggestedRecipe ? `${suggestedRecipe.minutes} minutes · ${formatNumber(suggestedRecipe.nutrition.calories)} kcal estimated per serving` : 'A small nudge toward something worth making.'}</small></div><div className="suggestion-actions"><button className="suggestion-refresh" type="button" onClick={setSuggestion}><Sparkles size={15} /> Suggest a meal</button>{suggestedRecipe && <button className="suggestion-view" type="button" onClick={() => openRecipe(suggestedRecipe)}>See idea <ArrowRight size={15} /></button>}</div></div>
          </div>
        </section>

        <section className="source-section" id="about">
          <div className="section-wrap source-layout"><div className="source-emblem"><Leaf size={25} /><span>FOOD<br />WITH CONTEXT</span></div><div className="source-copy"><p className="eyebrow">A better relationship with the numbers</p><h2>Nutrition is a guide.<br /><em>Not the whole story.</em></h2><p>Recipes are personal. A katori at your home can hold a different amount from one at ours; a spoon of ghee can change the total. We share estimates to help you stay curious, not to tell you what to eat.</p><a href={nutritionSource.url} target="_blank" rel="noreferrer">Read about the ICMR–NIN food tables <ArrowRight size={15} /></a></div><div className="source-facts"><div><span>01</span><p>Raw ingredient references from a national food-composition resource.</p></div><div><span>02</span><p>Home-style dishes are recipe estimates, rounded for clarity.</p></div><div><span>03</span><p>Always account for your own recipe and serving size.</p></div></div></div>
        </section>
      </main>

      <footer className="site-footer"><div className="section-wrap footer-inner"><a className="brand footer-brand" href="#top"><span className="brand-mark"><Leaf size={16} /></span><span className="brand-word">aahar<span className="brand-period">.</span><small>FOOD, WITH CONTEXT</small></span></a><p>A little more know-how, a lot more joy.</p><div className="footer-links"><a href="#foods">Food guide</a><a href="#planner">Meal planner</a><a href="#about">Our approach</a></div><span className="copyright">© 2026 Aahar · Made with care</span></div></footer>

      <AnimatePresence>
        {(selectedFood || selectedRecipe) && <motion.div className="modal-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.18 }} onMouseDown={(event) => { if (event.target === event.currentTarget) { setOpenFoodId(null); setOpenRecipeId(null); } }}>
          <motion.section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title" initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: reducedMotion ? 0 : 0.22 }}>
            <button className="modal-close" type="button" aria-label="Close details" ref={closeButtonRef} onClick={() => { setOpenFoodId(null); setOpenRecipeId(null); }}><X size={19} /></button>
            {selectedFood && <>
              <div className="modal-image"><img src={selectedFood.image} alt={selectedFood.imageAlt} /><span>{selectedFood.region}</span></div>
              <div className="modal-content"><p className="eyebrow">{selectedFood.dietary} · {selectedFood.categories[0]}</p><h2 id="detail-title">{selectedFood.name}</h2><p className="modal-description">{selectedFood.description}</p>
                <div className="serving-picker"><label htmlFor="detail-serving">Serving size</label><select id="detail-serving" value={selectedServing?.grams ?? selectedFood.serving.grams} onChange={(event) => { const option = selectedFood.commonServings.find((serving) => serving.grams === Number(event.target.value)); if (option) setSelectedServing(option); }}>{selectedFood.commonServings.map((serving) => <option key={`${serving.label}-${serving.grams}`} value={serving.grams}>{serving.label}</option>)}</select></div>
                <div className="modal-kcal"><strong>{formatNumber(nutritionFor(selectedFood, selectedServing?.grams ?? selectedFood.serving.grams).calories)}</strong><span>kcal in this serving</span><small>{formatNumber(selectedFood.per100.calories)} kcal per 100 g · estimate</small></div>
                <NutritionBars nutrition={nutritionFor(selectedFood, selectedServing?.grams ?? selectedFood.serving.grams)} />
                <div className="detail-two-col"><div><h3>What's in it</h3><ul className="ingredient-list">{selectedFood.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}</ul></div><div><h3>Preparation note</h3><p>{selectedFood.preparation}</p></div></div>
                <div className="modal-source-note"><BookOpen size={15} /><p><strong>{selectedFood.source}</strong> {nutritionSource.caveat} <a href={nutritionSource.url} target="_blank" rel="noreferrer">Source details</a>{selectedFood.imageCredit && <> Photo credit: <a href={selectedFood.imageCreditUrl} target="_blank" rel="noreferrer">{selectedFood.imageCredit}</a>, licensed under <a href={selectedFood.imageLicenseUrl} target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.</>}</p></div>
                <div className="modal-action-row"><label className="select-wrap"><span className="sr-only">Choose a meal</span><select value={selectedMeal} onChange={(event) => setSelectedMeal(event.target.value as MealName)}>{mealNames.map((meal) => <option key={meal}>{meal}</option>)}</select><ChevronDown size={15} /></label><button className="button button-dark" type="button" onClick={() => { addFoodToPlanner(selectedFood, selectedMeal, selectedServing ?? selectedFood.serving); setOpenFoodId(null); }}>Add to my day <Plus size={16} /></button></div>
                <div className="similar-foods"><span>YOU MAY ALSO LIKE</span><div>{foodDatabase.filter((food) => food.id !== selectedFood.id && food.categories.some((category) => selectedFood.categories.includes(category))).slice(0, 3).map((food) => <button key={food.id} type="button" onClick={() => openFood(food)}>{food.name}<ArrowRight size={13} /></button>)}</div></div>
              </div>
            </>}
            {selectedRecipe && <>
              <div className="modal-image recipe-modal-image"><img src={selectedRecipe.image} alt={selectedRecipe.imageAlt} /><span>{selectedRecipe.region}</span></div>
              <div className="modal-content recipe-modal-content"><p className="eyebrow">{selectedRecipe.dietary} · {selectedRecipe.meal} · {selectedRecipe.minutes} minutes</p><h2 id="detail-title">{selectedRecipe.name}</h2><p className="modal-description">A home-style idea for {selectedRecipe.serves}. Estimated {formatNumber(selectedRecipe.nutrition.calories)} kcal, {formatNumber(selectedRecipe.nutrition.protein)} g protein per serving.</p>
                <div className="recipe-detail-columns"><div><h3>Gather these</h3><ul className="ingredient-list">{selectedRecipe.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}</ul></div><div><h3>Make it yours</h3><ol className="instruction-list">{selectedRecipe.instructions.map((step) => <li key={step}>{step}</li>)}</ol></div></div>
                <div className="modal-source-note"><BookOpen size={15} /><p>{selectedRecipe.note} Values are estimates based on typical ingredient composition; actual results vary.</p></div>
              </div>
            </>}
          </motion.section>
        </motion.div>}
      </AnimatePresence>
      <AnimatePresence>{notice && <motion.div className="toast" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}><span><Check size={15} /></span>{notice}</motion.div>}</AnimatePresence>
    </>
  );
}

function SlidersLabel() {
  return <span className="sliders-mark" aria-hidden="true"><span /><span /><span /></span>;
}

export default App;