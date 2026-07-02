// الكلمات الافتراضية في حال لم يقم المستخدم بإدخال شيء
const DEFAULT_WORDS =[
  "الرحمن", "الرحيم", "الملك", "القدوس", "السلام", "المؤمن", "المهيمن", "العزيز", "الجبار", "المتكبر",
  "الخالق", "البارئ", "المصور", "الغفار", "القهار", "الوهاب", "الرزاق", "الفتاح", "العليم", "القابض",
  "الباسط", "الخافض", "الرافع", "المعز", "المذل", "السميع", "البصير", "الحكم", "العدل", "اللطيف",
  "الخبير", "الحليم", "العظيم", "الغفور", "الشكور", "العلي", "الكبير", "الحفيظ", "المقيت", "الحسيب",
  "الجليل", "الكريم", "الرقيب", "المجيب", "الواسع", "الحكيم", "الودود", "المجيد", "الباعث", "الشهيد",
  "الحق", "الوكيل", "القوي", "المتين", "الولي", "الحميد", "المحصي", "المبدئ", "المعيد", "المحيي",
  "المميت", "الحي", "القيوم", "الواجد", "الماجد", "الواحد", "الأحد", "الصمد", "القادر", "المقتدر",
  "المقدم", "المؤخر", "الأول", "الآخر", "الظاهر", "الباطن", "الوالي", "المتعالي", "البر", "التواب",
  "المنتقم", "العفو", "الرؤوف", "مالك الملك", "ذو الجلال والإكرام", "المقسط", "الجامع", "الغني", "المغني", "المانع",
  "الضار", "النافع", "النور", "الهادي", "البديع", "الباقي", "الوارث", "الرشيد", "الصبور"
];

// المصفوفة النشطة التي ستستخدمها اللعبة حالياً
let gameWords = [...DEFAULT_WORDS];

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score-val');
const livesEl = document.getElementById('lives-val');
const wordsInput = document.getElementById('custom-words-input');
const loadWordsBtn = document.getElementById('load-words-btn');

class Word {
    constructor(text, speed) {
        this.text = text;
        this.remainingText = text;
        this.x = Math.random() * (canvas.width - 150) + 75;
        this.y = 0;
        this.speed = speed;
        this.fontSize = 28;
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        ctx.font = `bold ${this.fontSize}px 'Segoe UI', Tahoma`;
        ctx.textAlign = "center";
        
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillText(this.text, this.x + 2, this.y + 2);

        if (game.targetWord === this) {
            ctx.fillStyle = "#e94560"; 
            ctx.fillText(this.remainingText, this.x, this.y);
        } else {
            ctx.fillStyle = "#ffffff"; 
            ctx.fillText(this.text, this.x, this.y);
        }
    }
}

class Game {
    constructor() {
        this.words = [];
        this.score = 0;
        this.lives = 3;
        this.targetWord = null;
        this.spawnRate = 2000;
        this.lastSpawn = 0;
        this.baseSpeed = 1;
        this.gameOver = false;
        this.animationFrameId = null; // للاحتفاظ بالأنيميشن عشان نقدر نوقفه ونعيده
    }

    init() {
        // فك تشابك الإيفنت حتى لا يتكرر عند عمل Restart
        window.removeEventListener('keydown', this.boundHandleInput);
        this.boundHandleInput = (e) => this.handleInput(e.key);
        window.addEventListener('keydown', this.boundHandleInput);
        
        this.resetGameTracker();
        this.loop(0);
    }

    resetGameTracker() {
        this.words = [];
        this.score = 0;
        this.lives = 3;
        this.targetWord = null;
        this.spawnRate = 2000;
        this.lastSpawn = 0;
        this.gameOver = false;
        scoreEl.innerText = this.score;
        livesEl.innerText = "♥♥♥";
    }

