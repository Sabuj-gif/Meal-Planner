// Sample recipes and fitness categories
const goals = [
  [
    "Muscle gain",
    "💪",
    "Protein and energy for strength training"
  ],
  [
    "Cutting / Shredding",
    "🔥",
    "Protein-rich, calorie-conscious options"
  ],
  [
    "Cardio",
    "🏃",
    "Fuel and recovery for endurance exercise"
  ],
  [
    "Flexibility & Mobility",
    "🧘",
    "Balanced meals around mobility sessions"
  ]
];

const meals = [
    {
        id: 1,
        cat: "Pre",
        name: "Banana oatmeal",
        icon: "🥣",
        time: 10,
        tag: "Carbohydrate-rich",
        diet: "Vegetarian",
        ingredients: ["50 g oats","1 banana","200 ml milk"],
        steps: ["Cook oats with milk.","Slice banana and add to oats."],
        why: "Oats and banana provide carbohydrates that can help fuel exercise.",
        goals: [0,2,3]
    },
    {
        id: 2,
        cat: "Pre",
        name: "Greek yogurt & fruit",
        icon: "🍓",
        time: 5,
        tag: "High protein",
        diet: "Vegetarian",
        ingredients: ["200 g Greek yogurt","100 g berries","1 tsp honey"],
        steps: ["Place yogurt in a bowl.","Add berries and honey."],
        why: "Fruit provides carbohydrates and yogurt provides protein. A small portion may suit some people before exercise.",
        goals: [0,1,2,3]
    },
    {
        id: 3,
        cat: "Pre",
        name: "Egg & avocado toast",
        icon: "🥑",
        time: 15,
        tag: "Balanced",
        diet: "Vegetarian",
        ingredients: ["2 eggs","2 slices bread","Half an avocado"],
        steps: ["Toast bread and cook eggs.","Mash avocado and assemble."],
        why: "Bread provides carbohydrates, while eggs and avocado provide protein and fat. Allow time for digestion.",
        goals: [0,3]
    },
    {
        id: 4,
        cat: "Post",
        name: "Chicken & rice bowl",
        icon: "🍚",
        time: 25,
        tag: "High protein",
        diet: "No restriction",
        ingredients: ["150 g chicken","75 g dry rice","Mixed vegetables"],
        steps: ["Cook rice according to package.","Cook chicken thoroughly and serve with vegetables."],
        why: "Chicken provides protein for muscle repair and rice provides carbohydrates to replenish energy.",
        goals: [0,1,2]
    },
    {
        id: 5,
        cat: "Post",
        name: "Berry protein smoothie",
        icon: "🥤",
        time: 5,
        tag: "High protein",
        diet: "Vegetarian",
        ingredients: ["200 g Greek yogurt","1 banana","100 g berries","Milk as needed"],
        steps: ["Add ingredients to blender.","Blend until smooth."],
        why: "Yogurt provides protein and fruit provides carbohydrates.",
        goals: [0,1,2,3]
    },
    {
        id: 6,
        cat: "Post",
        name: "Chickpea wrap",
        icon: "🌯",
        time: 10,
        tag: "Balanced",
        diet: "Vegan",
        ingredients: ["1 tortilla","120 g cooked chickpeas","Salad","Hummus"],
        steps: ["Mash chickpeas with hummus.","Add salad and roll tortilla."],
        why: "Chickpeas provide plant protein and the tortilla provides carbohydrates.",
        goals: [1,2,3]
    },
    {
        id: 7,
        cat: "Post",
        name: "Tofu & vegetable bowl",
        icon: "🥗",
        time: 15,
        tag: "Balanced",
        diet: "Vegan",
        ingredients: ["150 g tofu","Mixed vegetables","100 g cooked rice"],
        steps: ["Pan-cook tofu and vegetables.","Serve with rice."],
        why: "Tofu supplies protein and rice supplies carbohydrates. Adjust portions to your energy needs.",
        goals: [0,1,3]
    },
    {
        id: 8,
        cat: "Pre",
        name: "Banana & toast",
        icon: "🍌",
        time: 5,
        tag: "Carbohydrate-rich",
        diet: "Vegan",
        ingredients: ["1 banana","2 slices bread","Jam as desired"],
        steps: ["Toast bread.","Serve with banana and jam."],
        why: "A simple carbohydrate-rich option before exercise.",
        goals: [2,3]
    },
];

