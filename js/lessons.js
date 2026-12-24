// The course: three months of eight lessons. The lessons themselves are in month1.js.
const Lessons = (() => {
  // Each month: name, what it's about, how it ends, and its eight lessons.
  const months = [
    ["Change", "The calculus you need, rebuilt from scratch.", "Write the coffee's rule in symbols, and solve it.", [
      ["The cup that slows down", "a rule for change"], ["Smaller steps", "from jumps to a smooth curve"], ["How fast is now?", "the derivative"], ["Reading hills", "slopes by eye"],
      ["Adding it back up", "the integral"], ["There and back", "why those two undo each other"], ["What grows like itself", "savings and the number e"], ["The coffee in one line", "write it, then solve it"]]],
    ["Rules with one start", "See what a rule will do before you solve it.", "Predict a real cup in your kitchen, then measure it.", [
      ["Arrows everywhere", "a map of every possible curve"], ["Where it settles", "resting points, steady and shaky"], ["When steps go wrong", "how a computer can be fooled"], ["Pulling it apart", "solving by separating"],
      ["The crowded pond", "growth that runs out of room"], ["One fish too many", "tipping points"], ["Filling and leaking", "two things at once"], ["Your own cup", "predict it, then measure it"]]],
    ["Things that swing", "Rules about how the change itself changes.", "Hang a weight on a string. Work out on paper how long one swing takes. Then time it, and be right.", [
      ["A push, not a speed", "second order"], ["Two starting facts", "where it is and how fast it moves"], ["The spring", "why it overshoots"], ["Round and round", "a swing is the shadow of a circle"],
      ["Stiffer, heavier", "what sets the beat"], ["The pendulum", "why weight doesn't matter"], ["Dying away", "friction, three ways"], ["Your own pendulum", "predict it, then time it"]]]
  ];

  // Only written lessons are here; the course page lists the rest.
  const list = [...(typeof Month1 !== "undefined" ? Month1 : require("./month1.js")).list];

  return { list, months };
})();
if (typeof module !== "undefined") module.exports = Lessons;
