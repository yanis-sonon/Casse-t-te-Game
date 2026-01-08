// Jeu AzerType - Version avancée
class AzerTypeGame {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = 60;
        this.wordsTyped = 0;
        this.currentWord = '';
        this.difficulty = 'normal';
        this.combo = 0;
        this.streak = 0;
        this.gameInterval = null;
        this.wordsDatabase = {
            facile: [
                "chat", "maison", "table", "soleil", "fleur", "école", "livre",
                "couleur", "musique", "argent", "nature", "pomme", "banane", "orange",
                "voiture", "jardin", "chanson", "montagne", "rivière", "forêt",
                "ordinateur", "clavier", "souris", "écran", "internet", "programme",
                "langage", "développement", "application", "jeu"
            ],
            normal: [
                "programmation", "ordinateur", "algorithmique", "développement",
                "interface", "séquence", "élémentaire", "constitution", "révolution",
                "organisation", "communication", "transformation", "caractéristique",
                "responsabilité", "international", "technologie", "performance",
                "optimisation", "configuration", "virtualisation"
            ],
            difficile: [
                "anticonstitutionnellement", "hippopotomonstrosesquippedaliophobie",
                "dichlorodiphényltrichloroéthane", "hexakosioihexekontahexaphobie",
                "otorhinolaryngologiste", "électroencéphalographie", "incompréhensibilité",
                "psychopharmacologie", "thermoélectromotrice", "immunodéficience"
            ],
            phrases: [
                "Le chat saute sur la table en bois",
                "JavaScript est un langage de programmation",
                "Le soleil brille dans le ciel bleu",
                "La programmation nécessite de la logique",
                "Les algorithmes sont essentiels en informatique"
            ]
        };
        
