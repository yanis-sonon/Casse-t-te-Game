// Jeu Memory - Version challenge
class MemoryGame {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = 60;
        this.moves = 0;
        this.matchedPairs = 0;
        this.gameInterval = null;
        this.cards = [];
        this.flippedCards = [];
        this.canFlip = true;
        this.gridSize = 4;
        
        this.symbols = ['🍎', '🍌', '🍒', '🍇', '🍊', '🍓', '🍉', '🥭', '🍍', '🥥', '🥝', '🍑'];
        
        this.init();
    }

    init() {
        console.log('Memory challenge initialisé');
        this.renderGame();
        this.bindEvents();
        this.loadSavedState();
    }

    renderGame() {
        const gameContent = document.getElementById('gameContent');
        gameContent.innerHTML = `
            <div class="game-container">
                <div class="memory-header">
                    <div class="stat">
                        <i class="fas fa-layer-group"></i>
                        <span>Niveau: <strong id="level">${this.level}</strong></span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-exchange-alt"></i>
                        <span>Mouvements: <strong id="moves">0</strong></span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-check-circle"></i>
                        <span>Paires: <strong id="pairs">0/${this.gridSize * this.gridSize / 2}</strong></span>
                    </div>
                </div>

                <div class="memory-controls">
                    <button id="startBtn" class="btn btn-primary">
                        <i class="fas fa-play"></i> Démarrer
                    </button>
                    <button id="hintBtn" class="btn btn-secondary" disabled>
                        <i class="fas fa-eye"></i> Indice (2s)
                    </button>
                    <button id="shuffleBtn" class="btn btn-secondary" disabled>
                        <i class="fas fa-random"></i> Mélanger (50 pts)
                    </button>
                </div>

                <div class="memory-board" id="memoryBoard">
                    <!-- Les cartes seront générées ici -->
                </div>

                <div class="game-info">
                    <div class="info-box">
                        <h4><i class="fas fa-star"></i> Règles:</h4>
                        <ul>
                            <li>Trouvez toutes les paires avant la fin du temps</li>
                            <li>Chaque paire trouvée: +100 points</li>
                            <li>Bonus de temps: +10 points par seconde restante</li>
                            <li>Moins de mouvements = plus de bonus</li>
                        </ul>
                    </div>
                </div>

                <div id="message" class="message" style="display: none;"></div>
            </div>
        `;
        
        this.generateBoard();
    }

    generateBoard() {
        const board = document.getElementById('memoryBoard');
        board.innerHTML = '';
        board.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        
        // Créer les paires
        const pairs = this.gridSize * this.gridSize / 2;
        let symbols = this.symbols.slice(0, Math.min(pairs, this.symbols.length));
        
        // Dupliquer pour faire des paires
        let cardValues = [...symbols, ...symbols];
        
        // Mélanger
        for (let i = cardValues.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cardValues[i], cardValues[j]] = [cardValues[j], cardValues[i]];
        }
        
        // Créer les cartes
        this.cards = [];
        for (let i = 0; i < cardValues.length; i++) {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.index = i;
            card.dataset.value = cardValues[i];
            
            const front = document.createElement('div');
            front.className = 'card-front';
            front.textContent = cardValues[i];
            
            const back = document.createElement('div');
            back.className = 'card-back';
            back.innerHTML = '<i class="fas fa-question"></i>';
            
            card.appendChild(front);
            card.appendChild(back);
            
            card.addEventListener('click', () => this.flipCard(i));
            
            board.appendChild(card);
            this.cards.push({
                element: card,
                value: cardValues[i],
                flipped: false,
                matched: false
            });
        }
    }

    bindEvents() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('hintBtn').addEventListener('click', () => this.showHint());
        document.getElementById('shuffleBtn').addEventListener('click', () => this.shuffleBoard());
    }

    startGame() {
        if (this.gameInterval) return;
        
        // Réinitialiser le jeu
        this.score = 0;
        this.moves = 0;
        this.matchedPairs = 0;
        this.flippedCards = [];
        this.canFlip = true;
        
        // Activer les boutons
        document.getElementById('hintBtn').disabled = false;
        document.getElementById('shuffleBtn').disabled = false;
        document.getElementById('startBtn').disabled = true;
        
        // Démarrer le timer
        this.gameInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            
            if (this.timeLeft <= 0) {
                this.gameOver();
            }
        }, 1000);
        
        // Cacher toutes les cartes après 3 secondes
        setTimeout(() => {
            this.cards.forEach(card => {
                if (!card.matched) {
                    card.element.classList.remove('flipped');
                    card.flipped = false;
                }
            });
            this.canFlip = true;
        }, 3000);
        
        // Afficher toutes les cartes brièvement
        this.cards.forEach(card => {
            card.element.classList.add('flipped');
            card.flipped = true;
        });
        
        this.updateDisplay();
        this.showMessage('Mémorisez les cartes !', 'info');
    }

    flipCard(index) {
        if (!this.canFlip || this.gameInterval === null) return;
        
        const card = this.cards[index];
        
        if (card.flipped || card.matched || this.flippedCards.length >= 2) return;
        
        // Retourner la carte
        card.element.classList.add('flipped');
        card.flipped = true;
        this.flippedCards.push(card);
        
        // Si deux cartes sont retournées
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.canFlip = false;
            
            setTimeout(() => {
                this.checkMatch();
                this.canFlip = true;
            }, 1000);
            
            this.updateDisplay();
        }
    }

    checkMatch() {
        const [card1, card2] = this.flippedCards;
        
        if (card1.value === card2.value) {
            // Paire trouvée
            card1.matched = true;
            card2.matched = true;
            
            card1.element.classList.add('matched');
            card2.element.classList.add('matched');
            
            this.matchedPairs++;
            this.score += 100;
            
            // Bonus pour les paires rapides
            if (this.timeLeft > 45) {
                this.score += 50;
                this.showMessage('Paire rapide ! +50 bonus', 'success');
            } else {
                this.showMessage('Paire trouvée !', 'success');
            }
            
            // Vérifier si le jeu est terminé
            if (this.matchedPairs === this.gridSize * this.gridSize / 2) {
                this.levelComplete();
            }
        } else {
            // Pas une paire
            card1.element.classList.remove('flipped');
            card2.element.classList.remove('flipped');
            card1.flipped = false;
            card2.flipped = false;
            
            this.showMessage('Essayez encore !', 'error');
        }
        
        this.flippedCards = [];
        this.updateDisplay();
    }

    showHint() {
        if (this.timeLeft <= 2 || !this.canFlip) return;
        
        // Trouver une paire non découverte
        const unmatchedCards = this.cards.filter(card => !card.matched && !card.flipped);
        
        if (unmatchedCards.length >= 2) {
            // Montrer brièvement deux cartes qui forment une paire
            const values = unmatchedCards.map(c => c.value);
            const pairedValue = values.find((val, idx) => values.indexOf(val) !== idx);
            
            if (pairedValue) {
                const hintCards = unmatchedCards.filter(c => c.value === pairedValue).slice(0, 2);
                
                hintCards.forEach(card => {
                    card.element.classList.add('flipped');
                    card.flipped = true;
                });
                
                setTimeout(() => {
                    hintCards.forEach(card => {
                        card.element.classList.remove('flipped');
                        card.flipped = false;
                    });
                }, 2000);
                
                // Coût en temps
                this.timeLeft = Math.max(5, this.timeLeft - 2);
                this.showMessage('Indice utilisé ! -2 secondes', 'warning');
                this.updateDisplay();
            }
        }
    }

    shuffleBoard() {
        if (this.score < 50 || !this.canFlip) {
            this.showMessage('Pas assez de points !', 'error');
            return;
        }
        
        this.score -= 50;
        
        // Mélanger les cartes non appariées
        const unmatchedCards = this.cards.filter(card => !card.matched);
        const values = unmatchedCards.map(c => c.value);
        
        // Mélanger les valeurs
        for (let i = values.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [values[i], values[j]] = [values[j], values[i]];
        }
        
        // Réassigner les valeurs
        unmatchedCards.forEach((card, index) => {
            card.value = values[index];
            card.element.querySelector('.card-front').textContent = values[index];
            card.element.dataset.value = values[index];
            
            if (card.flipped) {
                card.element.classList.remove('flipped');
                card.flipped = false;
            }
        });
        
        this.flippedCards = [];
        this.showMessage('Plateau mélangé ! -50 points', 'warning');
        this.updateDisplay();
    }

    levelComplete() {
        clearInterval(this.gameInterval);
        
        // Calculer le score final
        const timeBonus = this.timeLeft * 10;
        const moveBonus = Math.max(0, 500 - (this.moves * 5));
        const levelBonus = this.level * 100;
        
        this.score += timeBonus + moveBonus + levelBonus;
        
        // Augmenter la difficulté
        if (this.level < 6) {
            this.level++;
            this.gridSize = Math.min(6, 4 + Math.floor(this.level / 2));
            
            // Afficher l'écran de niveau suivant
            document.getElementById('gameContent').innerHTML = `
                <div class="level-up">
                    <h2>🎉 Niveau ${this.level - 1} terminé !</h2>
                    
                    <div class="level-stats">
                        <p>Score du niveau: ${this.score}</p>
                        <p>Bonus temps: +${timeBonus}</p>
                        <p>Bonus mouvements: +${moveBonus}</p>
                        <p>Bonus niveau: +${levelBonus}</p>
                    </div>
                    
                    <div class="next-level">
                        <h3>Niveau ${this.level}</h3>
                        <p>Grille: ${this.gridSize}x${this.gridSize} (${this.gridSize * this.gridSize / 2} paires)</p>
                        <p>Temps: ${60 + (this.level * 10)} secondes</p>
                    </div>
                    
                    <button onclick="new MemoryGame().init()" class="btn btn-primary">
                        <i class="fas fa-arrow-right"></i> Niveau suivant
                    </button>
                </div>
            `;
        } else {
            this.gameOver(true);
        }
    }

    gameOver(completed = false) {
        clearInterval(this.gameInterval);
        this.gameInterval = null;
        
        // Sauvegarder le score
        if (typeof StorageManager !== 'undefined') {
            StorageManager.saveScore('memory', this.score);
        }
        
        // Afficher l'écran de fin
        document.getElementById('gameContent').innerHTML = `
            <div class="game-over">
                <h2>${completed ? '🎖️ Jeu terminé !' : '⏱️ Temps écoulé !'}</h2>
                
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
                            <i class="fas fa-exchange-alt"></i>
                            <span>Mouvements: ${this.moves}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-check-circle"></i>
                            <span>Paires: ${this.matchedPairs}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-clock"></i>
                            <span>Temps restant: ${this.timeLeft}s</span>
                        </div>
                    </div>
                </div>
                
                <div class="actions">
                    <button onclick="new MemoryGame().init()" class="btn btn-primary">
                        <i class="fas fa-redo"></i> Nouvelle partie
                    </button>
                    <button onclick="returnToMenu()" class="btn btn-secondary">
                        <i class="fas fa-home"></i> Menu
                    </button>
                </div>
            </div>
        `;
    }

    updateDisplay() {
        const levelEl = document.getElementById('level');
        const movesEl = document.getElementById('moves');
        const pairsEl = document.getElementById('pairs');
        const currentScoreEl = document.getElementById('currentScore');
        const timerEl = document.getElementById('timer');

        if (levelEl) levelEl.textContent = this.level;
        if (movesEl) movesEl.textContent = this.moves;
        if (pairsEl) pairsEl.textContent = `${this.matchedPairs}/${this.gridSize * this.gridSize / 2}`;
        
        // Mettre à jour l'en-tête
        if (currentScoreEl) currentScoreEl.textContent = `Score: ${this.score}`;
        if (timerEl) timerEl.textContent = `Temps: ${this.timeLeft}s`;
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
            const saved = StorageManager.loadGameState('memory');
            if (saved) {
                this.score = saved.score || 0;
                this.level = saved.level || 1;
                this.timeLeft = saved.timeLeft || 60;
                this.moves = saved.moves || 0;
                this.matchedPairs = saved.matchedPairs || 0;
                this.gridSize = saved.gridSize || 4;
                
                this.updateDisplay();
                
                if (this.timeLeft > 0) {
                    this.showMessage('Partie en cours trouvée', 'info');
                }
            }
        }
    }

    saveState() {
        if (typeof StorageManager !== 'undefined' && this.gameInterval) {
            StorageManager.saveGameState('memory', {
                score: this.score,
                level: this.level,
                timeLeft: this.timeLeft,
                moves: this.moves,
                matchedPairs: this.matchedPairs,
                gridSize: this.gridSize
            });
        }
    }
}

function initMemory() {
    new MemoryGame();
}