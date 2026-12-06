const questions = {
  deszcz: {
    prompt: "Gdzie nauczysz się nagrywać deszcz, kiedy nic nie pada?",
    answers: ["Reżyseria dźwięku", "Fizyka", "Reżyseria filmowa"],
    hint: "W tym przypadku do stworzenia efektu wystarczy mikrofon i materiał, który szeleści.",
    explanation: "Efekty dźwiękowe można tworzyć w studiu. Szelest przesypywanego ryżu może imitować uderzenia kropli."
  },
  obraz: {
    prompt: "Gdzie nauczysz się szukać szkicu ukrytego pod farbą na starym obrazie?",
    answers: ["Konserwacja i restauracja dzieł sztuki", "Grafika", "Scenografia"],
    hint: "Takie badanie pomaga zdecydować, jak bezpiecznie zadbać o oryginalne dzieło.",
    explanation: "Obrazowanie w podczerwieni może ujawnić niektóre rysunki wykonane pod warstwą farby."
  },
  planeta: {
    prompt: "Na jakich studiach sprawdzisz, czy gwiazda przygasa przez krążącą wokół niej planetę?",
    answers: ["Astronomia", "Geoinformatyka", "Energetyka"],
    hint: "Badacze obserwują zmiany jasności gwiazdy z dużej odległości.",
    explanation: "W metodzie tranzytu poszukuje się regularnych spadków jasności, gdy planeta przysłania część tarczy gwiazdy."
  },
  salata: {
    prompt: "Gdzie sprawdzisz, jak wyhodować sałatę bez ziemi?",
    answers: ["Ogrodnictwo", "Technologia żywności", "Dietetyka"],
    hint: "Zamiast badać gotowy produkt, zajmujesz się tym, jak rośnie.",
    explanation: "W hydroponice rośliny pobierają składniki odżywcze z przygotowanego roztworu."
  },
  ogon: {
    prompt: "Na którym kierunku przeanalizujesz, co pies sygnalizuje postawą i ruchem ogona?",
    answers: ["Behawiorystyka zwierząt", "Biotechnologia", "Zootechnika"],
    hint: "Najważniejsza jest interpretacja zachowania w danej sytuacji.",
    explanation: "Merdanie trzeba odczytywać razem z napięciem ciała, pozycją ogona i zachowaniem psa."
  },
  statek: {
    prompt: "Gdzie zbudujesz model kadłuba i sprawdzisz, jak ładunek wpływa na przechył statku?",
    answers: ["Oceanotechnika", "Oceanografia", "Gospodarka przestrzenna"],
    hint: "Zadanie dotyczy projektowania jednostki, która będzie pływać.",
    explanation: "Zmiana rozmieszczenia ładunku przesuwa środek ciężkości i może wpłynąć na stateczność okrętu."
  },
  skala: {
    prompt: "Na którym kierunku przyjrzysz się minerałom w skale, żeby ustalić, jak powstała?",
    answers: ["Geologia", "Archeologia", "Geografia"],
    hint: "Jednym z głównych narzędzi jest badanie składu i budowy skał.",
    explanation: "Wielkość i ułożenie kryształów dostarczają wskazówek o warunkach powstawania skały."
  },
  scena: {
    prompt: "Gdzie projektuje się scenę, na której sama przestrzeń może zasugerować upływ dziesięciu lat?",
    answers: ["Scenografia", "Aktorstwo", "Reżyseria dźwięku"],
    hint: "Opowieść budujesz ustawieniem obiektów, kolorem i światłem.",
    explanation: "Ta sama dekoracja po zmianie światła i kilku rekwizytów może przedstawiać inne miejsce lub moment opowieści."
  },
  susza: {
    prompt: "Który kierunek łączy mapy i programowanie, by na zdjęciach satelitarnych znaleźć oznaki suszy?",
    answers: ["Geoinformatyka", "Budownictwo", "Elektronika i telekomunikacja"],
    hint: "Odpowiedź łączy dane o położeniu z analizą komputerową.",
    explanation: "Z obrazów satelitarnych można wyliczać wskaźniki roślinności i porównywać je w czasie."
  },
  miganie: {
    prompt: "Gdzie zbadasz, jak mimika i przestrzeń pomagają przekazać żart w języku migowym?",
    answers: ["Filologia polskiego języka migowego", "Muzykologia", "Dziennikarstwo"],
    hint: "Ten kierunek skupia się na konkretnym języku i związanej z nim kulturze.",
    explanation: "W polskim języku migowym znaczenie mogą nieść także mimika, kierunek ruchu i użycie przestrzeni."
  }
};

const roundLength = 5;
const byId = (id) => document.getElementById(id);
const start = byId("duel-start");
const game = byId("duel-game");
const result = byId("duel-result");
const answerList = byId("duel-answers");
const hintButton = byId("duel-hint-button");
const hint = byId("duel-hint");
const feedback = byId("duel-feedback");
const nextButton = byId("duel-next");
const linkLabel = byId("duel-link-label");
const shareLink = byId("duel-link");
const shareStatus = byId("duel-share-status");

