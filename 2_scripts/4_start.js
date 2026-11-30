// STARTUP LAYER: Connects button clicks to the rules and display functions.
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