    spawnWord() {
        if (gameWords.length === 0) return; // حماية لو المصفوفة فاضية
        const randomIndex = Math.floor(Math.random() * gameWords.length);
        const text = gameWords[randomIndex];
        const speed = this.baseSpeed + (this.score / 100); 
        this.words.push(new Word(text, speed));
    }

    handleInput(key) {
        if (this.gameOver) return;

        if (!this.targetWord) {
            this.targetWord = this.words.find(w => w.remainingText.startsWith(key));
        }

        if (this.targetWord && this.targetWord.remainingText.startsWith(key)) {
            this.targetWord.remainingText = this.targetWord.remainingText.substring(1);

            if (this.targetWord.remainingText.length === 0) {
                this.words = this.words.filter(w => w !== this.targetWord);
                this.targetWord = null;
                this.score += 10;
                scoreEl.innerText = this.score;
            }
        }
    }

    update(timestamp) {
        if (timestamp - this.lastSpawn > this.spawnRate) {
            this.spawnWord();
            this.lastSpawn = timestamp;
            if (this.spawnRate > 800) this.spawnRate -= 20;
        }

        for (let i = this.words.length - 1; i >= 0; i--) {
            this.words[i].update();

            if (this.words[i].y > canvas.height) {
                if (this.words[i] === this.targetWord) this.targetWord = null;
                this.words.splice(i, 1);
                this.lives--;
                livesEl.innerText = "♥".repeat(this.lives);

                if (this.lives <= 0) {
                    this.gameOver = true;
                }
            }
        }
    }

    draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        this.words.forEach(word => word.draw());

        if (this.gameOver) {
            ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = "#e94560";
            ctx.font = "bold 50px 'Segoe UI'";
            ctx.textAlign = "center";
            ctx.fillText("انتهت اللعبة!", canvas.width / 2, canvas.height / 2 - 20);

            ctx.fillStyle = "#ffffff";
            ctx.font = "24px 'Segoe UI'";
            ctx.fillText(`مجموع نقاطك: ${this.score}`, canvas.width / 2, canvas.height / 2 + 30);
        }
    }

    loop(timestamp) {
        if (!this.gameOver) {
            this.update(timestamp);
            this.draw();
            this.animationFrameId = requestAnimationFrame((t) => this.loop(t));
        } else {
            this.draw();
        }
    }
}

// --- نظام تحميل وحفظ الكلمات المخصصة ---

// 1. عند تشغيل الصفحة: التأكد لو فيه كلمات محفوظة في الـ LocalStorage
const savedWords = localStorage.getItem('custom_typing_words');
if (savedWords) {
    wordsInput.value = savedWords;
    parseAndSetWords(savedWords);
}

// 2. دالة تنظيف وتقطيع النص إلى كلمات
function parseAndSetWords(text) {
    // تقطيع النص بناء على المسافات، الفواصل، أو السطور الجديدة، مع إزالة الفراغات الزائدة
    const parsed = text.split(/[\s,،\n]+/).filter(word => word.trim().length > 0);
    if (parsed.length > 0) {
        gameWords = parsed;
    } else {
        gameWords = [...DEFAULT_WORDS]; // الرجوع للافتراضي لو الصندوق فاضي
    }
}

// 3. حدث الضغط على زر التحميل
loadWordsBtn.addEventListener('click', () => {
    const textInput = wordsInput.value;
    
    // حفظ الكلمات في المتصفح عشان متضيعش لو عمل ريفريش
    localStorage.setItem('custom_typing_words', textInput);
    
    // تحديث الكلمات
    parseAndSetWords(textInput);
    
    // إيقاف اللوب القديم وتشغيل اللعبة من جديد
    if (game.animationFrameId) cancelAnimationFrame(game.animationFrameId);
    game.init();
    
    // سحب الفوكس من الزرار عشان الكيبورد يكتب في اللعبة علطول
    loadWordsBtn.blur(); 
});


// تشغيل اللعبة لأول مرة
const game = new Game();
game.init();