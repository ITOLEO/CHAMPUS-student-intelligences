import { useState, type CSSProperties } from "react";

type Animal = {
  name: string;
  icon: string;
  nickname: string;
  color: string;
  description: string;
  strength: string;
  watch: string;
  tip: string;
  traits: [number, number, number, number, number];
};

const animals: Animal[] = [
  { name: "Rabbit", icon: "🐇", nickname: "The Quick Starter", color: "#ee7b68", description: "Starts quickly, learns by trying, and brings momentum to a new task.", strength: "Turning ideas into first drafts", watch: "Rushing past important details", tip: "Use a short checklist before you submit.", traits: [4, 2, 3, 5, 2] },
  { name: "Owl", icon: "🦉", nickname: "The Thoughtful Planner", color: "#7066cb", description: "Likes clarity, plans carefully, and notices patterns others may miss.", strength: "Research and structured thinking", watch: "Waiting too long to begin", tip: "Set a time limit for planning, then test one idea.", traits: [3, 5, 2, 2, 5] },
  { name: "Fox", icon: "🦊", nickname: "The Adaptive Solver", color: "#e99345", description: "Finds creative ways around obstacles and changes direction with ease.", strength: "Flexible problem solving", watch: "Switching approaches too often", tip: "Write down why you changed your approach.", traits: [5, 2, 3, 4, 3] },
  { name: "Dolphin", icon: "🐬", nickname: "The Social Spark", color: "#39a9cc", description: "Thinks aloud, connects people, and grows through lively discussion.", strength: "Teamwork and idea sharing", watch: "Losing focus in group work", tip: "End each discussion with one clear next action.", traits: [4, 2, 5, 4, 3] },
  { name: "Turtle", icon: "🐢", nickname: "The Steady Builder", color: "#65a46d", description: "Builds skill patiently through consistent practice and careful steps.", strength: "Reliable progress", watch: "Avoiding new challenges", tip: "Add one small experiment to each practice session.", traits: [2, 5, 2, 1, 4] },
  { name: "Eagle", icon: "🦅", nickname: "The Big Picture Seeker", color: "#4c80c3", description: "Looks ahead, spots opportunities, and connects today’s work to future goals.", strength: "Vision and direction", watch: "Missing the next concrete step", tip: "Turn a big goal into a weekly milestone.", traits: [5, 3, 2, 4, 3] },
  { name: "Bee", icon: "🐝", nickname: "The Team Builder", color: "#d5a133", description: "Keeps a group moving and enjoys making a useful contribution.", strength: "Coordinating shared work", watch: "Taking on too many tasks", tip: "Agree on roles and your own time limit.", traits: [3, 4, 5, 4, 3] },
  { name: "Cat", icon: "🐈", nickname: "The Independent Curator", color: "#a674b5", description: "Prefers space to think, chooses carefully, and follows personal curiosity.", strength: "Focused independent study", watch: "Keeping useful ideas to yourself", tip: "Share a draft early enough to receive feedback.", traits: [4, 3, 1, 2, 4] },
  { name: "Elephant", icon: "🐘", nickname: "The Reliable Guide", color: "#8b9aa7", description: "Remembers lessons, supports others, and brings calm to complex work.", strength: "Reflection and mentoring", watch: "Carrying other people’s work", tip: "Protect time for your own learning goal.", traits: [2, 4, 4, 2, 5] },
  { name: "Octopus", icon: "🐙", nickname: "The Versatile Maker", color: "#bc6ca6", description: "Combines different interests and learns by making connections across them.", strength: "Cross-disciplinary ideas", watch: "Spreading attention too thin", tip: "Pick one outcome to finish before starting another.", traits: [5, 2, 3, 3, 4] },
];

const questions = [
  "I enjoy testing an unfamiliar approach.", "I prefer familiar methods over experimenting.",
  "I plan the steps before I start a task.", "I usually begin without a plan.",
  "Discussing ideas helps me learn.", "I prefer to solve problems alone.",
  "I like to start quickly and learn as I go.", "I usually wait before taking a first step.",
  "I review what worked after finishing.", "I move on without looking back at my process.",
];

function matchAnimal(answers: number[]) {
  const traits = Array.from({ length: 5 }, (_, index) => (answers[index * 2] + 6 - answers[index * 2 + 1]) / 2);
  return animals.reduce((best, animal) => {
    const distance = animal.traits.reduce((sum, trait, index) => sum + (trait - traits[index]) ** 2, 0);
    return distance < best.distance ? { animal, distance } : best;
  }, { animal: animals[0], distance: Infinity }).animal;
}

export function LearningCharacters() {
  const [selected, setSelected] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const [answers, setAnswers] = useState<number[]>(Array(questions.length).fill(0));
  const [result, setResult] = useState<string | null>(null);
  const animal = animals[selected];
  const complete = answers.every((answer) => answer > 0);
  const finish = () => {
    if (!complete) return;
    const matched = matchAnimal(answers);
    setSelected(animals.indexOf(matched));
    setResult(matched.name);
    setQuizOpen(false);
  };
  return <section className="learning-characters panel" aria-labelledby="character-heading" style={{ "--animal-color": animal.color } as CSSProperties}>
    <p className="overline">CHAMPUS learning characters</p>
    <h2 id="character-heading">Find your way to learn</h2>
    <p className="character-intro">Ten animal characters describe different learning habits. Explore them, then answer ten short prompts to find your closest match.</p>
    <div className="character-feature">
      <div className="character-art" role="img" aria-label={`${animal.name} illustration`}>{animal.icon}</div>
      <div><span className="character-count">{String(selected + 1).padStart(2, "0")} / 10</span><h3>{animal.name}</h3><strong>{animal.nickname}</strong></div>
    </div>
    <p className="character-description">{animal.description}</p>
    <dl className="character-traits"><div><dt>Strength</dt><dd>{animal.strength}</dd></div><div><dt>Watch for</dt><dd>{animal.watch}</dd></div><div><dt>Try this</dt><dd>{animal.tip}</dd></div></dl>
    {result && <p className="character-result" role="status">Your closest match: <strong>{result}</strong></p>}
    <div className="character-selector" role="group" aria-label="Explore learning characters">{animals.map((item, index) => <button key={item.name} type="button" className={selected === index ? "active" : ""} aria-pressed={selected === index} onClick={() => setSelected(index)} title={`${item.name} · ${item.nickname}`}><span aria-hidden="true">{item.icon}</span><span>{item.name}</span></button>)}</div>
    <button type="button" className="character-quiz-toggle" onClick={() => setQuizOpen(!quizOpen)}>{quizOpen ? "Close reflection" : result ? "Retake reflection" : "Find my character"}</button>
    {quizOpen && <div className="character-quiz"><h3>Learning habits reflection</h3><p>Choose how much you agree with each statement.</p>{questions.map((question, index) => <fieldset key={question}><legend>{index + 1}. {question}</legend><div>{[1, 2, 3, 4, 5].map((value) => <label key={value}><input type="radio" name={`learning-character-${index}`} checked={answers[index] === value} onChange={() => setAnswers((previous) => previous.map((answer, answerIndex) => answerIndex === index ? value : answer))} /><span>{value}</span></label>)}</div></fieldset>)}<p className="character-scale">1 = strongly disagree · 5 = strongly agree</p><button type="button" className="character-quiz-toggle" disabled={!complete} onClick={finish}>See my match</button></div>}
    <small className="character-note">A reflection tool for learning preferences. The result is not a validated psychological assessment or a fixed identity.</small>
  </section>;
}
