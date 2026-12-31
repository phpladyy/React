import { useEffect } from "react";
import { useQuiz } from "../contexts/QuizContext";

function Timer() {
  const { timer, dispatch } = useQuiz();
  const mins = Math.floor(timer / 60);
  const seconds = timer % 60;
  useEffect(
    function () {
      const id = setInterval(() => {
        dispatch({ type: "timerTick" });
      }, 1000);

      return () => clearInterval(id);
    },
    [dispatch],
  );
  return (
    <div className="timer">
      {mins < 10 && "0"}
      {mins}:{seconds < 10 && "0"}
      {seconds}
    </div>
  );
}

export default Timer;
