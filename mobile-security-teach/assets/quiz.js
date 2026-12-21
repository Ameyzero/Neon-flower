/* Reusable quiz widget.
 * Markup contract (per .quiz block):
 *   <div class="quiz" data-quiz>
 *     <div class="q-head">Check yourself <span class="score"></span></div>
 *     <div class="question">
 *       <p class="prompt">...</p>
 *       <div class="options">
 *         <button>Option A</button>
 *         <button data-correct>Option B</button>   <!-- the correct one -->
 *         <button>Option C</button>
 *       </div>
 *       <p class="explain">Explanation shown after any answer.</p>
 *     </div>
 *     ... more .question ...
 *   </div>
 *
 * Behaviour: immediate feedback, one attempt per question, running score.
 * No clue is given by option order — author must randomise data-correct position.
 */
(function () {
  function initQuiz(quiz) {
    var questions = quiz.querySelectorAll(".question");
    var total = questions.length;
    var answered = 0, correctCount = 0;
    var scoreEl = quiz.querySelector(".score");
    function updateScore() {
      if (scoreEl) scoreEl.textContent = answered + "/" + total + " answered · " + correctCount + " correct";
    }
    updateScore();

    questions.forEach(function (q) {
      var buttons = q.querySelectorAll(".options button");
      var explain = q.querySelector(".explain");
      var done = false;
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (done) return;
          done = true;
          var isCorrect = btn.hasAttribute("data-correct");
          buttons.forEach(function (b) {
            b.disabled = true;
            if (b.hasAttribute("data-correct")) b.classList.add("correct");
          });
          if (!isCorrect) btn.classList.add("wrong");
          if (explain) explain.classList.add("show");
          answered++;
          if (isCorrect) correctCount++;
          updateScore();
        });
      });
    });
  }
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-quiz]").forEach(initQuiz);
  });
})();