// Nutrition estimates per 100 g (kcal, protein, carbs, fat, fibre).
// Serving weights refer to prepared food; values are illustrative, not verified.
const nutrition = {
    1: [108, 4, 17, 2.5, 2, 370],
    2: [70, 7, 9, 0.7, 1, 307],
    3: [205, 9, 16, 12, 4, 235],
    4: [133, 12, 16, 2.5, 1, 450],
    5: [72, 6, 10, 0.8, 1.5, 470],
    6: [178, 7, 25, 5.5, 5, 250],
    7: [112, 7, 11, 4.5, 2, 350],
    8: [165, 4, 34, 1.5, 3, 195],
    9: [155, 12.6, 1.1, 10.6, 0, 50],
    10: [46, 3.4, 4.8, 1.5, 0, 250],
    11: [89, 1.1, 22.8, 0.3, 2.6, 118],
    12: [59, 10, 3.6, 0.4, 0, 170],
    13: [379, 13, 68, 6.5, 10, 50],
    14: [579, 21, 22, 50, 12, 28],
    15: [400, 75, 10, 6, 0, 30],
    18: [75, 7, 8, 1.5, 0, 250]
};

// Individual foods and sports nutrition use the same detail screen.
function food(id, name, icon, tag, diet, why, goalIds, type = 'Food') {
    return { id, name, icon, tag, diet, why, goals: goalIds,
        type, cat: 'Both', time: 0, ingredients: [], steps: [] };
}

meals.push(
    food(9, 'Boiled egg', '🥚', 'High protein', 'Vegetarian', 'Provides protein and fat. Values refer to edible boiled egg.', [0,1,3]),
    food(10, 'Milk (1.5% fat)', '🥛', 'Balanced', 'Vegetarian', 'Provides protein, calcium and carbohydrate. Contains milk.', [0,2,3]),
    food(11, 'Banana', '🍌', 'Carbohydrate-rich', 'Vegan', 'Convenient carbohydrate source before or after exercise.', [2,3]),
    food(12, 'Plain Greek yogurt', '🥣', 'High protein', 'Vegetarian', 'Protein-rich snack. Example uses nonfat plain yogurt.', [0,1,3]),
    food(13, 'Dry oats', '🌾', 'Carbohydrate-rich', 'Vegan', 'Provides carbohydrates and fibre. Values are for dry oats.', [0,2,3]),
    food(14, 'Almonds', '🌰', 'Balanced', 'Vegan', 'Energy-dense source of unsaturated fats and fibre. Contains nuts.', [0,3]),
    food(15, 'Whey protein powder', '🥤', 'High protein', 'Vegetarian', 'Convenient protein source, not required for muscle gain.', [0,1], 'Supplement'),
    food(16, 'Creatine monohydrate', '⚗️', 'Not applicable', 'Any', 'May support repeated high-intensity exercise. Not a protein or energy source.', [0], 'Supplement'),
    food(17, 'Pre-workout booster', '⚡', 'Not applicable', 'Any', 'Products vary widely; some contain caffeine or other stimulants.', [0,2], 'Supplement'),
    food(18, 'Protein milkshake', '🥛', 'High protein', 'Vegetarian', 'Convenient drink with protein and carbohydrates. Example is a milk-based shake.', [0,1,2], 'Drink')
);

const supplementInfo = {
    15: 'Example whey powder; actual macros and serving size vary by brand. Contains milk. Check the product label and allergens.',
    16: 'Active ingredient: creatine monohydrate. Macronutrient comparison is not applicable. Check the product label; consult a clinician if you have kidney disease or relevant medical concerns.',
    17: 'Active ingredients and serving size depend on the product. Check caffeine and other stimulant amounts on the label. Avoid combining stimulant products; seek professional advice if you have cardiovascular concerns.',
    18: 'Example ready-to-drink milkshake, not a specific brand. Check the label for sugar, allergens and serving size.'
};

// Independent filters: body-composition goals and exercise types can overlap.
const exerciseTypes = ['Strength training', 'Cardio', 'Flexibility & Mobility'];
meals.forEach(meal => {
    meal.type ??= 'Meal';
    meal.exercise = [
        ...(meal.goals.includes(0) || meal.goals.includes(1) ? [exerciseTypes[0]] : []),
        ...(meal.goals.includes(2) ? [exerciseTypes[1]] : []),
        ...(meal.goals.includes(3) ? [exerciseTypes[2]] : [])
    ];
    meal.goals = meal.goals.filter(id => id < 2);
});
