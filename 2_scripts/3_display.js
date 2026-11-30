// PRESENTATION LAYER: Updates the page to show either the question or the suggested exercise.
function showRecommendation(recommendation) {
  const quizCard = document.getElementById("quiz-card");
  const resultCard = document.getElementById("result-card");
  const exerciseNameEl = document.getElementById("exercise-name");
  const exerciseInstructionEl = document.getElementById("exercise-instruction");

  if (!recommendation) {
    return;
  }

  exerciseNameEl.textContent = recommendation.exercise;
  exerciseInstructionEl.textContent = recommendation.instruction;

  // Hide the question card so only the suggested exercise and instruction show
  quizCard.classList.add("hidden");
  resultCard.classList.remove("hidden");
}

function showQuestion() {
  const quizCard = document.getElementById("quiz-card");
  const resultCard = document.getElementById("result-card");

  resultCard.classList.add("hidden");
  quizCard.classList.remove("hidden");
}