const levels = {
  1: [
    { q: "2+2=?", a: ["3","4","5"], c:1 },
    { q: "3+1=?", a: ["4","5","6"], c:0 },
    { q: "5-2=?", a: ["2","3","4"], c:1 },
    { q: "6/2=?", a: ["2","3","4"], c:1 },
    { q: "1+3=?", a: ["3","4","5"], c:1 },
  ],
  2: [
    { q: "3x3=?", a: ["6","9","12"], c:1 },
    { q: "4x2=?", a: ["6","8","10"], c:1 },
    { q: "10-4=?", a: ["5","6","7"], c:1 },
    { q: "8/2=?", a: ["2","3","4"], c:2 },
    { q: "7+2=?", a: ["8","9","10"], c:1 },
  ],
  3: [
    { q: "12/3=?", a: ["3","4","5"], c:1 },
    { q: "9x2=?", a: ["16","18","20"], c:1 },
    { q: "15-5=?", a: ["8","10","12"], c:1 },
    { q: "6x3=?", a: ["16","18","20"], c:1 },
    { q: "20/4=?", a: ["4","5","6"], c:1 },
  ]
};

export default function App() {

  const [screen,setScreen]=useState("start");
  const [name,setName]=useState("");
  const [level,setLevel]=useState(1);
  const [i,setI]=useState(0);
  const [score,setScore]=useState(0);
  const [unlocked,setUnlocked]=useState([1]);
  const [leader,setLeader]=useState([]);

  // load leaderboard
  useEffect(()=>{
    const data=JSON.parse(localStorage.getItem("leaderboard"))||[];
    setLeader(data);
  },[]);

  const saveScore=(s)=>{
    let data=[...leader,{name,score:s}];
    data.sort((a,b)=>b.score-a.score);
    data=data.slice(0,5);
    localStorage.setItem("leaderboard",JSON.stringify(data));
    setLeader(data);
  };

  const answer=(idx)=>{
    if(idx===levels[level][i].c){
      setScore(s=>s+10);
    }

    if(i+1<levels[level].length){
      setI(i+1);
    }else{
      let final=score+10;
      saveScore(final);

      if(!unlocked.includes(level+1)){
        setUnlocked([...unlocked,level+1]);
      }

      setScreen("wheel");
    }
  };

  // 🎡 wheel
  const [deg,setDeg]=useState(0);

  const spin=()=>{
    let d=Math.random()*360+720;
    setDeg(d);

    setTimeout(()=>{
      let bonus=Math.random()>0.5?10:20;
      setScore(s=>s+bonus);
      setScreen("result");
    },2000);
  };

  // 🏅 badges
  let badge="Beginner";
  if(score>=50) badge="Pro 🏅";
  if(score>=80) badge="Master 👑";

  return (
    <div style={{
      minHeight:"100vh",
      display:"flex",
      justifyContent:"center",
      alignItems:"center",
      background:"linear-gradient(#eef,#dbeafe)"
    }}>
      <div style={{
        background:"#fff",
        padding:"20px",
        borderRadius:"20px",
        width:"350px",
        textAlign:"center"
      }}>

      {/* START */}
      {screen==="start"&&(
        <>
          <h1>🎮 Smart Game</h1>
          <input placeholder="اسمك" value={name} onChange={e=>setName(e.target.value)}/>
          <button onClick={()=>setScreen("levels")}>Start</button>
        </>
      )}

      {/* LEVELS */}
      {screen==="levels"&&(
        <>
          <h2>المراحل</h2>
          {[1,2,3].map(l=>(
            <button key={l} disabled={!unlocked.includes(l)}
              onClick={()=>{setLevel(l);setI(0);setScore(0);setScreen("game");}}>
              Level {l} {!unlocked.includes(l)&&"🔒"}
            </button>
          ))}
          <button onClick={()=>setScreen("leader")}>🏆 Leaderboard</button>
        </>
      )}

      {/* GAME */}
      {screen==="game"&&(
        <>
          <h3>{levels[level][i].q}</h3>
          {levels[level][i].a.map((x,idx)=>(
            <button key={idx} onClick={()=>answer(idx)}>{x}</button>
          ))}
        </>
      )}

      {/* WHEEL */}
      {screen==="wheel"&&(
        <>
          <h2>🎡 Spin</h2>
          <div style={{
            width:"120px",
            height:"120px",
            borderRadius:"50%",
            border:"5px solid black",
            margin:"20px auto",
            transform:`rotate(${deg}deg)`,
            transition:"2s"
          }}/>
          <button onClick={spin}>Spin</button>
        </>
      )}

      {/* RESULT */}
      {screen==="result"&&(
        <>
          <h2>Score: {score}</h2>
          <h3>{badge}</h3>
          <button onClick={()=>setScreen("levels")}>Back</button>
        </>
      )}

      {/* LEADERBOARD */}
      {screen==="leader"&&(
        <>
          <h2>🏆 Top Players</h2>
          {leader.map((p,i)=>(
            <p key={i}>{p.name} - {p.score}</p>
          ))}
          <button onClick={()=>setScreen("levels")}>Back</button>
        </>
      )}

      </div>
    </div>
  );
}
