const DIFFICULTY_TO_LENGTH = {
  easy: [3, 6],
  medium: [5, 8],
  hard: [7, 20],
};

const ROUND_SECONDS = 60;
const HINT_COST = 2;

// A compact, varied word bank (common words, tech, nature, etc.)
const WORDS = [
  "apple","piano","river","cloud","robot","stone","tiger","maple","flame","zebra","ocean","mount","laser","delta","omega","gamma","sigma","pixel","matrix","vector","queue","radio","light","sound","space","orbit","comet","quark","neuron","logic","array","object","string","number","window","buffer","kernel","server","client","packet","cookie","router","switch","laptop","tablet","mobile","screen","keyboard","mouse","speaker","branch","commit","deploy","docker","python","rust","golang","script","module","import","export","binary","cipher","crypto","hashes","random","secure","cipher","secret","garden","forest","planet","desert","island","valley","canyon","prairie","tundra","savanna","glacier","volcano","thunder","lightning","horizon","sunrise","sunset","breeze","storm","shower","blizzard","rainbow","violet","indigo","yellow","orange","scarlet","silver","golden","magenta","teal","azure","scarab","beetle","tarantula","mantis","jaguar","otter","falcon","pigeon","sparrow","salmon","walrus","koala","panda","monkey","rabbit","donkey","cheetah","leopard","buffalo","giraffe","hippo","rhino","turtle","iguana","python","orchid","willow","violet","dahlia","tulip","lotus","cactus","succulent","bamboo","pepper","onion","garlic","ginger","cinnamon","vanilla","coffee","cocoa","cheese","butter","yogurt","sugar","honey","tomato","potato","banana","orange","grapes","papaya","avocado","almond","walnut","peanut","pistachio","cashew","hazelnut","oatmeal","noodle","pizza","burger","taco","sushi","ramen","pasta","salad","steak","omelet","waffle","pancake","cookie","brownie","donuts","muffin","bagels"
];

// Deduplicate and normalize words to lowercase alphabetic only
const CLEAN_WORDS = Array.from(new Set(
  WORDS
    .map(w => w.toLowerCase())
    .filter(w => /^[a-z]{3,20}$/.test(w))
));

const elements = {
  score: document.getElementById('score'),
  best: document.getElementById('best'),
  time: document.getElementById('time'),
  startBtn: document.getElementById('startBtn'),
  newRoundBtn: document.getElementById('newRoundBtn'),
  difficulty: document.getElementById('difficulty'),
  scrambled: document.getElementById('scrambled'),
  answerInput: document.getElementById('answerInput'),
  checkBtn: document.getElementById('checkBtn'),
  shuffleBtn: document.getElementById('shuffleBtn'),
  hintBtn: document.getElementById('hintBtn'),
  message: document.getElementById('message'),
};

const storage = {
  getBest(){
    const val = localStorage.getItem('scramble.best');
    return Number.isFinite(Number(val)) ? Number(val) : 0;
  },
  setBest(score){
    localStorage.setItem('scramble.best', String(score));
  }
};

const gameState = {
  isPlaying: false,
  score: 0,
  best: storage.getBest(),
  timeLeft: ROUND_SECONDS,
  timerId: null,
  currentWord: '',
  currentScramble: '',
  usedIndices: new Set(),
  hintUsed: false,
};

elements.best.textContent = String(gameState.best);

function pickWordByDifficulty(diff){
  const [minLen, maxLen] = DIFFICULTY_TO_LENGTH[diff] || DIFFICULTY_TO_LENGTH.medium;
  // Try to avoid immediate repeats using usedIndices; reset if we exhaust
  const pool = CLEAN_WORDS
    .map((w, i) => ({ w, i }))
    .filter(({w,i}) => w.length >= minLen && w.length <= maxLen && !gameState.usedIndices.has(i));
  if(pool.length === 0){
    gameState.usedIndices.clear();
    return pickWordByDifficulty(diff);
  }
  const choice = pool[Math.floor(Math.random() * pool.length)];
  gameState.usedIndices.add(choice.i);
  return choice.w;
}

