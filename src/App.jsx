import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

// 🔥 Firebase
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";

// ⚠️ ضع بياناتك هنا لاحقًا
const firebaseConfig = {
  apiKey: "YOUR_KEY",
  authDomain: "YOUR_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function Game() {
  const [screen, setScreen] = useState("start");
  const [name, setName] = useState("");
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [time, setTime] = useState(10);
  const [leaderboard, setLeaderboard] = useState([]);
  const [unlocked, setUnlocked] = useState({ 1: true, 2: false, 3: false });

  const audio = useRef({});

  // 🎵 أصوات
  const SFX = {
    click: "/sounds/click.mp3",
    correct: "/sounds/correct.mp3",
    wrong: "/sounds/wrong.mp3",
    win: "/sounds/win.mp3",
  };

  // ❓ أسئلة
  const questions = {
    1: [
      { q: "5 + 3 = ?", options: [6, 7, 8, 9], answer: 8 },
      { q: "2 + 2 = ?", options: [3, 4, 5, 6], answer: 4 },
    ],
    2: [
      { q: "10 - 3 = ?", options: [5, 6, 7, 8], answer: 7 },
      { q: "6 x 2 = ?", options: [10, 11, 12, 13], answer: 12 },
    ],
    3: [
      { q: "12 / 3 = ?", options: [2, 3, 4, 5], answer: 4 },
      { q: "9 x 3 = ?", options: [26, 27, 28, 29], answer: 27 },
    ],
  };

  // 🔊 تحميل الأصوات
  useEffect(() => {
    Object.keys(SFX).forEach((k) => {
      audio.current[k] = new Audio(SFX[k]);
    });
    loadLeaderboard();
  }, []);

  const play = (k) => {
    const a = audio.current[k];
    if (a) {
      a.currentTime = 0;
      a.play();
    }
  };

  // 🏆 تحميل leaderboard
  const loadLeaderboard = async () => {
    try {
      const q = query(
        collection(db, "leaderboard"),
        orderBy("score", "desc"),
        limit(5)
      );
      const snap = await getDocs(q);
      let data = [];
      snap.forEach((doc) => data.push(doc.data()));
      setLeaderboard(data);
    } catch (e) {
      console.log("Firebase not ready");
    }
  };

  // 💾 حفظ النتيجة
  const saveLeaderboard = async (entry) => {
    try {
      await addDoc(collection(db, "leaderboard"), entry);
      loadLeaderboard();
    } catch (e) {
      console.log("Firebase not ready");
    }
  };

  // ▶️ بدء المستوى
  const startLevel = (lvl) => {
    play("click");
    setLevel(lvl);
    setScore(0);
    setQIndex(0);
    setTime(10);
    setScreen("game");
  };

  // ⏱️ مؤقت
  useEffect(() => {
    if (screen !== "game") return;

    if (time === 0) {
      next();
      return;
    }

    const t = setTimeout(() => setTime(time - 1), 1000);
    return () => clearTimeout(t);
  }, [time, screen]);

  // ➡️ السؤال التالي
  const next = () => {
    if (qIndex + 1 < questions[level].length) {
      setQIndex(qIndex + 1);
      setTime(10);
    } else {
      finishLevel();
    }
  };

  // ✅ إجابة
  const answer = (opt) => {
    if (opt === questions[level][qIndex].answer) {
      setScore((s) => s + 1);
      play("correct");
    } else {
      play("wrong");
    }
    next();
  };

  // 🏁 نهاية المستوى
  const finishLevel = () => {
    let percentage = Math.round(
      (score / questions[level].length) * 100
    );

    if (level === 1 && percentage >= 70) {
      setUnlocked((u) => ({ ...u, 2: true }));
    }

    if (level === 2 && percentage >= 75) {
      setUnlocked((u) => ({ ...u, 3: true }));
    }

    saveLeaderboard({ name, score: percentage });

    if (percentage >= 70) play("win");

    setScreen("result");
  };

  const q = questions[level][qIndex];

  // 🎨 الواجهات
  return (
    <div className="p-6 text-center">

      {screen === "start" && (
        <div>
          <h1 className="text-3xl mb-4">🎮 تحدي الذكي</h1>
          <input
            placeholder="اسمك"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border p-2"
          />
          <br />
          <button
            onClick={() => setScreen("menu")}
            className="mt-4 p-2 bg-blue-500 text-white"
          >
            ابدأ
          </button>
        </div>
      )}

      {screen === "menu" && (
        <div>
          <h2>اختر المستوى</h2>

          {[1, 2, 3].map((lvl) => (
            <button
              key={lvl}
              disabled={!unlocked[lvl]}
              onClick={() => startLevel(lvl)}
              className="block m-2 p-2 bg-green-500 text-white"
            >
              Level {lvl}
            </button>
          ))}

          <button
            onClick={() => {
              loadLeaderboard();
              setScreen("leaderboard");
            }}
            className="mt-4 p-2 bg-purple-500 text-white"
          >
            🏆 لوحة الشرف
          </button>
        </div>
      )}

      {screen === "game" && q && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2>{q.q}</h2>
          <p>⏱ {time}</p>

          {q.options.map((o) => (
            <button
              key={o}
              onClick={() => answer(o)}
              className="block m-2 p-2 bg-gray-200"
            >
              {o}
            </button>
          ))}
        </motion.div>
      )}

      {screen === "leaderboard" && (
        <div>
          <h2>🏆 أفضل اللاعبين</h2>
          {leaderboard.map((p, i) => (
            <p key={i}>
              {p.name} - {p.score}%
            </p>
          ))}
          <button
            onClick={() => setScreen("menu")}
            className="mt-4 p-2 bg-blue-500 text-white"
          >
            رجوع
          </button>
        </div>
      )}

      {screen === "result" && (
        <div>
          <h2>🎯 نتيجتك</h2>
          <p>
            {Math.round((score / questions[level].length) * 100)}%
          </p>

          <button
            onClick={() => setScreen("menu")}
            className="mt-4 p-2 bg-blue-500 text-white"
          >
            رجوع
          </button>
        </div>
      )}

    </div>
  );
}
