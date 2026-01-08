// Jeu Devinette - Version complexe
class DevinetteGame {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = 45;
        this.attempts = 5;
        this.currentRiddle = null;
        this.gameInterval = null;
        this.hintUsed = false;
        this.correctStreak = 0;
        
        this.riddles = [
            // Niveau 1
            {
                question: "Je suis toujours devant toi mais tu ne peux jamais me voir. Qui suis-je ?",
                answer: "avenir",
                category: "Philosophie",
                hint: "Il est lié au temps qui vient"
            },
            {
                question: "Plus on m'enlève, plus je deviens grand. Qui suis-je ?",
                answer: "trou",
                category: "Logique",
                hint: "Pense à quelque chose de creux"
            },
            {
                question: "Je peux être brisé sans être tenu. Qui suis-je ?",
                answer: "promesse",
                category: "Abstrait",
                hint: "Cela concerne un engagement"
            },
            // Niveau 2
            {
                question: "Qu'est-ce qui a des villes mais pas de maisons, des forêts mais pas d'arbres, des rivières mais pas d'eau ?",
                answer: "carte",
                category: "Géographie",
                hint: "On l'utilise pour se repérer"
            },
            {
                question: "Je parle sans bouche et j'entends sans oreilles. Je n'ai pas de corps mais je vis avec le vent. Qui suis-je ?",
                answer: "echo",
                category: "Nature",
                hint: "C'est un phénomène sonore"
            },
            // Niveau 3
            {
                question: "Je suis pris dans une bouteille mais je ne suis pas du vin. Je suis dans un cœur mais je ne suis pas de l'amour. Je suis dans une boîte mais je ne suis pas un cadeau. Qui suis-je ?",
                answer: "lettre",
                category: "Abstrait",
                hint: "Pense à l'alphabet"
            },
            {
                question: "Plus je suis sec, plus je suis mouillé. Qui suis-je ?",
                answer: "serviette",
                category: "Logique",
                hint: "On l'utilise après la douche"
            },
            // Niveau 4
            {
                question: "Je peux traverser le verre sans le briser. Qui suis-je ?",
                answer: "lumière",
                category: "Science",
                hint: "C'est lié à la vision"
            },
            {
                question: "J'ai des aiguilles mais je ne sais pas coudre, j'ai des chiffres mais je ne sais pas compter. Qui suis-je ?",
                answer: "horloge",
                category: "Objets",
                hint: "Ça indique l'heure"
            }
        ];
        
