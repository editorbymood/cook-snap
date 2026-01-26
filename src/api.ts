const mockRecipes = {
  Pizza: {
    title: 'Gourmet Pizza',
    ingredients: ['Pizza dough', 'Tomato sauce', 'Mozzarella cheese', 'Pepperoni', 'Mushrooms'],
    instructions: ['Roll out the dough', 'Spread the sauce', 'Add toppings', 'Bake at 450°F'],
  },
  Salad: {
    title: 'Fresh Garden Salad',
    ingredients: ['Lettuce', 'Tomato', 'Cucumber', 'Ranch dressing'],
    instructions: ['Chop vegetables', 'Mix in a bowl', 'Add dressing'],
  },
};

const mockNutritionalData = {
  Pizza: { calories: 800, protein: 30, carbohydrates: 90, fat: 35 },
  Salad: { calories: 200, protein: 5, carbohydrates: 15, fat: 12 },
};

// Simulate a slight delay and potential errors
const simulateApi = (data, errorRate = 0.1) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < errorRate) {
        reject(new Error('API simulation error'));
      } else {
        resolve(data);
      }
    }, 800);
  });
};

export const foodRecognitionApi = {
  recognizeFood: async (imageData) => {
    // In a real scenario, this would be a POST request with the image data
    console.log('Simulating food recognition for:', imageData.substring(0, 30) + '...');

    // Mocked recognition based on some imaginary logic
    const predictions = [
      { name: 'Pizza', score: Math.random() * 0.4 + 0.5 }, // 50-90%
      { name: 'Salad', score: Math.random() * 0.3 + 0.2 }, // 20-50%
    ].sort((a, b) => b.score - a.score);

    return simulateApi(predictions);
  },

  getFoodDetails: async (foodName) => {
    console.log('Simulating fetching details for:', foodName);

    const recipe = mockRecipes[foodName] || {
      title: `Recipe for ${foodName}`,
      ingredients: ['Ingredient A', 'Ingredient B'],
      instructions: ['Instruction 1', 'Instruction 2'],
    };

    const nutritionalData = mockNutritionalData[foodName] || {
      calories: Math.floor(Math.random() * 500) + 100,
      protein: Math.floor(Math.random() * 50) + 5,
      carbohydrates: Math.floor(Math.random() * 100) + 10,
      fat: Math.floor(Math.random() * 40) + 5,
    };

    return simulateApi({ recipe, nutritionalData });
  },
};
