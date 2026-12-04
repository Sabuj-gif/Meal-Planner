// State and shared elements
const $ = id => document.getElementById(id);
const filters = $('filters');
function load(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(`workoutMeals.${key}`)) ?? fallback;
    } catch {
        return fallback;
    }
}

function store(key, value) {
    try {
        localStorage.setItem(`workoutMeals.${key}`, JSON.stringify(value));
        return true;
    } catch {
        return false;
    }
}

const savedIds = load('favorites', []);
const favorites = new Set(Array.isArray(savedIds) ? savedIds : []);
let listOrigin = 'home';
let currentScreen = 'home';
const defaultPlan = ['16:30', '19:30', false];
let mealPlan = load('mealPlan', null);
let hasPlan = Array.isArray(mealPlan) && mealPlan.length >= 2 &&
    mealPlan.slice(0, 2).every(time => typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time));
if (!hasPlan) mealPlan = [...defaultPlan];

function timeToMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

function validateMealPlan() {
    const { pre, post, nextDay } = $('meal-plan').elements;
    const feedback = $('plan-feedback');
    const interval = $('meal-interval');
    const saveButton = $('save-plan');
    feedback.className = '';
    interval.textContent = '';
    saveButton.disabled = true;
    if (!pre.value || !post.value) {
        feedback.textContent = 'Please select both meal times.';
        feedback.className = 'plan-error';
        return false;
    }
    let difference = timeToMinutes(post.value) - timeToMinutes(pre.value);
    if (nextDay.checked) difference += 24 * 60;
    if (difference <= 0) {
        feedback.textContent = 'Post-workout meal must be after the pre-workout meal.';
        feedback.className = 'plan-error';
        return false;
    }
    interval.textContent = `Time between meals: ${Math.floor(difference / 60)}h ${difference % 60}m`;
    if (difference < 60 || difference > 240) {
        feedback.textContent = 'Unusual meal interval. Make sure it fits your workout schedule.';
        feedback.className = 'plan-warning';
    } else {
        feedback.textContent = 'Within the suggested scheduling window.';
        feedback.className = 'plan-success';
    }
    saveButton.disabled = false;
    return true;
}
function updateHomeSchedule() {
    $('home-pre-time').textContent = hasPlan ? mealPlan[0] : '--:--';
    $('home-post-time').textContent = hasPlan ? mealPlan[1] : '--:--';
    $('home-next-day').hidden = !hasPlan || !mealPlan[2];
    document.querySelector('.edit-plan').textContent = hasPlan ? 'Edit plan →' : 'Set plan →';
}

// Navigation
function show(screen, tab = screen) {
    currentScreen = screen;
    $('menu').open = false;
    document.querySelectorAll('main section').forEach(section => {
        section.hidden = section.id !== `${screen}-screen`;
    });
    document.querySelectorAll('nav button').forEach(button => {
        button.classList.toggle('active', button.id === tab);
    });
    $('notice').textContent = '';
    if (screen === 'saved') renderSaved();
    if (screen === 'home') {
        updateHomeSchedule();
    }
    if (screen === 'plan') {
        $('meal-plan').elements.pre.value = mealPlan[0];
        $('meal-plan').elements.post.value = mealPlan[1];
        $('meal-plan').elements.nextDay.checked = Boolean(mealPlan[2]);
        validateMealPlan();
    }
    window.scrollTo(0, 0);
}

function browse(timing = 'Any', goal = 'Any', exercise = 'Any', type = 'Any') {
    if (currentScreen !== 'list') listOrigin = currentScreen;
    filters.reset();
    toggleFilters(false);
    filters.elements.timing.value = timing;
    filters.elements.goal.value = goal;
    filters.elements.exercise.value = exercise;
    filters.elements.type.value = type;
    renderMeals();
    show('list', listOrigin);
}

function resetFilters() {
    filters.reset();
    renderMeals();
}

function toggleFilters(open = $('advanced-filters').hidden) {
    $('advanced-filters').hidden = !open;
    $('filter-toggle').setAttribute('aria-expanded', String(open));
}

