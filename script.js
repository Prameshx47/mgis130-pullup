// ============================================================================
// 1. DATA LAYER: Holds the starting-level recommendations for each pull-up count.
// ============================================================================
const PULLUP_RECOMMENDATIONS = {
  "0": {
    exercise: "Foot-assisted pull-up",
    instruction:
      "Use a sturdy platform under the bar. Keep one foot supported and press lightly with your leg as you pull up. Lower slowly."
  },
  "1-3": {
    exercise: "Single pull-ups",
    instruction:
      "Do one controlled pull-up, then rest. Repeat while you can keep each rep smooth."
  },
  "4+": {
    exercise: "Pull-ups with a slow lowering phase",
    instruction:
      "Pull up normally, then take about three seconds to lower yourself. Stop the set when you can’t keep the movement controlled."
  }
};

// ============================================================================
// 2. PROCESSING LAYER: Finds the matching exercise recommendation for a level.
// ============================================================================
function getRecommendationForLevel(level) {
  if (!PULLUP_RECOMMENDATIONS || !PULLUP_RECOMMENDATIONS[level]) {
    return null;
  }
  return PULLUP_RECOMMENDATIONS[level];
}

// ============================================================================
// 3. PRESENTATION LAYER: Updates the page to show the question or result.
// ============================================================================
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

// ============================================================================
// 4. STARTUP LAYER: Connects button clicks to the rules and display functions.
// ============================================================================
document.addEventListener("DOMContentLoaded", function () {
  const choiceButtons = document.querySelectorAll(".choice-btn");
  const resetButton = document.getElementById("reset-btn");

  choiceButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const selectedLevel = button.getAttribute("data-level");
      const recommendation = getRecommendationForLevel(selectedLevel);
      showRecommendation(recommendation);
    });
  });

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      showQuestion();
    });
  }
});
