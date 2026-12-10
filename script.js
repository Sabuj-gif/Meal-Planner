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
function todayDate() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function emptyPlan() {
    return ['', '', false, todayDate()];
}

let mealPlan = load('mealPlan', null);
let hasPlan = Array.isArray(mealPlan) && mealPlan.length >= 4 &&
    mealPlan.slice(0, 2).every(time => typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)) &&
    /^\d{4}-\d{2}-\d{2}$/.test(mealPlan[3]);
// Older time-only plans have no reliable date; require a new schedule.
if (!hasPlan) mealPlan = emptyPlan();

function planEnd(plan) {
    const end = new Date(`${plan[3]}T${plan[1]}:00`);
    if (plan[2]) end.setDate(end.getDate() + 1);
    return end;
}

function planEnded(plan, now = new Date()) {
    return planEnd(plan).getTime() <= now.getTime();
}

function scheduleStatus() {
    if (!hasPlan) return t('No meal plan scheduled');
    return `${planEnded(mealPlan) ? t('Schedule ended') : t('Scheduled')} · ${mealPlan[3]}`;
}

function timeToMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

function validateMealPlan() {
    const { pre, post, nextDay, date } = $('meal-plan').elements;
    const feedback = $('plan-feedback');
    const interval = $('meal-interval');
    const saveButton = $('save-plan');
    feedback.className = '';
    interval.textContent = '';
    saveButton.disabled = true;
    if (!pre.value || !post.value || !date.value) {
        feedback.textContent = t('Please select a date and both meal times.');
        feedback.className = 'plan-error';
        return false;
    }
    let difference = timeToMinutes(post.value) - timeToMinutes(pre.value);
    if (nextDay.checked) difference += 24 * 60;
    if (difference <= 0) {
        feedback.textContent = t('Post-workout meal must be after the pre-workout meal.');
        feedback.className = 'plan-error';
        return false;
    }
    if (planEnded([pre.value, post.value, nextDay.checked, date.value])) {
        feedback.textContent = t('The post-workout time has already passed. Choose a future end time.');
        feedback.className = 'plan-error';
        return false;
    }
    interval.textContent = `${t('Time between meals:')} ${Math.floor(difference / 60)}h ${difference % 60}m`;
    if (difference < 60 || difference > 240) {
        feedback.textContent = t('Unusual meal interval. Make sure it fits your workout schedule.');
        feedback.className = 'plan-warning';
    } else {
        feedback.textContent = t('Within the suggested scheduling window.');
        feedback.className = 'plan-success';
    }
    saveButton.disabled = false;
    return true;
}
function updateHomeSchedule() {
    $('home-pre-time').textContent = hasPlan ? mealPlan[0] : '--:--';
    $('home-post-time').textContent = hasPlan ? mealPlan[1] : '--:--';
    $('home-next-day').hidden = !hasPlan || !mealPlan[2];
    document.querySelector('.edit-plan').textContent = !hasPlan ? t('Set plan →') : planEnded(mealPlan) ? t('Set new plan →') : t('Edit plan →');
    $('home-plan-status').textContent = scheduleStatus();
    $('planner-status').textContent = scheduleStatus();
    $('clear-plan').disabled = !hasPlan;
}

// Navigation
function updateHeader() {
    const title = currentScreen === 'guide' ? 'Nutrition guide' : 'WORKOUT MEALS';
    $('header-title').textContent = t(title);
}
function show(screen, tab = screen) {
    currentScreen = screen;
    updateHeader();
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
        const draft = hasPlan && !planEnded(mealPlan) ? mealPlan : emptyPlan();
        const fields = $('meal-plan').elements;
        fields.pre.value = draft[0];
        fields.post.value = draft[1];
        fields.nextDay.checked = Boolean(draft[2]);
        fields.date.value = draft[3];
        updateHomeSchedule();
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
    $('filter-toggle').textContent = `☷ ${t('Filters')}${active.length ? ` (${active.length})` : ''}`;
    $('active-filters').replaceChildren();
    active.forEach(name => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = `${t(values[name])}${name === 'time' ? ' ' + t('min max') : ''} ×`;
        button.setAttribute('aria-label', `${t('Remove')} ${t(names[name])} ${t('filter')}: ${t(values[name])}`);
        button.onclick = () => clearFilter(name);
        $('active-filters').append(button);
    });
}