function clearFilter(name) {
    filters.elements[name].value = 'Any';
    renderMeals();
}

function renderFilterSummary(values) {
    const names = { goal: 'Goal', exercise: 'Exercise', type: 'Food',
        time: 'Prep', tag: 'Nutrition', diet: 'Diet' };
    const active = Object.keys(names).filter(name => values[name] !== 'Any');
    $('filter-toggle').textContent = `☷ Filters${active.length ? ` (${active.length})` : ''}`;
    $('active-filters').replaceChildren();
    active.forEach(name => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${values[name]}${name === 'time' ? ' min max' : ''} ×`;
        button.setAttribute('aria-label', `Remove ${names[name]} filter: ${values[name]}`);
        button.onclick = () => clearFilter(name);
        $('active-filters').append(button);
    });
}

// Recipe cards and filtering
function mealCard(meal, from) {
    return `
        <button class="tile" onclick="detail(${meal.id}, '${from}')">
            <span class="emoji">${meal.icon}</span>
            <span><strong>${meal.name}</strong>
                <span class="muted">${summary(meal)}</span>
            </span>
            <span class="arrow">›</span>
        </button>`;
}

function summary(meal) {
    const timing = meal.cat === 'Both' ? 'Flexible timing' : `${meal.cat}-workout`;
    return `${meal.type} · ${meal.time} min · ${meal.tag} · ${timing}`;
}

function renderMeals() {
    const { goal, timing, query, time, tag, diet, exercise, type } =
        Object.fromEntries(new FormData(filters));
    const goalIndex = goals.findIndex(item => item[0] === goal);
    const matching = meals.filter(meal =>
        (timing === 'Any' || meal.cat === timing || meal.cat === 'Both') &&
        (type === 'Any' || meal.type === type) &&
        (exercise === 'Any' || meal.exercise.includes(exercise)) &&
        (goal === 'Any' || meal.goals.includes(goalIndex)) &&
        meal.name.toLowerCase().includes(query.toLowerCase()) &&
        (time === 'Any' || meal.time <= Number(time)) &&
        (tag === 'Any' || meal.tag === tag) &&
        (diet === 'Any' || meal.diet === diet ||
            (diet === 'Vegetarian' && meal.diet === 'Vegan'))
    );
    const titles = { Meal: 'Complete meals', Food: 'Individual foods',
        Drink: 'Drinks', Supplement: 'Supplements' };
    $('list-title').textContent = goal !== 'Any' ? goal :
        exercise !== 'Any' ? exercise : titles[type] ||
        (timing === 'Any' ? 'Explore nutrition' : `${timing}-workout meals`);
    renderFilterSummary({ goal, exercise, type, time, tag, diet });
    $('results').innerHTML = `<h2>${matching.length} items found</h2>` +
        (matching.map(meal => mealCard(meal, 'list')).join('') ||
        '<p>No matching items. Try changing your filters.</p>');
}

// Recipe details and favorites
function detail(id, from) {
    const meal = meals.find(item => item.id === id);
    $('back').onclick = () => show(from, from === 'list' ? listOrigin : from);
    $('meal-icon').textContent = meal.icon;
    $('meal-name').textContent = meal.name;
    $('meal-summary').textContent = summary(meal);
    $('why').textContent = meal.why;
    $('meal-goals').textContent = [...meal.goals.map(i => goals[i][0]), ...meal.exercise].join(' · ') || 'General nutrition';
    $('recipe-instructions').hidden = !meal.ingredients.length;
    $('supplement-panel').hidden = !supplementInfo[id];
    $('supplement-info').textContent = supplementInfo[id] || '';
    $('nutrition-unit').value = '100';
    $('nutrition-unit').onchange = () => renderNutrition(id);
    renderNutrition(id);
    $('ingredients').innerHTML = meal.ingredients.map(item => `<li>${item}</li>`).join('');
    $('steps').innerHTML = meal.steps.map(item => `<li>${item}</li>`).join('');
    $('savebtn').onclick = () => toggleFavorite(id);
    updateSaveButton(id);
    show('detail', from === 'saved' ? 'saved' : listOrigin);
}

function updateSaveButton(id) {
    $('savebtn').textContent = favorites.has(id) ?
        '♥ Remove from saved' : '♡ Save item';
}

function toggleFavorite(id) {
    if (favorites.has(id)) {
        favorites.delete(id);
        $('notice').textContent = 'Item removed.';
    } else {
        favorites.add(id);
        $('notice').textContent = 'Item saved.';
    }
    if (!store('favorites', [...favorites])) {
        $('notice').textContent += ' Browser storage unavailable; change lasts this session only.';
    }
    updateSaveButton(id);
}

function renderSaved() {
    $('saved-meals').innerHTML = meals.filter(meal => favorites.has(meal.id))
        .map(meal => mealCard(meal, 'saved')).join('') ||
        '<p>No saved items yet.</p><button onclick="show(\'explore\')">Explore meals</button>';
}

// Nutrition display: one shared calculation for all food items.
function renderNutrition(id) {
    const data = nutrition[id];
    $('nutrition-unit').parentElement.hidden = !data;
    if (!data) {
        $('nutrition-values').textContent = 'Standard macros not applicable or product-specific. See product information below.';
        return;
    }
    const [kcal, protein, carbs, fat, fibre, serving] = data;
    const amount = $('nutrition-unit').value === '100' ? 100 : serving;
    const values = [kcal, protein, carbs, fat, fibre];
    const labels = ['Energy (kcal)', 'Protein (g)', 'Carbs (g)', 'Fat (g)', 'Fibre (g)'];
    $('nutrition-values').innerHTML = `<p>Amount: ${amount} g</p><dl class="macros">` +
        labels.map((label, i) => `<dt>${label}</dt><dd>${(values[i] * amount / 100).toFixed(i === 0 ? 0 : 1)}</dd>`).join('') + '</dl>';
}

// Initialize controls and simulated meal planning
$('goals').innerHTML = goals.slice(0, 2).map(([name, icon, description], i) => `
    <button onclick="browse('Any', goals[${i}][0])">
        <span class="goal-icon">${icon}</span>
        <strong>${name}</strong><small>${description}</small>
    </button>`).join('');
$('goal-filter').innerHTML = ['Any', ...goals.slice(0, 2).map(item => item[0])]
    .map(name => `<option>${name.replaceAll('&', '&amp;')}</option>`).join('');
$('exercises').innerHTML = exerciseTypes.map((name, i) => `
    <button onclick="browse('Any','Any',exerciseTypes[${i}])"><span class="goal-icon">${['🏋️','🏃','🧘'][i]}</span><strong>${name}</strong></button>`).join('');
$('exercise-filter').innerHTML = ['Any', ...exerciseTypes]
    .map(name => `<option>${name.replaceAll('&', '&amp;')}</option>`).join('');
filters.addEventListener('input', renderMeals);
filters.addEventListener('submit', event => event.preventDefault());
$('meal-plan').addEventListener('input', () => {
    $('notice').textContent = '';
    validateMealPlan();
});
$('meal-plan').addEventListener('submit', event => {
    event.preventDefault();
    if (!validateMealPlan()) return;
    const { pre, post, nextDay } = event.target.elements;
    mealPlan = [pre.value, post.value, nextDay.checked];
    hasPlan = true;
    updateHomeSchedule();
    $('notice').textContent = store('mealPlan', mealPlan)
        ? 'Meal plan saved. Reminders are simulated.'
        : 'Plan saved for this session only. Browser storage unavailable.';
});
$('explore-search').addEventListener('submit', event => {
    event.preventDefault();
    browse();
    filters.elements.query.value = $('food-search').value;
    renderMeals();
});
document.addEventListener('click', event => {
    if (!$('menu').contains(event.target)) $('menu').open = false;
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') $('menu').open = false;
});
show('home');
