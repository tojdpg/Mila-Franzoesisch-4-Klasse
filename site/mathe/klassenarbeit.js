(() => {
  const STORAGE_KEY = "mila-mathe-klassenarbeit-v1";
  const HISTORY_KEY = "mila-french-dst3-history-v1";
  const fields = [...document.querySelectorAll("[data-answer]")];
  const norm = (value) => String(value ?? "").replace(/\s/g, "").replace(/,/g, ".").toLowerCase();

  function readState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
  }
  function writeState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  function saveAnswers() {
    const state = readState();
    state.values = fields.map((field) => field.value);
    state.createdAt ||= new Date().toISOString();
    state.updatedAt = new Date().toISOString();
    state.sessionId ||= `mathe-klassenarbeit-${Date.now()}`;
    writeState(state);
  }
  function restoreAnswers() {
    const state = readState();
    (state.values || []).forEach((value, index) => { if (fields[index]) fields[index].value = value; });
  }
  function labelFor(field, index) {
    const label = field.closest("label")?.childNodes[0]?.textContent?.trim();
    const calc = field.closest(".calc")?.childNodes[0]?.textContent?.trim();
    const prompt = field.closest(".word")?.querySelectorAll("p")[index - 13]?.textContent?.trim();
    return label || calc || prompt || `Aufgabe ${index + 1}`;
  }
  function saveHistory(right, total, answers) {
    const state = readState();
    const entry = {
      sessionId: state.sessionId,
      title: "Mathe · Klassenarbeit-Training",
      createdAt: state.createdAt,
      updatedAt: new Date().toISOString(),
      score: right,
      total,
      percent: Math.round((right / total) * 100),
      completedMissions: 1,
      workedMissions: 1,
      note: "Klassenarbeit-Training: Vierecke, Rechenverfahren, Überschlag und Sachaufgaben.",
      missions: [{ id: "klassenarbeit", title: "Klassenarbeit-Training", total, correct: right, touched: answers.filter((item) => item[1]).length }],
      answers: [{ title: "Eingegebene Antworten", items: answers }],
      mistakes: answers.filter((item) => !item[2] && item[1]).map((item) => item[0])
    };
    let history = [];
    try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch {}
    history = [entry, ...history.filter((item) => item.sessionId !== entry.sessionId)].slice(0, 40);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }

  fields.forEach((field) => field.addEventListener("input", saveAnswers));
  fields.forEach((field) => field.addEventListener("change", saveAnswers));
  document.querySelector("#check").addEventListener("click", () => {
    let right = 0;
    const answers = fields.map((field, index) => {
      const expected = norm(field.dataset.answer);
      const value = norm(field.value);
      const ok = field.tagName === "TEXTAREA" ? value.includes(expected) : value === expected;
      field.style.borderColor = ok ? "#19704d" : "#b23b39";
      if (ok) right += 1;
      return [labelFor(field, index), field.value, ok];
    });
    saveAnswers();
    saveHistory(right, fields.length, answers);
    const feedback = document.querySelector("#feedback");
    feedback.textContent = `${right} von ${fields.length} richtig. Dein Stand ist gespeichert.`;
    feedback.className = `feedback ${right === fields.length ? "ok" : "no"}`;
  });
  restoreAnswers();
})();