function shuffleString(str){
  const arr = str.split('');
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random() * (i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const shuffled = arr.join('');
  return (shuffled === str) ? shuffleString(str) : shuffled;
}

function renderTiles(letters, correctPrefixLen = 0){
  elements.scrambled.innerHTML = '';
  letters.split('').forEach((ch, idx) => {
    const el = document.createElement('div');
    el.className = 'tile';
    el.textContent = ch.toUpperCase();
    if(idx < correctPrefixLen){
      el.style.borderColor = '#2bd9a0';
      el.style.background = '#173329';
    }
    elements.scrambled.appendChild(el);
  });
}

function setMessage(text, tone){
  elements.message.textContent = text || '';
  elements.message.classList.remove('message--good', 'message--bad');
  if(tone === 'good') elements.message.classList.add('message--good');
  if(tone === 'bad') elements.message.classList.add('message--bad');
}

function startRound(){
  gameState.currentWord = pickWordByDifficulty(elements.difficulty.value);
  gameState.currentScramble = shuffleString(gameState.currentWord);
  gameState.hintUsed = false;
  renderTiles(gameState.currentScramble);
  elements.answerInput.value = '';
  elements.answerInput.placeholder = `Type a ${gameState.currentWord.length}-letter word`;
  elements.answerInput.focus();
  elements.hintBtn.disabled = false;
  elements.shuffleBtn.disabled = false;
  elements.checkBtn.disabled = false;
  elements.newRoundBtn.disabled = false;
  setMessage('');
}

function startGame(){
  if(gameState.isPlaying) return;
  gameState.isPlaying = true;
  gameState.score = 0;
  gameState.timeLeft = ROUND_SECONDS;
  elements.score.textContent = '0';
  elements.time.textContent = String(gameState.timeLeft);

  elements.startBtn.disabled = true;
  elements.difficulty.disabled = true;
  elements.answerInput.disabled = false;

  startRound();

  gameState.timerId = setInterval(() => {
    gameState.timeLeft -= 1;
    elements.time.textContent = String(gameState.timeLeft);
    if(gameState.timeLeft <= 0){
      endGame();
    }
  }, 1000);
}

function endGame(){
  if(gameState.timerId){
    clearInterval(gameState.timerId);
    gameState.timerId = null;
  }
  gameState.isPlaying = false;
  elements.startBtn.disabled = false;
  elements.difficulty.disabled = false;
  elements.answerInput.disabled = true;
  elements.checkBtn.disabled = true;
  elements.shuffleBtn.disabled = true;
  elements.hintBtn.disabled = true;
  elements.newRoundBtn.disabled = true;

  if(gameState.score > gameState.best){
    gameState.best = gameState.score;
    storage.setBest(gameState.best);
    elements.best.textContent = String(gameState.best);
    setMessage(`Time! New best: ${gameState.best}`, 'good');
  } else {
    setMessage(`Time! Final score: ${gameState.score}`);
  }
}

function applyHint(){
  if(!gameState.isPlaying || gameState.hintUsed) return;
  gameState.hintUsed = true;
  const firstLetter = gameState.currentWord[0];
  elements.answerInput.value = firstLetter;
  renderTiles(gameState.currentScramble, 1);
  // Deduct points, but not below zero
  gameState.score = Math.max(0, gameState.score - HINT_COST);
  elements.score.textContent = String(gameState.score);
  setMessage(`Hint used (-${HINT_COST})`);
  elements.answerInput.focus();
}

function checkAnswer(){
  if(!gameState.isPlaying) return;
  const guess = elements.answerInput.value.trim().toLowerCase();
  if(!guess) return;

  if(guess === gameState.currentWord){
    const gain = gameState.currentWord.length;
    gameState.score += gain;
    elements.score.textContent = String(gameState.score);
    setMessage(`+${gain}!`, 'good');
    startRound();
  } else {
    setMessage('Try again', 'bad');
  }
}

function shuffleTiles(){
  if(!gameState.isPlaying) return;
  gameState.currentScramble = shuffleString(gameState.currentWord);
  renderTiles(gameState.currentScramble, gameState.hintUsed ? 1 : 0);
}

// Wire up events
elements.startBtn.addEventListener('click', startGame);

elements.newRoundBtn.addEventListener('click', () => {
  if(!gameState.isPlaying) return;
  setMessage('Skipped');
  startRound();
});

elements.checkBtn.addEventListener('click', checkAnswer);

elements.answerInput.addEventListener('keydown', (e) => {
  if(e.key === 'Enter'){
    checkAnswer();
  }
});

elements.hintBtn.addEventListener('click', applyHint);

elements.shuffleBtn.addEventListener('click', shuffleTiles);

// Keyboard shortcuts for power users
window.addEventListener('keydown', (e) => {
  if(!gameState.isPlaying) return;
  if(e.key === 'h') applyHint();
  if(e.key === 's') shuffleTiles();
  if(e.key === 'Escape') elements.answerInput.blur();
});