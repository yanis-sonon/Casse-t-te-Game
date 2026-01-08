// Jeu QCM - Version intelligente
class QCMGame {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = 30;
        this.currentQuestion = 0;
        this.totalQuestions = 10;
        this.correctAnswers = 0;
        this.gameInterval = null;
        this.selectedAnswer = null;
        this.questions = this.generateQuestions();
        
        this.init();
    }

    init() {
        console.log('QCM intelligent initialisé');
        this.renderGame();
        this.bindEvents();
        this.loadSavedState();
    }

    generateQuestions() {
        return [
            // Niveau 1
            {
                question: "Quel est le plus grand mammifère terrestre ?",
                options: ["Éléphant d'Afrique", "Girafe", "Rhinocéros", "Hippopotame", "Bison"],
                correct: 0,
                category: "Nature",
                difficulty: 1
            },
            {
                question: "En quelle année a eu lieu la Révolution française ?",
                options: ["1776", "1789", "1799", "1815", "1830"],
                correct: 1,
                category: "Histoire",
                difficulty: 1
            },
            {
                question: "Quel langage est principalement utilisé pour le développement web côté client ?",
                options: ["Python", "Java", "JavaScript", "C++", "PHP"],
                correct: 2,
                category: "Informatique",
                difficulty: 1
            },
            // Niveau 2
            {
                question: "Quelle est la capitale de l'Australie ?",
                options: ["Sydney", "Melbourne", "Canberra", "Brisbane", "Perth"],
                correct: 2,
                category: "Géographie",
                difficulty: 2
            },
            {
                question: "Combien de côtés a un dodécagone ?",
                options: ["8", "10", "12", "14", "16"],
                correct: 2,
                category: "Mathématiques",
                difficulty: 2
            },
            {
                question: "Qui a peint 'La Nuit étoilée' ?",
                options: ["Picasso", "Van Gogh", "Monet", "Rembrandt", "Da Vinci"],
                correct: 1,
                category: "Art",
                difficulty: 2
            },
            // Niveau 3
            {
                question: "Quel est l'élément chimique le plus abondant dans l'univers ?",
                options: ["Hélium", "Carbone", "Oxygène", "Hydrogène", "Fer"],
                correct: 3,
                category: "Science",
                difficulty: 3
            },
            {
                question: "Quelle est la vitesse de la lumière dans le vide ?",
                options: ["299 792 km/s", "300 000 km/s", "150 000 km/s", "1 080 000 km/h", "671 000 000 mph"],
                correct: 0,
                category: "Science",
                difficulty: 3
            },
            {
                question: "Quel philosophe a dit 'Je pense, donc je suis' ?",
                options: ["Socrate", "Platon", "Aristote", "Descartes", "Kant"],
                correct: 3,
                category: "Philosophie",
                difficulty: 3
            },
            // Niveau 4
            {
                question: "Combien de temps met la lumière du Soleil pour atteindre la Terre ?",
                options: ["1 seconde", "8 minutes", "1 heure", "1 jour", "1 semaine"],
                correct: 1,
                category: "Astronomie",
                difficulty: 4
            },
            {
                question: "Quelle est la profondeur de la Fosse des Mariannes ?",
                options: ["6 000 m", "8 848 m", "10 911 m", "11 034 m", "12 000 m"],
                correct: 3,
                category: "Géographie",
                difficulty: 4
            },
            {
                question: "Quel est le plus petit pays du monde ?",
                options: ["Monaco", "Vatican", "Nauru", "Saint-Marin", "Liechtenstein"],
                correct: 1,
                category: "Géographie",
                difficulty: 4
            },
            // Niveau 5
            {
                question: "Combien de tentacules a un poulpe commun ?",
                options: ["6", "8", "10", "12", "14"],
                correct: 1,
                category: "Biologie",
                difficulty: 5
            },
            {
                question: "Quelle est la température de fusion du tungstène ?",
                options: ["1 538°C", "2 778°C", "3 422°C", "4 000°C", "5 555°C"],
                correct: 2,
                category: "Chimie",
                difficulty: 5
            }
        ];
    }

    renderGame() {
        const gameContent = document.getElementById('gameContent');
        gameContent.innerHTML = `
            <div class="game-container">
                <div class="qcm-header">
                    <div class="stat">
                        <i class="fas fa-brain"></i>
                        <span>Niveau: <strong id="level">${this.level}</strong></span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-trophy"></i>
                        <span>Score: <strong id="score">${this.score}</strong></span>
                    </div>
                    <div class="stat">
                        <i class="fas fa-check-circle"></i>
                        <span>Correctes: <strong id="correct">${this.correctAnswers}/${this.currentQuestion}</strong></span>
                    </div>
                </div>

                <div class="progress-container">
                    <div class="progress-bar" style="width: ${(this.currentQuestion / this.totalQuestions) * 100}%"></div>
                    <div class="progress-text">Question ${this.currentQuestion + 1}/${this.totalQuestions}</div>
                </div>

                <div class="question-container" id="questionContainer">
                    <div class="question-category" id="category">Catégorie: -</div>
                    <div class="question-text" id="questionText">Prêt pour la première question ?</div>
                </div>

                <div class="options-container" id="optionsContainer">
                    <!-- Les options seront générées dynamiquement -->
                </div>

                <div class="controls">
                    <button id="startBtn" class="btn btn-primary">
                        <i class="fas fa-play"></i> Commencer
                    </button>
                    <button id="nextBtn" class="btn btn-secondary" disabled>
                        <i class="fas fa-forward"></i> Question suivante
                    </button>
                    <button id="skipBtn" class="btn btn-secondary" disabled>
                        <i class="fas fa-fast-forward"></i> Passer (25s)
                    </button>
                </div>

                <div class="game-info">
                    <div class="info-box">
                        <h4><i class="fas fa-star"></i Système de points:</h4>
                        <ul>
                            <li>Réponse correcte: +100 à +500 points</li>
                            <li>Bonus rapidité: jusqu'à +100 points</li>
                            <li>Mode difficile: x2 points</li>
                            <li>Enchaînement: +50 points par bonne réponse</li>
                        </ul>
                    </div>
                </div>

                <div id="message" class="message" style="display: none;"></div>
            </div>
        `;
    }

    bindEvents() {
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextQuestion());
        document.getElementById('skipBtn').addEventListener('click', () => this.skipQuestion());
    }

    startGame() {
        if (this.gameInterval) return;
        
        // Réinitialiser
        this.score = 0;
        this.currentQuestion = 0;
        this.correctAnswers = 0;
        this.timeLeft = 30;
        
        // Activer les boutons
        document.getElementById('nextBtn').disabled = false;
        document.getElementById('skipBtn').disabled = false;
        document.getElementById('startBtn').disabled = true;
        
        // Afficher la première question
        this.displayQuestion();
        this.startTimer();
        
        this.updateDisplay();
    }

    displayQuestion() {
        // Filtrer les questions par niveau
        const availableQuestions = this.questions.filter(q => q.difficulty <= this.level);
        const question = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
        
        // Afficher la question
        document.getElementById('questionText').textContent = question.question;
        document.getElementById('category').textContent = `Catégorie: ${question.category} | Difficulté: ${'★'.repeat(question.difficulty)}`;
        
        // Afficher les options
        const optionsContainer = document.getElementById('optionsContainer');
        optionsContainer.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.innerHTML = `
                <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                <span class="option-text">${option}</span>
            `;
            
            optionElement.addEventListener('click', () => this.selectAnswer(index, question.correct));
            optionsContainer.appendChild(optionElement);
        });
        
        this.selectedAnswer = null;
        this.timeLeft = 30; // Réinitialiser le temps pour chaque question
    }

    selectAnswer(selectedIndex, correctIndex) {
        if (this.selectedAnswer !== null) return;
        
        this.selectedAnswer = selectedIndex;
        const options = document.querySelectorAll('.option');
        
        // Désactiver toutes les options
        options.forEach(option => {
            option.style.pointerEvents = 'none';
        });
        
        // Marquer la bonne réponse
        options[correctIndex].classList.add('correct');
        
        // Marquer la réponse de l'utilisateur
        if (selectedIndex === correctIndex) {
            options[selectedIndex].classList.add('correct');
            this.correctAnswer();
        } else {
            options[selectedIndex].classList.add('wrong');
            this.wrongAnswer();
        }
        
        // Activer le bouton suivant
        document.getElementById('nextBtn').disabled = false;
    }

    correctAnswer() {
        // Calculer les points
        let points = 100 + (this.level * 50);
        
        // Bonus de rapidité
        const timeBonus = Math.floor(this.timeLeft / 5) * 25;
        points += timeBonus;
        
        // Bonus de difficulté
        points *= (1 + (this.level - 1) * 0.2);
        
        // Bonus d'enchaînement
        const streakBonus = this.correctAnswers * 50;
        points += streakBonus;
        
        this.score += Math.round(points);
        this.correctAnswers++;
        
        this.showMessage(`Correct ! +${Math.round(points)} points (Rapidité: +${timeBonus})`, 'success');
        
        clearInterval(this.gameInterval);
        this.gameInterval = null;
    }

    wrongAnswer() {
        this.showMessage('Mauvaise réponse', 'error');
        clearInterval(this.gameInterval);
        this.gameInterval = null;
    }

    nextQuestion() {
        this.currentQuestion++;
        
        if (this.currentQuestion >= this.totalQuestions) {
            this.gameOver();
            return;
        }
        
        // Augmenter le niveau progressivement
        if (this.currentQuestion % 3 === 0) {
            this.level = Math.min(5, this.level + 1);
        }
        
        this.displayQuestion();
        this.startTimer();
        
        document.getElementById('nextBtn').disabled = true;
        this.updateDisplay();
    }

    skipQuestion() {
        if (this.timeLeft <= 5) {
            this.showMessage('Pas assez de temps pour passer', 'error');
            return;
        }
        
        // Pénalité de temps
        this.timeLeft = Math.max(5, this.timeLeft - 25);
        
        this.showMessage('Question passée ! -25 secondes', 'warning');
        this.nextQuestion();
    }

    startTimer() {
        clearInterval(this.gameInterval);
        
        this.gameInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            
            if (this.timeLeft <= 0) {
                this.timeUp();
            }
        }, 1000);
    }

    timeUp() {
        clearInterval(this.gameInterval);
        this.gameInterval = null;
        
        this.showMessage('Temps écoulé !', 'error');
        
        // Désactiver les options
        const options = document.querySelectorAll('.option');
        options.forEach(option => {
            option.style.pointerEvents = 'none';
        });
        
        // Activer le bouton suivant
        document.getElementById('nextBtn').disabled = false;
    }

    gameOver() {
        clearInterval(this.gameInterval);
        this.gameInterval = null;
        
        // Sauvegarder le score
        if (typeof StorageManager !== 'undefined') {
            StorageManager.saveScore('qcm', this.score);
        }
        
        // Calculer le pourcentage
        const percentage = Math.round((this.correctAnswers / this.totalQuestions) * 100);
        
        // Afficher l'écran de fin
        document.getElementById('gameContent').innerHTML = `
            <div class="game-over">
                <h2>📝 Test terminé !</h2>
                
                <div class="final-stats">
                    <div class="stat-final">
                        <h3>Score Final</h3>
                        <p class="big-number">${this.score}</p>
                    </div>
                    
                    <div class="stats-grid">
                        <div class="stat-item">
                            <i class="fas fa-check-circle"></i>
                            <span>Réponses correctes: ${this.correctAnswers}/${this.totalQuestions}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-percentage"></i>
                            <span>Taux de réussite: ${percentage}%</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-layer-group"></i>
                            <span>Niveau atteint: ${this.level}</span>
                        </div>
                    </div>
                    
                    <div class="grade">
                        <h4>Note: ${this.getGrade(percentage)}</h4>
                        <p>${this.getGradeComment(percentage)}</p>
                    </div>
                </div>
                
                <div class="actions">
                    <button onclick="new QCMGame().init()" class="btn btn-primary">
                        <i class="fas fa-redo"></i> Nouveau test
                    </button>
                    <button onclick="returnToMenu()" class="btn btn-secondary">
                        <i class="fas fa-home"></i> Menu
                    </button>
                </div>
            </div>
        `;
    }

    getGrade(percentage) {
        if (percentage >= 90) return "A+ (Excellent)";
        if (percentage >= 80) return "A (Très bien)";
        if (percentage >= 70) return "B (Bien)";
        if (percentage >= 60) return "C (Assez bien)";
        if (percentage >= 50) return "D (Passable)";
        return "E (Insuffisant)";
    }

    getGradeComment(percentage) {
        if (percentage >= 90) return "Impressionnant ! Votre culture générale est exceptionnelle.";
        if (percentage >= 80) return "Très bon score ! Vous avez de solides connaissances.";
        if (percentage >= 70) return "Bon travail ! Continuez à apprendre.";
        if (percentage >= 60) return "Assez bien. Quelques révisions seraient bénéfiques.";
        if (percentage >= 50) return "Passable. Essayez de vous améliorer.";
        return "Insuffisant. Prenez le temps d'apprendre davantage.";
    }

    updateDisplay() {
        const levelEl = document.getElementById('level');
        const scoreEl = document.getElementById('score');
        const correctEl = document.getElementById('correct');
        const progressBar = document.querySelector('.progress-bar');
        const progressText = document.querySelector('.progress-text');
        const currentScoreEl = document.getElementById('currentScore');
        const timerEl = document.getElementById('timer');

        if (levelEl) levelEl.textContent = this.level;
        if (scoreEl) scoreEl.textContent = this.score;
        if (correctEl) correctEl.textContent = `${this.correctAnswers}/${this.currentQuestion}`;
        
        // Mettre à jour la barre de progression
        if (progressBar) progressBar.style.width = `${((this.currentQuestion + 1) / this.totalQuestions) * 100}%`;
        if (progressText) progressText.textContent = `Question ${this.currentQuestion + 1}/${this.totalQuestions}`;
        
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
            const saved = StorageManager.loadGameState('qcm');
            if (saved) {
                this.score = saved.score || 0;
                this.level = saved.level || 1;
                this.currentQuestion = saved.currentQuestion || 0;
                this.correctAnswers = saved.correctAnswers || 0;
                this.timeLeft = saved.timeLeft || 30;
                
                this.updateDisplay();
                
                if (this.currentQuestion > 0) {
                    this.showMessage('Test en cours trouvé', 'info');
                }
            }
        }
    }

    saveState() {
        if (typeof StorageManager !== 'undefined' && this.gameInterval) {
            StorageManager.saveGameState('qcm', {
                score: this.score,
                level: this.level,
                currentQuestion: this.currentQuestion,
                correctAnswers: this.correctAnswers,
                timeLeft: this.timeLeft
            });
        }
    }
}

function initQCM() {
    new QCMGame();
}