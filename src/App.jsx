import { useState, useEffect } from "react";

const questions = [
  { q: "2 + 2 = ?", a: ["3", "4", "5"], correct: 1 },
  { q: "3 × 3 = ?", a: ["6", "9", "12"], correct: 1 }
];

export default function App() {
  const [screen, setScreen] = useState("start");
  const [score, setScore] = useState(0);
  const [i, setI] = useState(0);
  const [msg, setMsg] = useState("");

  // 🔊 sounds
  const correctSound = new Audio("/sounds/correct.mp3");
  const wrongSound = new Audio("/sounds/wrong.mp3");

  const answer = (idx) => {
    if (idx === questions[i].correct) {
      correctSound.play();
      setScore(score + 10);
      setMsg("👏 ممتاز!");
    } else {
      wrongSound.play();
      setMsg("❌ حاول مرة أخرى");
    }

    setTimeout(() => {
      setMsg("");
      if (i + 1 < questions.length) {
        setI(i + 1);
      } else {
        setScreen("wheel");
      }
    }, 800);
  };

  // 🎡 Wheel
  const [deg, setDeg] = useState(0);
  const rewards = ["+10", "+20", "0", "⭐"];

  const spin = () => {
    const d = Math.floor(Math.random() * 360) + 720;
    setDeg(d);

    setTimeout(() => {
      const r = rewards[Math.floor(Math.random() * rewards.length)];
      if (r === "+10") setScore((s) => s + 10);
      if (r === "+20") setScore((s) => s + 20);
      setScreen("result");
    }, 2000);
  };

  // 🏅 Badge
  let badge = "Beginner";
  if (score >= 20) badge = "Pro 🏅";
  if (score >= 40) badge = "Master 👑";
  if (score >= 60) badge = "Legend 🔥";

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg,#eef2ff,#dbeafe)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      fontFamily: "Arial"
    }}>

      <div style={{
        background: "rgba(255,255,255,0.8)",
        backdropFilter: "blur(10px)",
        padding: "30px",
        borderRadius: "20px",
        width: "90%",
        maxWidth: "400px",
        textAlign: "center",
        boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
      }}>

        {/* START */}
        {screen === "start" && (
          <>
            <h1>🎮 Smart Game</h1>
            <img src="/character.png" style={{
              width: "100px",
              animation: "float 2s infinite"
            }} />
            <button onClick={() => setScreen("game")}>Start</button>
          </>
        )}

        {/* GAME */}
        {screen === "game" && (
          <>
            <h2>{questions[i].q}</h2>

            {questions[i].a.map((a, idx) => (
              <button key={idx} onClick={() => answer(idx)}>
                {a}
              </button>
            ))}

            <p>{msg}</p>
          </>
        )}

        {/* WHEEL */}
        {screen === "wheel" && (
          <>
            <h2>🎡 Spin</h2>

            <div style={{
              width: "150px",
              height: "150px",
              borderRadius: "50%",
              border: "5px solid black",
              margin: "20px auto",
              transform: `rotate(${deg}deg)`,
              transition: "2s"
            }} />

            <button onClick={spin}>Spin</button>
          </>
        )}

        {/* RESULT */}
        {screen === "result" && (
          <>
            <h2>🎉 Score: {score}</h2>
            <h3>{badge}</h3>
            <button onClick={() => window.location.reload()}>
              Play Again
            </button>
          </>
        )}

      </div>

      <style>
        {`
        button {
          display:block;
          width:100%;
          margin:10px 0;
          padding:10px;
          border:none;
          border-radius:10px;
          background:#4f46e5;
          color:white;
          cursor:pointer;
        }

        button:hover {
          background:#3730a3;
        }

        @keyframes float {
          0%{transform:translateY(0)}
          50%{transform:translateY(-10px)}
          100%{transform:translateY(0)}
        }
        `}
      </style>

    </div>
  );
}
