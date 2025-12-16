/* Word Scramble Game - Bahasa Indonesia (anak SD) */

// Kata-kata (pilih yang cocok untuk SD)
// Semua kata huruf kecil untuk memudahkan perbandingan
const WORDS = [
  // ===== HEWAN =====
  "kucing","kelinci","gajah","singa","ikan","burung","ular","kuda","kambing","ayam",
  "anjing","harimau","macan","serigala","beruang","monyet","gorila","orangutan",
  "buaya","kura-kura","katak","bebek","angsa","elang","merpati","kelelawar",
  "lumba-lumba","paus","hiu","udang","kepiting","cumi-cumi","gurita",
  "sapi","kerbau","domba","babi","rusa","kijang","zebra","unta",
  "lebah","semut","kupu-kupu","nyamuk","lalat","belalang","jangkrik",

  // ===== BUAH =====
  "apel","pisang","jeruk","mangga","nanas","semangka","anggur","pepaya","salak","melon",
  "durian","rambutan","duku","langsat","sirsak","alpukat","jambu","jambuair",
  "jambubiji","lemon","limau","stroberi","blueberi","raspberi","ceri",
  "pir","persik","plum","kiwi","markisa","delima","kelapa","kurma",
  "manggis","kedondong","sawo","cempedak","nangka","buah naga","apel hijau",

  // ===== BENDA =====
  "meja","kursi","pensil","buku","tas","jam","pintu","jendela","sepatu","topi",
  "lemari","kasur","bantal","selimut","handphone","televisi","radio","komputer",
  "laptop","mouse","keyboard","monitor","charger","kabel","stopkontak",
  "kipas","ac","lampu","saklar","cermin","rak","ember","sapu","pel",
  "piring","gelas","sendok","garpu","pisau","kompor","wajan","panci",
  "botol","payung","kacamata","helm","sabuk","dompet","kunci"
];


// Config
const TOTAL_ROUNDS = 10;
const INITIAL_LIVES = 3;

// State
let pool = []; // kata yang akan dipakai
let current = null;
let round = 0;
let score = 0;
let correctCount = 0, wrongCount = 0;
let lives = INITIAL_LIVES;
let highscore = Number(localStorage.getItem('ws_highscore')||0);

// DOM
const shuffledEl = document.getElementById('shuffled');
const guessInput = document.getElementById('guessInput');
const checkBtn = document.getElementById('checkBtn');
const skipBtn = document.getElementById('skipBtn');
const hintBtn = document.getElementById('hintBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');

const scoreEl = document.getElementById('score');
const roundEl = document.getElementById('round');
const totalEl = document.getElementById('total');
const livesWrap = document.getElementById('livesWrap');
const correctEl = document.getElementById('correctCount');
const wrongEl = document.getElementById('wrongCount');
const highEl = document.getElementById('highscore');
const levelLabel = document.getElementById('levelLabel');

totalEl.textContent = TOTAL_ROUNDS;
highEl.textContent = highscore;

function pickWords() {
  // shuffle words and pick TOTAL_ROUNDS unique
  const arr = WORDS.slice();
  for (let i = arr.length -1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, TOTAL_ROUNDS);
}