// Recipe cards and filtering
function mealCard(meal, from) {
    return `
        <button class="tile" onclick="detail(${meal.id}, '${from}')">
            <span class="emoji">${meal.icon}</span>
            <span><strong>${t(meal.name)}</strong>
                <span class="muted">${summary(meal)}</span>
            </span>
            <span class="arrow">›</span>
        </button>`;
}

function summary(meal) {
    const timing = t(meal.cat === 'Both' ? 'Flexible timing' : `${meal.cat}-workout`);
    return `${t(meal.type)} · ${meal.time} ${t('min')} · ${t(meal.tag)} · ${timing}`;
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
        [meal.name, t(meal.name)].some(name => name.toLocaleLowerCase().includes(query.toLocaleLowerCase())) &&
        (time === 'Any' || meal.time <= Number(time)) &&
        (tag === 'Any' || meal.tag === tag) &&
        (diet === 'Any' || meal.diet === diet ||
            (diet === 'Vegetarian' && meal.diet === 'Vegan'))
    );
    const titles = { Meal: 'Complete meals', Food: 'Individual foods',
        Drink: 'Drinks', Supplement: 'Supplements' };
    $('list-title').textContent = t(goal !== 'Any' ? goal :
        exercise !== 'Any' ? exercise : titles[type] ||
        (timing === 'Any' ? 'Explore nutrition' : `${timing}-workout meals`));
    renderFilterSummary({ goal, exercise, type, time, tag, diet });
    $('results').innerHTML = `<h2>${matching.length} ${t('items found')}</h2>` +
        (matching.map(meal => mealCard(meal, 'list')).join('') ||
        `<p>${t('No matching items. Try changing your filters.')}</p>`);
}

// Recipe details and favorites
let activeDetail = null;
function detail(id, from, refresh = false) {
    activeDetail = {id, from};
    const meal = meals.find(item => item.id === id);
    $('back').onclick = () => show(from, from === 'list' ? listOrigin : from);
    $('meal-icon').textContent = meal.icon;
    $('meal-name').textContent = t(meal.name);
    $('meal-summary').textContent = summary(meal);
    $('why').textContent = t(meal.why);
    $('meal-goals').textContent = [...meal.goals.map(i => goals[i][0]), ...meal.exercise].map(t).join(' · ') || t('General nutrition');
    $('recipe-instructions').hidden = !meal.ingredients.length;
    $('supplement-panel').hidden = !supplementInfo[id];
    $('supplement-info').textContent = t(supplementInfo[id] || '') || '';
    if (!refresh) $('nutrition-unit').value = '100';
    $('nutrition-unit').onchange = () => renderNutrition(id);
    renderNutrition(id);
    $('ingredients').innerHTML = meal.ingredients.map(item => `<li>${t(item)}</li>`).join('');
    $('steps').innerHTML = meal.steps.map(item => `<li>${t(item)}</li>`).join('');
    $('savebtn').onclick = () => toggleFavorite(id);
    updateSaveButton(id);
    if (!refresh) show('detail', from === 'saved' ? 'saved' : listOrigin);
}

function updateSaveButton(id) {
    $('savebtn').textContent = favorites.has(id) ?
        t('♥ Remove from saved') : t('♡ Save item');
}

function toggleFavorite(id) {
    if (favorites.has(id)) {
        favorites.delete(id);
        $('notice').textContent = t('Item removed.');
    } else {
        favorites.add(id);
        $('notice').textContent = t('Item saved.');
    }
    if (!store('favorites', [...favorites])) {
        $('notice').textContent += ' ' + t('Browser storage unavailable; change lasts this session only.');
    }
    updateSaveButton(id);
}

function renderSaved() {
    $('saved-meals').innerHTML = meals.filter(meal => favorites.has(meal.id))
        .map(meal => mealCard(meal, 'saved')).join('') ||
        `<p>${t('No saved items yet.')}</p><button onclick="show('explore')">${t('Explore meals')}</button>`;
}