function readChallenge(hash) {
  const values = new URLSearchParams(hash.slice(1));
  const order = values.get("r")?.split(",") ?? [];
  const score = values.get("p") ?? "";
  if (order.length !== roundLength || new Set(order).size !== roundLength ||
      !order.every((key) => Object.hasOwn(questions, key)) || !/^(?:[0-9]|10)$/.test(score)) {
    return null;
  }
  return { order, score: Number(score) };
}

function drawRound() {
  const available = Object.keys(questions);
  return Array.from({ length: roundLength }, () => {
    const index = Math.floor(Math.random() * available.length);
    return available.splice(index, 1)[0];
  });
}

let challenge = readChallenge(location.hash);
let round = [];
let position = 0;
let points = 0;
let usedHint = false;
let answered = false;

function showQuestion() {
  const key = round[position];
  const question = questions[key];
  const correct = question.answers[0];
  const heading = byId("duel-question");
  byId("duel-progress").textContent = `Pytanie ${position + 1} z ${roundLength}`;
  updatePoints();
  heading.textContent = question.prompt;
  hint.textContent = "";
  feedback.textContent = "";
  usedHint = false;
  answered = false;
  hintButton.disabled = false;
  nextButton.hidden = true;

  // Keep the option order the same for everyone who plays a shared round.
  const shift = (Object.keys(questions).indexOf(key) + position) % question.answers.length;
  const options = [...question.answers.slice(shift), ...question.answers.slice(0, shift)];
  answerList.replaceChildren(...options.map((answer) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = answer;
    button.addEventListener("click", () => submitAnswer(button, correct, question.explanation));
    return button;
  }));
  heading.focus();
}

function updatePoints() {
  byId("duel-points").textContent = `Punkty: ${points}/${roundLength * 2}`;
}

function submitAnswer(selected, correct, explanation) {
  if (answered) return;
  answered = true;
  const isCorrect = selected.textContent === correct;
  const earned = isCorrect ? (usedHint ? 1 : 2) : 0;
  points += earned;
  updatePoints();

  for (const button of answerList.children) {
    button.disabled = true;
    if (button.textContent === correct) button.classList.add("correct");
  }
  if (!isCorrect) selected.classList.add("incorrect");
  hintButton.disabled = true;
  const message = isCorrect ? `Dobra odpowiedź! +${earned} pkt.` : `Poprawna odpowiedź: ${correct}.`;
  feedback.textContent = `${message} ${explanation}`;
  nextButton.textContent = position === roundLength - 1 ? "Zobacz wynik" : "Następne pytanie";
  nextButton.hidden = false;
  nextButton.focus();
}

function beginRound() {
  round = challenge?.order ?? drawRound();
  position = 0;
  points = 0;
  start.hidden = true;
  result.hidden = true;
  game.hidden = false;
  linkLabel.hidden = true;
  shareStatus.textContent = "";
  showQuestion();
}

function finishRound() {
  game.hidden = true;
  result.hidden = false;
  byId("duel-final-score").textContent = `${points}/${roundLength * 2}`;
  const comparison = byId("duel-comparison");
  comparison.hidden = !challenge;
  if (challenge) {
    const outcome = points === challenge.score ? "Remis!" :
      points > challenge.score ? "Wygrywasz!" : "Tym razem wygrywa znajomy.";
    comparison.textContent = `Wynik znajomego: ${challenge.score}/${roundLength * 2}. ${outcome}`;
  }
  result.querySelector("h2").focus();
}

async function shareRound() {
  const url = new URL(location.href);
  url.hash = new URLSearchParams({ r: round.join(","), p: String(points) }).toString();
  shareLink.value = url.href;
  linkLabel.hidden = false;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "Kierunkowy pojedynek",
        text: `Mam ${points}/${roundLength * 2}. Przebij mnie w tych samych pytaniach!`,
        url: url.href
      });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(url.href);
    shareStatus.textContent = "Link skopiowany. Możesz wysłać go znajomym.";
  } catch {
    shareLink.focus();
    shareLink.select();
    shareStatus.textContent = "Skopiuj zaznaczony link i wyślij go znajomym.";
  }
}

if (challenge) {
  const notice = byId("duel-challenge");
  notice.textContent = `Masz wyzwanie od znajomego. Jego wynik to ${challenge.score}/${roundLength * 2}.`;
  notice.hidden = false;
}
start.hidden = false;
byId("duel-play").addEventListener("click", beginRound);
hintButton.addEventListener("click", () => {
  usedHint = true;
  hint.textContent = questions[round[position]].hint;
  hintButton.disabled = true;
});
nextButton.addEventListener("click", () => {
  position += 1;
  if (position === roundLength) finishRound();
  else showQuestion();
});
byId("duel-share").addEventListener("click", shareRound);
byId("duel-replay").addEventListener("click", () => {
  challenge = null;
  history.replaceState(null, "", location.pathname + location.search);
  beginRound();
});