        this.init();
    }

    init() {
        console.log('AzerType avancé initialisé');
        this.renderGame();
        this.bindEvents();
        this.loadSavedState();
    }

    renderGame() {
        const gameContent = document.getElementById('gameContent');
        gameContent.innerHTML = `
            <div class="game-container">
                <div class="game-stats-bar">
                    <div class="stat">
                        <i class="fas fa-trophy"></i>
                        <span>Niveau: <strong id="level">${this.level}</strong></span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-bolt"></i>
                        <span>Combo: <strong id="combo">0</strong></span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-fire"></i>
                        <span>Streak: <strong id="streak">0</strong></span>
                    </div>
                </div>

                <div class="word-container">
                    <div class="word-display" id="wordDisplay">
                        <div class="word-main" id="currentWord">Prêt ?</div>
                        <div class="word-info">
                            <span id="wordLength">- lettres</span>
                            <span id="wordDifficulty">Difficulté: Normal</span>
                        </div>
                    </div>
                    
                    <div class="input-container">
                        <input type="text" id="wordInput" placeholder="Commencez à taper..." autocomplete="off" disabled>
                        <div class="progress-container">
                            <div class="progress-bar" id="progressBar"></div>
                        </div>
                    </div>
                </div>

                <div class="controls">
                    <button id="azertypeStartBtn" class="btn btn-primary">
                        <i class="fas fa-play"></i> Démarrer
                    </button>
                    <button id="azertypePauseBtn" class="btn btn-secondary" disabled>
                        <i class="fas fa-pause"></i> Pause
                    </button>
                    <div class="difficulty-selector">
                        <label>Difficulté:</label>
                        <select id="difficultySelect">
                            <option value="facile">Facile</option>
                            <option value="normal" selected>Normal</option>
                            <option value="difficile">Difficile</option>
                            <option value="phrases">Phrases</option>
                        </select>
                    </div>
                </div>

                <div class="instructions">
                    <h3><i class="fas fa-lightbulb"></i> Conseils</h3>
                    <ul>
                        <li>Maintenez un combo pour multiplier vos points</li>
                        <li>Ne faites pas d'erreur pour garder votre streak</li>
                        <li>Les phrases donnent plus de points</li>
                        <li>La difficulté augmente automatiquement</li>
                    </ul>
                </div>

                <div id="message" class="message" style="display: none;"></div>
            </div>
        `;
    }

    bindEvents() {
        // Démarrer
        const startBtn = document.getElementById('azertypeStartBtn');
        if (startBtn) startBtn.addEventListener('click', () => this.startGame());
        
        // Pause
        const pauseBtn = document.getElementById('azertypePauseBtn');
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.togglePause());
        
        // Input
        const input = document.getElementById('wordInput');
        input.addEventListener('input', (e) => this.checkInput(e.target.value));
        input.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') this.checkWord(input.value);
        });
        
        // Difficulté
        document.getElementById('difficultySelect').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.generateNewWord();
        });
        
        // Sauvegarde auto
        window.addEventListener('beforeunload', () => {
            if (this.gameInterval) this.saveState();
        });
    }

    startGame() {
        if (this.gameInterval) return;
        
        this.score = 0;
        this.timeLeft = 60;
        this.wordsTyped = 0;
        this.combo = 0;
        this.streak = 0;
        this.level = 1;
        
        // Activer l'input
        const input = document.getElementById('wordInput');
        input.disabled = false;
        input.focus();
        
        // Changer le bouton
        const startBtnEl = document.getElementById('azertypeStartBtn');
        const pauseBtnEl = document.getElementById('azertypePauseBtn');
        if (startBtnEl) startBtnEl.disabled = true;
        if (pauseBtnEl) pauseBtnEl.disabled = false;
        
        // Générer premier mot
        this.generateNewWord();
        
        // Démarrer le timer
        this.gameInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            
            // Mettre à jour la barre de progression
            const progress = (60 - this.timeLeft) / 60 * 100;
            document.getElementById('progressBar').style.width = `${progress}%`;
            
            if (this.timeLeft <= 0) {
                this.endGame();
            }
            
            // Augmenter la difficulté automatiquement
            if (this.wordsTyped % 10 === 0 && this.wordsTyped > 0) {
                this.levelUp();
            }
        }, 1000);
        
        this.updateDisplay();
        this.showMessage('Go ! Tapez le mot le plus vite possible !', 'info');
    }

    generateNewWord() {
        const wordList = this.wordsDatabase[this.difficulty];
        this.currentWord = wordList[Math.floor(Math.random() * wordList.length)];
        
        document.getElementById('currentWord').textContent = this.currentWord;
        document.getElementById('wordLength').textContent = `${this.currentWord.length} lettres`;
        document.getElementById('wordDifficulty').textContent = `Difficulté: ${this.difficulty.charAt(0).toUpperCase() + this.difficulty.slice(1)}`;
        
        // Réinitialiser l'input
        document.getElementById('wordInput').value = '';
    }

    checkInput(input) {
        const currentWord = this.currentWord.toLowerCase();
        const userInput = input.toLowerCase();
        
        // Vérifier la correspondance lettre par lettre
        if (userInput === currentWord.slice(0, userInput.length)) {
            document.getElementById('wordInput').style.borderColor = '#2ecc71';
            if (userInput === currentWord) {
                this.completeWord();
            }
        } else {
            document.getElementById('wordInput').style.borderColor = '#e74c3c';
            this.combo = 0; // Réinitialiser le combo en cas d'erreur
        }
        
        this.updateComboDisplay();
    }

    completeWord() {
        // Calculer le score
        let wordScore = this.currentWord.length * 5;
        
        // Bonus de difficulté
        const difficultyMultipliers = {
            facile: 1,
            normal: 1.5,
            difficile: 2,
            phrases: 3
        };
        
        wordScore *= difficultyMultipliers[this.difficulty];
        
        // Bonus de combo
        wordScore *= (1 + this.combo * 0.1);
        
        // Bonus de streak
        if (this.streak >= 5) {
            wordScore *= 1.5;
        }
        
        this.score += Math.round(wordScore);
        this.wordsTyped++;
        this.combo++;
        this.streak++;
        
        // Afficher le gain de points
        this.showMessage(`+${Math.round(wordScore)} points ! Combo: x${this.combo}`, 'success');
        
        // Générer un nouveau mot
        setTimeout(() => {
            this.generateNewWord();
            this.updateDisplay();
        }, 300);
    }

    levelUp() {
        this.level++;
        this.timeLeft += 10; // Bonus de temps
        
        // Changer automatiquement la difficulté
        if (this.level % 3 === 0 && this.difficulty !== 'phrases') {
            const difficulties = ['facile', 'normal', 'difficile', 'phrases'];
            const currentIndex = difficulties.indexOf(this.difficulty);
            if (currentIndex < difficulties.length - 1) {
                this.difficulty = difficulties[currentIndex + 1];
                document.getElementById('difficultySelect').value = this.difficulty;
            }
        }
        
        this.showMessage(`Niveau ${this.level} ! +10 secondes`, 'success');
        this.updateDisplay();
    }

    updateDisplay() {
        const levelEl = document.getElementById('level');
        const comboEl = document.getElementById('combo');
        const streakEl = document.getElementById('streak');
        const currentScoreEl = document.getElementById('currentScore');
        const timerEl = document.getElementById('timer');

        if (levelEl) levelEl.textContent = this.level;
        if (comboEl) comboEl.textContent = this.combo;
        if (streakEl) streakEl.textContent = this.streak;
        
        // Mettre à jour le score et timer dans l'en-tête
        if (currentScoreEl) currentScoreEl.textContent = `Score: ${this.score}`;
        if (timerEl) timerEl.textContent = `Temps: ${this.timeLeft}s`;
    }

    updateComboDisplay() {
        const comboElement = document.getElementById('combo');
        if (this.combo >= 5) {
            comboElement.style.color = '#f1c40f';
            comboElement.style.animation = 'pulse 0.5s infinite';
        } else if (this.combo >= 3) {
            comboElement.style.color = '#e67e22';
        } else {
            comboElement.style.color = '';
            comboElement.style.animation = '';
        }
    }

    togglePause() {
        if (!this.gameInterval) return;
        
        if (this.isPaused) {
            // Reprendre
            this.gameInterval = setInterval(() => this.updateGame(), 1000);
            const pauseBtnEl2 = document.getElementById('azertypePauseBtn');
            if (pauseBtnEl2) pauseBtnEl2.innerHTML = '<i class="fas fa-pause"></i> Pause';
            document.getElementById('wordInput').disabled = false;
            this.isPaused = false;
        } else {
            // Mettre en pause
            clearInterval(this.gameInterval);
            this.gameInterval = null;
            const pauseBtnEl3 = document.getElementById('azertypePauseBtn');
            if (pauseBtnEl3) pauseBtnEl3.innerHTML = '<i class="fas fa-play"></i> Reprendre';
            document.getElementById('wordInput').disabled = true;
            this.isPaused = true;
            this.saveState();
        }
    }

    endGame() {
        clearInterval(this.gameInterval);
        this.gameInterval = null;
        
        // Calculer le score final
        const finalScore = this.score + (this.streak * 10) + (this.level * 50);
        
        // Sauvegarder le score
        if (typeof StorageManager !== 'undefined') {
            StorageManager.saveScore('azertype', finalScore);
        }
        
        // Afficher l'écran de fin
        document.getElementById('gameContent').innerHTML = `
            <div class="game-over">
                <h2>⏱️ Temps écoulé !</h2>
                
                <div class="final-stats">
                    <div class="stat-final">
                        <h3>Score Final</h3>
                        <p class="big-number">${finalScore}</p>
                    </div>
                    
                    <div class="stats-grid">
                        <div class="stat-item">
                            <i class="fas fa-font"></i>
                            <span>Mots tapés: ${this.wordsTyped}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-chart-line"></i>
                            <span>Meilleur combo: ${this.combo}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-fire"></i>
                            <span>Streak final: ${this.streak}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-layer-group"></i>
                            <span>Niveau atteint: ${this.level}</span>
                        </div>
                    </div>
                </div>
                
                <div class="actions">
                    <button onclick="new AzerTypeGame().init()" class="btn btn-primary">
                        <i class="fas fa-redo"></i> Rejouer
                    </button>
                    <button onclick="returnToMenu()" class="btn btn-secondary">
                        <i class="fas fa-home"></i> Menu
                    </button>
                </div>
                
                <div class="tips">
                    <h4><i class="fas fa-trophy"></i> Pour améliorer votre score:</h4>
                    <ul>
                        <li>Essayez le mode "phrases"</li>
                        <li>Maintenez un combo de 5+ pour x2 points</li>
                        <li>Ne faites pas d'erreur pour garder le streak</li>
                    </ul>
                </div>
            </div>
        `;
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

    saveState() {
        if (typeof StorageManager !== 'undefined') {
            StorageManager.saveGameState('azertype', {
                score: this.score,
                level: this.level,
                timeLeft: this.timeLeft,
                wordsTyped: this.wordsTyped,
                combo: this.combo,
                streak: this.streak,
                difficulty: this.difficulty
            });
        }
    }

    loadSavedState() {
        if (typeof StorageManager !== 'undefined') {
            const saved = StorageManager.loadGameState('azertype');
            if (saved) {
                // Charger l'état sauvegardé
                this.score = saved.score || 0;
                this.level = saved.level || 1;
                this.timeLeft = saved.timeLeft || 60;
                this.wordsTyped = saved.wordsTyped || 0;
                this.combo = saved.combo || 0;
                this.streak = saved.streak || 0;
                this.difficulty = saved.difficulty || 'normal';
                
                this.updateDisplay();
                
                // Proposer de reprendre
                if (this.timeLeft > 0) {
                    this.showMessage('Partie en cours trouvée. Cliquez sur Démarrer pour reprendre.', 'info');
                }
            }
        }
    }
}

// Initialiser le jeu
function initAzerType() {
    new AzerTypeGame();
}