// Nutrition display: one shared calculation for all food items.
function renderNutrition(id) {
    const data = nutrition[id];
    $('nutrition-unit').parentElement.hidden = !data;
    if (!data) {
        $('nutrition-values').textContent = t('Standard macros not applicable or product-specific. See product information below.');
        return;
    }
    const [kcal, protein, carbs, fat, fibre, serving] = data;
    const amount = $('nutrition-unit').value === '100' ? 100 : serving;
    const values = [kcal, protein, carbs, fat, fibre];
    const labels = ['Energy (kcal)', 'Protein (g)', 'Carbs (g)', 'Fat (g)', 'Fibre (g)'];
    $('nutrition-values').innerHTML = `<p>${t('Amount')}: ${amount} g</p><dl class="macros">` +
        labels.map((label, i) => `<dt>${t(label)}</dt><dd>${(values[i] * amount / 100).toFixed(i === 0 ? 0 : 1)}</dd>`).join('') + '</dl>';
}

// Initialize controls and simulated meal planning
function renderHomeControls() {
$('goals').innerHTML = goals.slice(0, 2).map(([name, icon, description], i) => `
    <button onclick="browse('Any', goals[${i}][0])">
        <span class="goal-icon">${icon}</span>
        <strong>${t(name)}</strong><small>${t(description)}</small>
    </button>`).join('');
$('goal-filter').innerHTML = ['Any', ...goals.slice(0, 2).map(item => item[0])]
    .map(name => `<option value="${name.replaceAll('&', '&amp;')}">${t(name).replaceAll('&', '&amp;')}</option>`).join('');
$('exercises').innerHTML = exerciseTypes.map((name, i) => `
    <button onclick="browse('Any','Any',exerciseTypes[${i}])"><span class="goal-icon">${['🏋️','🏃','🧘'][i]}</span><strong>${t(name)}</strong></button>`).join('');
$('exercise-filter').innerHTML = ['Any', ...exerciseTypes]
    .map(name => `<option value="${name.replaceAll('&', '&amp;')}">${t(name).replaceAll('&', '&amp;')}</option>`).join('');
}
renderHomeControls();
filters.addEventListener('input', renderMeals);
filters.addEventListener('submit', event => event.preventDefault());
$('meal-plan').addEventListener('input', () => {
    $('notice').textContent = '';
    validateMealPlan();
});
$('meal-plan').addEventListener('submit', event => {
    event.preventDefault();
    if (!validateMealPlan()) return;
    const { pre, post, nextDay, date } = event.target.elements;
    mealPlan = [pre.value, post.value, nextDay.checked, date.value];
    hasPlan = true;
    updateHomeSchedule();
    $('notice').textContent = store('mealPlan', mealPlan)
        ? t('Meal plan saved. Reminders are simulated.')
        : t('Plan saved for this session only. Browser storage unavailable.');
});
$('clear-plan').addEventListener('click', () => {
    if (!hasPlan || !window.confirm(t('Clear your saved meal plan?'))) return;
    hasPlan = false;
    mealPlan = emptyPlan();
    let removed = true;
    try {
        localStorage.removeItem('workoutMeals.mealPlan');
    } catch {
        removed = false;
    }
    show('plan');
    $('notice').textContent = removed ? t('Meal plan cleared.') :
        t('Plan cleared for this session only. Browser storage unavailable.');
});

// Refresh status while open and when returning to the tab.
function refreshSchedule() {
    updateHomeSchedule();
    if (currentScreen === 'plan') validateMealPlan();
}
setInterval(refreshSchedule, 1000);
document.addEventListener('visibilitychange', refreshSchedule);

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

// Refresh translated dynamic content without changing navigation or draft inputs.
document.addEventListener('languagechange', () => {
    const goal = filters.elements.goal.value;
    const exercise = filters.elements.exercise.value;
    renderHomeControls();
    updateHeader();
    filters.elements.goal.value = goal;
    filters.elements.exercise.value = exercise;
    updateHomeSchedule();
    if (currentScreen === 'list') renderMeals();
    if (currentScreen === 'saved') renderSaved();
    if (currentScreen === 'detail' && activeDetail) detail(activeDetail.id, activeDetail.from, true);
    if (currentScreen === 'plan') validateMealPlan();
    $('notice').textContent = '';
});
initializeLanguage();
