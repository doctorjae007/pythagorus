import { useState, useEffect } from "react";
import { saveScore } from "./services/sheetApi";

const triples = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [12, 35, 37],
  [9, 40, 41],
  [11, 60, 61],
  [28, 45, 53],
  [16, 63, 65],
  [33, 56, 65],
  [48, 55, 73],
  [13, 84, 85],
  [36, 77, 85],
  [39, 80, 89],
  [65, 72, 97],
];

function generateQuestions() {
  const shuffled = [...triples]
    .sort(() => Math.random() - 0.5)
    .slice(0, 10);

  return shuffled.map(([a, b, c]) => {
    const types = ["a", "b", "c"];
    const missing = types[Math.floor(Math.random() * 3)];

    return {
      a,
      b,
      c,
      missing,
      answer:
        missing === "a"
          ? a
          : missing === "b"
          ? b
          : c,
    };
  });
}

function Triangle({ q }) {
  return (
    <div className="flex justify-center">
      <svg width="320" height="240">
        <line
          x1="50"
          y1="200"
          x2="250"
          y2="200"
          stroke="black"
          strokeWidth="4"
        />

        <line
          x1="250"
          y1="200"
          x2="250"
          y2="50"
          stroke="black"
          strokeWidth="4"
        />

        <line
          x1="50"
          y1="200"
          x2="250"
          y2="50"
          stroke="black"
          strokeWidth="4"
        />

        <rect
          x="235"
          y="185"
          width="15"
          height="15"
          fill="none"
          stroke="black"
        />

        <text x="140" y="225" fontSize="22">
          {q.missing === "a" ? "?" : q.a}
        </text>

        <text x="265" y="130" fontSize="22">
          {q.missing === "b" ? "?" : q.b}
        </text>

        <text
          x="135"
          y="100"
          fontSize="24"
          fontWeight="bold"
          fill="red"
        >
          {q.missing === "c" ? "?" : q.c}
        </text>
      </svg>
    </div>
  );
}

function App() {
  const [studentName, setStudentName] = useState("");
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);

  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] =
    useState(0);

  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState(0);

  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let timer;

    if (started && !finished) {
      timer = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [started, finished]);

  const formatTime = () => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;

    return `${String(min).padStart(
      2,
      "0"
    )}:${String(sec).padStart(2, "0")}`;
  };

  const startQuiz = () => {
    if (!studentName.trim()) {
      alert("กรุณากรอกชื่อ");
      return;
    }

    setQuestions(generateQuestions());
    setStarted(true);
  };

  const nextQuestion = async () => {
    const q = questions[currentQuestion];

    const isCorrect =
      Number(answer) === q.answer;

    let newScore = score;

    if (isCorrect) {
      newScore++;
      setScore(newScore);
    }

    setAnswer("");

    if (
      currentQuestion ===
      questions.length - 1
    ) {
      setFinished(true);

      try {
        await saveScore({
          name: studentName,
          score: newScore,
          total: questions.length,
          time: formatTime(),
        });
      } catch (err) {
        console.error(err);
      }

      return;
    }

    setCurrentQuestion(
      (prev) => prev + 1
    );
  };

  const restartQuiz = () => {
    setStarted(false);
    setFinished(false);
    setCurrentQuestion(0);
    setAnswer("");
    setScore(0);
    setSeconds(0);
    setQuestions([]);
  };

  if (!started) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-96">
          <h1 className="text-3xl font-bold text-center mb-6">
            📐 พีทาโกรัส
          </h1>

          <input
            type="text"
            placeholder="ชื่อผู้เรียน"
            value={studentName}
            onChange={(e) =>
              setStudentName(e.target.value)
            }
            className="w-full border p-3 rounded-lg mb-4"
          />

          <button
            onClick={startQuiz}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-bold"
          >
            เริ่มทำแบบฝึก
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center">
          <h1 className="text-4xl mb-4">
            🎉 เสร็จสิ้น
          </h1>

          <p className="text-xl mb-2">
            {studentName}
          </p>

          <p className="text-2xl font-bold mb-2">
            คะแนน {score}/10
          </p>

          <p className="text-xl mb-6">
            เวลา {formatTime()}
          </p>

          <button
            onClick={restartQuiz}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            ทำใหม่
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center">
      <div className="bg-white max-w-2xl w-full rounded-2xl shadow-xl p-8">

        <div className="flex justify-between mb-4">
          <div className="font-bold">
            ข้อ {currentQuestion + 1}/10
          </div>

          <div className="font-bold text-blue-600">
            ⏱ {formatTime()}
          </div>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
          <div
            className="bg-blue-600 h-3 rounded-full"
            style={{
              width: `${
                ((currentQuestion + 1) / 10) *
                100
              }%`,
            }}
          />
        </div>

        <h2 className="text-2xl text-center font-bold mb-6">
          จงหาความยาวด้านที่หายไป
        </h2>

        <Triangle q={q} />

        <input
          type="number"
          value={answer}
          onChange={(e) =>
            setAnswer(e.target.value)
          }
          placeholder="คำตอบ"
          className="w-full border p-3 rounded-lg text-center text-xl mt-6"
        />

        <button
          onClick={nextQuestion}
          className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg font-bold"
        >
          {currentQuestion === 9
            ? "ส่งคำตอบ"
            : "ข้อต่อไป"}
        </button>
      </div>
    </div>
  );
}

export default App;