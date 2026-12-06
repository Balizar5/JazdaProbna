const drawButton = document.querySelector("#discovery-draw");
const questions = [...document.querySelectorAll(".discovery-card summary")];
let remainingQuestions = [];

drawButton.hidden = false;
drawButton.addEventListener("click", () => {
  if (remainingQuestions.length === 0) {
    remainingQuestions = questions.slice();
  }

  const index = Math.floor(Math.random() * remainingQuestions.length);
  const [question] = remainingQuestions.splice(index, 1);
  question.parentElement.open = false;
  question.focus();
});