function shuffleWord(word) {
  // fisher-yates shuffle letters
  const letters = word.split('');
  for (let i = letters.length-1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  // ensure not same as original (if same, shuffle again)
  if (letters.join('') === word && word.length > 1) return shuffleWord(word);
  return letters;
}

function startGame() {
  pool = pickWords();
  round = 0;
  score = 0; correctCount = 0; wrongCount = 0;
  lives = INITIAL_LIVES;
  updateUI();
  nextRound();
}

function resetGame() {
  pool = [];
  round = 0;
  score = 0;
  correctCount=0; wrongCount=0;
  lives = INITIAL_LIVES;
  updateUI();
  clearBoard();
  alert('Permainan direset. Tekan "Mulai Permainan" untuk mulai lagi.');
}

function nextRound() {
  if (round >= TOTAL_ROUNDS) {
    endGame();
    return;
  }
  current = pool[round];
  round++;
  roundEl.textContent = round;
  shuffleAndRender(current);
  guessInput.value = '';
  guessInput.focus();
}

function shuffleAndRender(word) {
  let letters = shuffleWord(word);
  renderLetters(letters);
  // update level label based on word length (simple)
  if (word.length <= 4) levelLabel.textContent = 'Mudah';
  else if (word.length <= 6) levelLabel.textContent = 'Sedang';
  else levelLabel.textContent = 'Sulit';
}

function renderLetters(letters) {
  shuffledEl.innerHTML = '';
  // create letter elements
  letters.forEach((l, idx) => {
    const span = document.createElement('div');
    span.className = 'letter';
    span.textContent = l.toUpperCase();
    // click to append to input
    span.addEventListener('click', () => {
      // append letter to input
      guessInput.value = guessInput.value + l;
      guessInput.focus();
    });
    shuffledEl.appendChild(span);
  });
}

function clearBoard() {
  shuffledEl.innerHTML = '';
  guessInput.value = '';
}

function checkAnswer() {
  if (!current) return;
  const ans = guessInput.value.trim().toLowerCase();
  if (!ans) return;
  if (ans === current.toLowerCase()) {
    // correct
    score += 100;
    correctCount++;
    showToast('Benar! +100', 'ok');
    nextRoundOrEnd();
  } else {
    // wrong
    score -= 20;
    if (score < 0) score = 0;
    wrongCount++;
    lives--;
    showToast('Salah! -20', 'bad');
    if (lives <= 0) {
      endGame();
    } else {
      updateUI();
      // keep playing same round or skip? we keep same round so player can try again
    }
  }
  updateUI();
}

function nextRoundOrEnd() {
  updateUI();
  // small delay for celebration
  setTimeout(() => {
    if (round >= TOTAL_ROUNDS) endGame(); else nextRound();
  }, 600);
}

function skipWord() {
  // penalty small
  score -= 40;
  if (score < 0) score = 0;
  wrongCount++;
  showToast('Dilewati! -40', 'bad');
  if (lives <= 0) endGame();
  else nextRoundOrEnd();
}

function hintOneLetter() {
  if (!current) return;
  // reveal one letter in the correct position by pre-filling input
  let input = guessInput.value.trim().toLowerCase();
  for (let i=0;i<current.length;i++){
    const needed = current[i];
    if (input[i] !== needed) {
      // fill that letter at position i
      // if input shorter than i, pad with existing then append letter
      let newVal = input;
      if (newVal.length < i) newVal = newVal.padEnd(i, '_');
      newVal = newVal.substring(0,i) + needed;
      guessInput.value = newVal;
      // cost for hint
      score = Math.max(0, score - 15);
      showToast('Hint diberikan -15', 'bad');
      updateUI();
      return;
    }
  }
  showToast('Sudah lengkap, coba cek!', 'ok');
}

function endGame() {
  // update highscore
  if (score > highscore) {
    highscore = score;
    localStorage.setItem('ws_highscore', highscore);
    highEl.textContent = highscore;
  }
  updateUI();
  const message = `Permainan selesai!\nSkor: ${score}\nBenar: ${correctCount}\nSalah: ${wrongCount}\nHighscore: ${highscore}`;
  setTimeout(()=>{ alert(message); }, 150);
  // reset current so no more actions
  current = null;
  clearBoard();
}

// UI helpers
function updateUI() {
  scoreEl.textContent = score;
  correctEl.textContent = correctCount;
  wrongEl.textContent = wrongCount;
  livesWrap.innerHTML = '';
  for (let i=0;i<lives;i++){
    const d = document.createElement('div');
    d.className = 'heart';
    d.textContent = '❤';
    livesWrap.appendChild(d);
  }
  highEl.textContent = highscore;
}

// small toast using temporary element
function showToast(text, kind='ok') {
  const t = document.createElement('div');
  t.style.position = 'fixed';
  t.style.left = '50%';
  t.style.transform = 'translateX(-50%)';
  t.style.bottom = '28px';
  t.style.padding = '10px 16px';
  t.style.borderRadius = '999px';
  t.style.fontWeight = '800';
  t.style.color = '#fff';
  t.style.zIndex = 9999;
  t.style.boxShadow = '0 8px 30px rgba(7,32,58,0.12)';
  if (kind === 'ok') { t.style.background = 'linear-gradient(90deg,#34d399,#10b981)'; }
  else { t.style.background = 'linear-gradient(90deg,#fb7185,#f97316)'; }
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(()=>{ t.style.opacity = '0'; t.style.transform = 'translateX(-50%) translateY(20px)'; }, 900);
  setTimeout(()=>{ try{ document.body.removeChild(t);}catch(e){} }, 1400);
}

// Event bindings
checkBtn.addEventListener('click', checkAnswer);
guessInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') checkAnswer();
});
skipBtn.addEventListener('click', skipWord);
hintBtn.addEventListener('click', hintOneLetter);
shuffleBtn.addEventListener('click', () => {
  if (!current) return;
  shuffleAndRender(current);
  showToast('Huruf diacak kembali', 'ok');
});
startBtn.addEventListener('click', () => {
  startGame();
  startBtn.disabled = true;
});
resetBtn.addEventListener('click', () => {
  if (confirm('Reset permainan?')) {
    startBtn.disabled = false;
    resetGame();
  }
});

// initialize small UI
updateUI();

// Helpful: if posting inside Blogger, ensure script runs after DOM loaded
document.addEventListener('DOMContentLoaded', ()=>{ /* nothing for now */ });