        this.init();
    }

    init() {
        console.log('Devinette complexe initialisé');
        this.renderGame();
        this.bindEvents();
        this.loadSavedState();
    }

    renderGame() {
        const gameContent = document.getElementById('gameContent');
        gameContent.innerHTML = `
            <div class="game-container">
                <div class="stats-header">
                    <div class="stat">
                        <i class="fas fa-brain"></i>
                        <span>Niveau: <strong id="level">${this.level}</strong></span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-lightbulb"></i>
                        <span>Streak: <strong id="streak">0</strong></span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-heart"></i>
                        <span>Vies: <strong id="attempts">${this.attempts}</strong></span>
                    </div>
                </div>

                <div class="riddle-container">
                    <div class="riddle-category" id="category">
                        Catégorie: -
                    </div>
                    
                    <div class="riddle-question" id="riddleQuestion">
                        Prêt pour une énigme ?
                    </div>
                    
                    <div class="hint-section">
                        <button id="hintBtn" class="btn btn-small" disabled>
                            <i class="fas fa-lightbulb"></i> Indice (coûte 30s)
                        </button>
                        <div id="hintText" class="hint-text"></div>
                    </div>
                </div>

                <div class="answer-section">
                    <input type="text" id="answerInput" placeholder="Votre réponse..." autocomplete="off" disabled>
                    <button id="submitBtn" class="btn btn-primary" disabled>
                        <i class="fas fa-check"></i> Valider
                    </button>
                </div>

                <div class="controls">
                    <button id="startBtn" class="btn btn-primary">
                        <i class="fas fa-play"></i> Démarrer
                    </button>
                    <button id="skipBtn" class="btn btn-secondary" disabled>
                        <i class="fas fa-forward"></i> Passer (-100 pts)
                    </button>
                </div>

                <div class="game-info">
                    <div class="info-box">
                        <h4><i class="fas fa-star"></i> Points gagnés:</h4>
                        <ul>
                            <li>Réponse correcte: +100 à +500 pts</li>
                            <li>Sans indice: x1.5 bonus</li>
                            <li>Streak: +50 pts par énigme</li>
                            <li>Temps restant: bonus jusqu'à +200 pts</li>
                        </ul>
                    </div>
                </div>

                <div id="message" class="message" style="display: none;"></div>
            </div>
        `;
    }

    bindEvents() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('submitBtn').addEventListener('click', () => this.checkAnswer());
        document.getElementById('skipBtn').addEventListener('click', () => this.skipRiddle());
        document.getElementById('hintBtn').addEventListener('click', () => this.useHint());
        
        const input = document.getElementById('answerInput');
        input.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') this.checkAnswer();
        });
    }

    startGame() {
        if (this.gameInterval) return;
        
        // Activer les contrôles
        document.getElementById('answerInput').disabled = false;
        document.getElementById('submitBtn').disabled = false;
        document.getElementById('skipBtn').disabled = false;
        document.getElementById('hintBtn').disabled = false;
        document.getElementById('startBtn').disabled = true;
        
        // Démarrer le timer
        this.gameInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            
            if (this.timeLeft <= 0) {
                this.timeUp();
            }
        }, 1000);
        
        // Premier énigme
        this.generateNewRiddle();
        this.updateDisplay();
    }

    generateNewRiddle() {
        // Filtrer les énigmes par niveau
        const availableRiddles = this.riddles.filter(r => {
            const riddleLevel = Math.min(Math.floor(this.riddles.indexOf(r) / 3) + 1, 4);
            return riddleLevel <= this.level;
        });
        
        this.currentRiddle = availableRiddles[Math.floor(Math.random() * availableRiddles.length)];
        this.hintUsed = false;
        
        // Afficher l'énigme
        document.getElementById('riddleQuestion').textContent = this.currentRiddle.question;
        document.getElementById('category').textContent = `Catégorie: ${this.currentRiddle.category}`;
        document.getElementById('hintText').textContent = '';
        
        // Réinitialiser l'input
        document.getElementById('answerInput').value = '';
        document.getElementById('answerInput').focus();
    }

    checkAnswer() {
        const userAnswer = document.getElementById('answerInput').value.trim().toLowerCase();
        
        if (!userAnswer) {
            this.showMessage('Veuillez entrer une réponse', 'error');
            return;
        }
        
        if (userAnswer === this.currentRiddle.answer) {
            this.correctAnswer();
        } else {
            this.wrongAnswer();
        }
    }

    correctAnswer() {
        // Calculer les points
        let points = 100 + (this.level * 50);
        
        // Bonus pour le temps restant
        const timeBonus = Math.floor(this.timeLeft / 10) * 20;
        points += timeBonus;
        
        // Bonus sans indice
        if (!this.hintUsed) {
            points = Math.floor(points * 1.5);
        }
        
        // Bonus de streak
        this.correctStreak++;
        points += this.correctStreak * 50;
        
        this.score += points;
        this.showMessage(`Correct ! +${points} points (Streak: ${this.correctStreak})`, 'success');
        
        // Passer au niveau suivant
        if (this.correctStreak % 3 === 0) {
            this.levelUp();
        }
        
        // Prochaine énigme
        setTimeout(() => {
            this.generateNewRiddle();
            this.updateDisplay();
        }, 1500);
    }

    wrongAnswer() {
        this.attempts--;
        this.correctStreak = 0;
        
        if (this.attempts <= 0) {
            this.gameOver();
            return;
        }
        
        this.showMessage('Faux ! Essayez encore', 'error');
        this.updateDisplay();
        
        // Donner un indice automatique après 2 erreurs
        if (this.attempts <= 3 && !this.hintUsed) {
            setTimeout(() => {
                this.useHint(true); // Indice gratuit
            }, 1000);
        }
    }

    useHint(free = false) {
        if (!this.currentRiddle || this.hintUsed) return;
        
        if (!free) {
            // Coût en temps
            this.timeLeft = Math.max(10, this.timeLeft - 30);
        }
        
        this.hintUsed = true;
        document.getElementById('hintText').textContent = `Indice: ${this.currentRiddle.hint}`;
        document.getElementById('hintBtn').disabled = true;
        
        if (!free) {
            this.showMessage('Indice utilisé ! -30 secondes', 'warning');
        } else {
            this.showMessage('Indice gratuit !', 'info');
        }
        
        this.updateDisplay();
    }

    skipRiddle() {
        if (this.score >= 100) {
            this.score -= 100;
            this.correctStreak = 0;
            this.showMessage('Énigme passée ! -100 points', 'warning');
            this.generateNewRiddle();
            this.updateDisplay();
        } else {
            this.showMessage('Pas assez de points pour passer', 'error');
        }
    }

    levelUp() {
        this.level++;
        this.timeLeft += 20;
        this.attempts = Math.min(5, this.attempts + 1);
        
        this.showMessage(`Niveau ${this.level} atteint ! +20s et +1 vie`, 'success');
    }

    timeUp() {
        this.attempts--;
        this.correctStreak = 0;
        
        if (this.attempts <= 0) {
            this.gameOver();
        } else {
            this.showMessage('Temps écoulé !', 'warning');
            this.generateNewRiddle();
            this.timeLeft = 45;
            this.updateDisplay();
        }
    }

    gameOver() {
        clearInterval(this.gameInterval);
        this.gameInterval = null;
        
        // Sauvegarder le score
        if (typeof StorageManager !== 'undefined') {
            StorageManager.saveScore('devinette', this.score);
        }
        
        // Afficher l'écran de fin
        document.getElementById('gameContent').innerHTML = `
            <div class="game-over">
                <h2>🧠 Fin de partie !</h2>
                
                <div class="final-stats">
                    <div class="stat-final">
                        <h3>Score Final</h3>
                        <p class="big-number">${this.score}</p>
                    </div>
                    
                    <div class="stats-grid">
                        <div class="stat-item">
                            <i class="fas fa-layer-group"></i>
                            <span>Niveau: ${this.level}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-fire"></i>
                            <span>Meilleur streak: ${this.correctStreak}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-star"></i>
                            <span>Énigmes résolues: ${Math.floor(this.score / 100)}</span>
                        </div>
                    </div>
                </div>
                
                <div class="achievements">
                    <h4><i class="fas fa-trophy"></i> Récompenses:</h4>
                    ${this.getAchievements()}
                </div>
                
                <div class="actions">
                    <button onclick="new DevinetteGame().init()" class="btn btn-primary">
                        <i class="fas fa-redo"></i> Nouvelle partie
                    </button>
                    <button onclick="returnToMenu()" class="btn btn-secondary">
                        <i class="fas fa-home"></i> Menu
                    </button>
                </div>
            </div>
        `;
    }

    getAchievements() {
        let achievements = '';
        
        if (this.level >= 4) {
            achievements += '<p>🏆 Maître des énigmes (Niveau 4 atteint)</p>';
        }
        if (this.correctStreak >= 5) {
            achievements += '<p>🔥 Streak de feu (5 réponses consécutives)</p>';
        }
        if (this.score >= 1000) {
            achievements += '<p>💎 Score légendaire (1000+ points)</p>';
        }
        
        return achievements || '<p>Aucune récompense spéciale cette fois...</p>';
    }

    updateDisplay() {
        const levelEl = document.getElementById('level');
        const streakEl = document.getElementById('streak');
        const attemptsEl = document.getElementById('attempts');
        const currentScoreEl = document.getElementById('currentScore');
        const timerEl = document.getElementById('timer');

        if (levelEl) levelEl.textContent = this.level;
        if (streakEl) streakEl.textContent = this.correctStreak;
        if (attemptsEl) attemptsEl.textContent = this.attempts;
        if (currentScoreEl) currentScoreEl.textContent = `Score: ${this.score}`;
        if (timerEl) timerEl.textContent = `Temps: ${this.timeLeft}s`;

        // Mettre à jour les cœurs
        this.updateHearts();
    }

    updateHearts() {
        const hearts = ['❤️', '❤️', '❤️', '❤️', '❤️'];
        for (let i = 0; i < 5; i++) {
            hearts[i] = i < this.attempts ? '❤️' : '💔';
        }
        const attemptsEl = document.getElementById('attempts');
        if (attemptsEl) attemptsEl.innerHTML = hearts.join('');
    }

    showMessage(text, type) {
        const message = document.getElementById('message');
        message.textContent = text;
        message.className = `message message-${type}`;
        message.style.display = 'block';
        
        setTimeout(() => {
            message.style.display = 'none';
        }, 2000);
    }

    loadSavedState() {
        if (typeof StorageManager !== 'undefined') {
            const saved = StorageManager.loadGameState('devinette');
            if (saved) {
                this.score = saved.score || 0;
                this.level = saved.level || 1;
                this.timeLeft = saved.timeLeft || 45;
                this.attempts = saved.attempts || 5;
                this.correctStreak = saved.correctStreak || 0;
                
                this.updateDisplay();
                
                if (this.timeLeft > 0) {
                    this.showMessage('Partie en cours trouvée', 'info');
                }
            }
        }
    }

    saveState() {
        if (typeof StorageManager !== 'undefined' && this.gameInterval) {
            StorageManager.saveGameState('devinette', {
                score: this.score,
                level: this.level,
                timeLeft: this.timeLeft,
                attempts: this.attempts,
                correctStreak: this.correctStreak
            });
        }
    }
}

function initDevinette() {
    new DevinetteGame();
}