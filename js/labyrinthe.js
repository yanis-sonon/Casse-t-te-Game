// Jeu Labyrinthe - Version Complexe et Professionnelle
class LabyrintheGame {
    constructor() {
        this.score = 0;
        this.level = 1;
        this.timeLeft = 600; // 10 minutes
        this.coins = 0;
        this.keys = 0;
        this.lives = 3;
        this.moves = 0;
        this.playerPosition = { x: 1, y: 1 };
        this.exitPosition = { x: 13, y: 13 };
        this.coinsPositions = [];
        this.trapsPositions = [];
        this.teleporters = [];
        this.keysPositions = [];
        this.enemies = [];
        this.waterCells = [];
        this.fireCells = [];
        this.chests = [];
        this.grid = [];
        this.gridSize = 15;
        this.gameInterval = null;
        this.enemyInterval = null;
        this.effectsInterval = null;
        this.hasKey = false;
        this.exitOpen = false;
        this.gameStarted = false;
        this.difficulty = 'normal';
        this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        this.isFullscreen = false;
        this.isPaused = false;
        
        // Initialiser les énigmes
        this.currentPuzzle = 1;
        this.totalPuzzles = 5;
        this.puzzleSolutions = [];
        this.initPuzzles();
        
        this.init();
    }

    init() {
        console.log('Labyrinthe complexe initialisé');
        this.renderGame();
        this.bindEvents();
        this.loadSavedState();
    }

    initPuzzles() {
        this.puzzleSolutions = [
            {
                type: 'math',
                problem: "Si A + B = 8, A + C = 13, B + D = 8, C - D = 6, que vaut A?",
                solution: "5",
                hint: "Essayez de résoudre le système d'équations"
            },
            {
                type: 'pattern',
                problem: "Complétez la série : 2, 6, 12, 20, 30, ?",
                solution: "42",
                hint: "Observez les différences entre les nombres"
            },
            {
                type: 'logic',
                problem: "Tous les chats sont des animaux. Certains animaux sont noirs. Conclusion?",
                solution: "Certains chats peuvent être noirs",
                hint: "Pensez aux ensembles logiques"
            },
            {
                type: 'memory',
                problem: "Mémorisez cette séquence : 7 4 9 2 5",
                solution: "74925",
                hint: "Essayez de la répéter plusieurs fois"
            },
            {
                type: 'sequence',
                problem: "Quel est le suivant : △, △△, △△△, △△△△, ?",
                solution: "△△△△△",
                hint: "Chaque terme ajoute un triangle"
            }
        ];
    }

    renderGame() {
        const gameContent = document.getElementById('gameContent');
        
        // Interface mobile ou PC
        const mobileControls = this.isMobile ? `
            <div class="touch-controls">
                <div class="touch-row">
                    <button class="touch-btn touch-up" data-direction="up">
                        <i class="fas fa-arrow-up"></i>
                    </button>
                </div>
                <div class="touch-row">
                    <button class="touch-btn touch-left" data-direction="left">
                        <i class="fas fa-arrow-left"></i>
                    </button>
                    <button class="touch-btn touch-center" id="touchAction">
                        <i class="fas fa-hand-point-up"></i>
                    </button>
                    <button class="touch-btn touch-right" data-direction="right">
                        <i class="fas fa-arrow-right"></i>
                    </button>
                </div>
                <div class="touch-row">
                    <button class="touch-btn touch-down" data-direction="down">
                        <i class="fas fa-arrow-down"></i>
                    </button>
                </div>
            </div>
        ` : `
            <div class="pc-instructions">
                <div class="instruction">
                    <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> ou <kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> : Déplacement
                </div>
                <div class="instruction">
                    <kbd>Espace</kbd> : Pause / Action
                </div>
                <div class="instruction">
                    <kbd>H</kbd> : Indice
                </div>
                <div class="instruction">
                    <kbd>M</kbd> : Carte
                </div>
            </div>
        `;
        
        gameContent.innerHTML = `
            <div class="game-container ${this.isMobile ? 'mobile' : 'desktop'}">
                <div class="maze-header">
                    <div class="header-left">
                        <button id="fullscreenBtn" class="btn btn-icon">
                            <i class="fas fa-expand"></i>
                        </button>
                        <div class="stat">
                            <i class="fas fa-layer-group"></i>
                            <span>Niveau: <strong id="level">${this.level}</strong></span>
                        </div>
                    </div>
                    
                    <div class="header-center">
                        <div class="stat">
                            <i class="fas fa-key"></i>
                            <span>Clés: <strong id="keys">${this.keys}/3</strong></span>
                        </div>
                        <div class="stat">
                            <i class="fas fa-heart"></i>
                            <span>Vies: <strong id="lives">${'❤️'.repeat(this.lives)}</strong></span>
                        </div>
                        <div class="stat">
                            <i class="fas fa-coins"></i>
                            <span>Pièces: <strong id="coins">${this.coins}</strong></span>
                        </div>
                    </div>
                    
                    <div class="header-right">
                        <div class="stat">
                            <i class="fas fa-clock"></i>
                            <span id="timerDisplay">${Math.floor(this.timeLeft / 60)}:${(this.timeLeft % 60).toString().padStart(2, '0')}</span>
                        </div>
                    </div>
                </div>

                <div class="maze-controls">
                    <div class="controls-left">
                        <button id="startBtn" class="btn btn-primary">
                            <i class="fas fa-play"></i> Démarrer l'aventure
                        </button>
                        <select id="difficultySelect" class="btn btn-secondary">
                            <option value="facile">Facile</option>
                            <option value="normal" selected>Normal</option>
                            <option value="difficile">Difficile</option>
                            <option value="expert">Expert</option>
                        </select>
                    </div>
                    
                    <div class="controls-center">
                        <button id="solveHintBtn" class="btn btn-hint" disabled>
                            <i class="fas fa-lightbulb"></i> Indice (30s)
                        </button>
                    </div>
                    
                    <div class="controls-right">
                        <button id="puzzleHintBtn" class="btn btn-secondary" disabled>
                            <i class="fas fa-question-circle"></i> Aide (15s)
                        </button>
                    </div>
                </div>

                <div class="legend">
                    <h4><i class="fas fa-map"></i> Légende :</h4>
                    <div class="legend-items">
                        <span class="legend-item"><span class="player">🧩</span> Vous</span>
                        <span class="legend-item"><span class="exit">🎯</span> Cible</span>
                        <span class="legend-item"><span class="coin">🪙</span> Pièce</span>
                        <span class="legend-item"><span class="key">🗝️</span> Clé</span>
                        <span class="legend-item"><span class="trap">💀</span> Piège</span>
                        <span class="legend-item"><span class="teleporter">🌀</span> Téléporteur</span>
                        <span class="legend-item"><span class="enemy">👹</span> Ennemi</span>
                        <span class="legend-item"><span class="water">💧</span> Eau</span>
                        <span class="legend-item"><span class="fire">🔥</span> Feu</span>
                    </div>
                </div>

                <div class="maze-area">
                    <div class="maze-container">
                        <div id="mazeGrid" class="maze-grid"></div>
                    </div>
                    
                    <div class="puzzle-panel">
                        <div class="puzzle-header">
                            <h4><i class="fas fa-puzzle-piece"></i> Énigme</h4>
                            <div class="puzzle-progress">
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${(this.currentPuzzle/this.totalPuzzles)*100}%"></div>
                                </div>
                                <span>${this.currentPuzzle}/${this.totalPuzzles}</span>
                            </div>
                        </div>
                        
                        <div id="puzzleDisplay" class="puzzle-display">
                            <div class="puzzle-empty">
                                <i class="fas fa-puzzle-piece"></i>
                                <p>Démarrez le jeu pour révéler l'énigme</p>
                            </div>
                        </div>
                        
                        <div class="puzzle-instructions">
                            <h5><i class="fas fa-info-circle"></i> Comment jouer :</h5>
                            <div id="puzzleInstructions">Trouvez la sortie en résolvant des énigmes !</div>
                        </div>
                    </div>
                </div>

                ${mobileControls}

                <div class="game-info">
                    <div class="info-box">
                        <h4><i class="fas fa-brain"></i> Objectif :</h4>
                        <p>Trouvez 3 clés pour ouvrir la sortie. Atteignez la sortie ouverte avant la fin du temps !</p>
                        <h4><i class="fas fa-trophy"></i> Stratégie :</h4>
                        <p>Explorez le labyrinthe pour trouver les énigmes cachées.</p>
                    </div>
                    <div class="info-box">
                        <h4><i class="fas fa-star"></i> Points :</h4>
                        <div class="points-grid">
                            <div class="point-item">
                                <span class="point-icon">🧠</span>
                                <span>Énigme: +100 points</span>
                            </div>
                            <div class="point-item">
                                <span class="point-icon">⏱️</span>
                                <span>Temps: x2 bonus</span>
                            </div>
                            <div class="point-item">
                                <span class="point-icon">🔢</span>
                                <span>Niveau: x100 bonus</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div id="message" class="message" style="display: none;"></div>
            </div>
        `;
        
        this.generateGrid();
        this.renderGrid();
        this.updatePuzzleDisplay();
    }

    updatePuzzleDisplay() {
        const puzzleDisplay = document.getElementById('puzzleDisplay');
        const instructions = document.getElementById('puzzleInstructions');
        
        // Vérifier que currentPuzzle est valide et qu'il y a des énigmes
        if (this.currentPuzzle > 0 && this.currentPuzzle <= this.totalPuzzles && 
            this.puzzleSolutions.length > 0 && this.puzzleSolutions[this.currentPuzzle - 1]) {
            
            const puzzle = this.puzzleSolutions[this.currentPuzzle - 1];
            
            puzzleDisplay.innerHTML = `
                <div class="puzzle-active puzzle-${puzzle.type}">
                    <div class="puzzle-type">
                        <i class="fas ${this.getPuzzleIcon(puzzle.type)}"></i>
                        ${this.getPuzzleTypeName(puzzle.type)}
                    </div>
                    <div class="puzzle-problem">
                        <h5>Énigme ${this.currentPuzzle}:</h5>
                        <p>${puzzle.problem}</p>
                    </div>
                    <div class="puzzle-input">
                        <input type="text" id="puzzleAnswer" placeholder="Votre réponse...">
                        <button id="submitPuzzleBtn" class="btn btn-primary">
                            <i class="fas fa-check"></i> Valider
                        </button>
                    </div>
                </div>
            `;
            
            instructions.innerHTML = `
                <p>${puzzle.hint}</p>
                <p><small>Chaque énigme résolue ouvre une partie du chemin</small></p>
            `;
            
            // Ré-attacher les événements
            setTimeout(() => {
                const submitBtn = document.getElementById('submitPuzzleBtn');
                const answerInput = document.getElementById('puzzleAnswer');
                
                if (submitBtn) {
                    submitBtn.addEventListener('click', () => {
                        this.checkPuzzleAnswer();
                    });
                }
                
                if (answerInput) {
                    answerInput.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            this.checkPuzzleAnswer();
                        }
                    });
                }
            }, 100);
            
        } else {
            puzzleDisplay.innerHTML = `
                <div class="puzzle-empty">
                    <i class="fas fa-puzzle-piece"></i>
                    <p>${this.currentPuzzle === 0 ? 'Démarrez le jeu pour révéler l\'énigme' : 'Toutes les énigmes sont résolues !'}</p>
                </div>
            `;
            instructions.innerHTML = `<p>Résolvez les énigmes pour progresser dans le labyrinthe.</p>`;
        }
    }

    getPuzzleIcon(type) {
        switch(type) {
            case 'math': return 'fa-calculator';
            case 'pattern': return 'fa-shapes';
            case 'logic': return 'fa-brain';
            case 'memory': return 'fa-memory';
            case 'sequence': return 'fa-list-ol';
            default: return 'fa-puzzle-piece';
        }
    }

    getPuzzleTypeName(type) {
        switch(type) {
            case 'math': return 'Mathématiques';
            case 'pattern': return 'Motifs';
            case 'logic': return 'Logique';
            case 'memory': return 'Mémoire';
            case 'sequence': return 'Séquences';
            default: return 'Énigme';
        }
    }

    bindEvents() {
        // Boutons de base
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('solveHintBtn').addEventListener('click', () => this.showSolutionHint());
        document.getElementById('puzzleHintBtn').addEventListener('click', () => this.showPuzzleHint());
        document.getElementById('difficultySelect').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
        });
        
        // Plein écran
        const fullscreenBtn = document.getElementById('fullscreenBtn');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        }
        
        // Contrôles clavier pour PC
        if (!this.isMobile) {
            document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        }
        
        // Contrôles tactiles pour mobile
        if (this.isMobile) {
            this.setupTouchControls();
        }
        
        // Gestion plein écran
        document.addEventListener('fullscreenchange', () => {
            this.isFullscreen = !!document.fullscreenElement;
        });
        
        // Sauvegarde avant déchargement
        window.addEventListener('beforeunload', () => {
            if (this.gameInterval) this.saveState();
        });
    }

    setupTouchControls() {
        const touchButtons = document.querySelectorAll('.touch-btn[data-direction]');
        touchButtons.forEach(btn => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const direction = btn.dataset.direction;
                this.handleTouchDirection(direction);
            });
            
            btn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                const direction = btn.dataset.direction;
                this.handleTouchDirection(direction);
            });
        });
        
        // Bouton d'action
        const touchAction = document.getElementById('touchAction');
        if (touchAction) {
            touchAction.addEventListener('click', () => {
                this.handleActionButton();
            });
        }
    }

    handleTouchDirection(direction) {
        if (!this.gameStarted || !this.gameInterval) return;
        
        switch(direction) {
            case 'up': this.movePlayer(0, -1); break;
            case 'down': this.movePlayer(0, 1); break;
            case 'left': this.movePlayer(-1, 0); break;
            case 'right': this.movePlayer(1, 0); break;
        }
    }

    handleActionButton() {
        if (!this.gameStarted || !this.gameInterval) return;
        this.showMessage('Action spéciale !', 'info');
    }

    handleKeyPress(e) {
        if (!this.gameStarted || !this.gameInterval) return;
        
        switch(e.key.toLowerCase()) {
            case 'arrowup':
            case 'z':
            case 'w':
                e.preventDefault();
                this.movePlayer(0, -1);
                break;
            case 'arrowdown':
            case 's':
                e.preventDefault();
                this.movePlayer(0, 1);
                break;
            case 'arrowleft':
            case 'q':
            case 'a':
                e.preventDefault();
                this.movePlayer(-1, 0);
                break;
            case 'arrowright':
            case 'd':
                e.preventDefault();
                this.movePlayer(1, 0);
                break;
            case ' ': // Espace pour pause
                e.preventDefault();
                this.togglePause();
                break;
            case 'h': // Indice
                e.preventDefault();
                this.showPuzzleHint();
                break;
            case 'm': // Carte
                e.preventDefault();
                this.showMapHint();
                break;
        }
    }

    generateGrid() {
        this.grid = [];
        this.coinsPositions = [];
        this.trapsPositions = [];
        this.teleporters = [];
        this.keysPositions = [];
        this.enemies = [];
        this.waterCells = [];
        this.fireCells = [];
        this.chests = [];
        
        // Configurations par difficulté
        const config = {
            facile: { walls: 0.15, traps: 3, teleporters: 1, enemies: 1, water: 2, fire: 2, chests: 1 },
            normal: { walls: 0.25, traps: 5, teleporters: 2, enemies: 2, water: 3, fire: 3, chests: 2 },
            difficile: { walls: 0.35, traps: 7, teleporters: 3, enemies: 3, water: 4, fire: 4, chests: 3 },
            expert: { walls: 0.45, traps: 10, teleporters: 4, enemies: 4, water: 5, fire: 5, chests: 4 }
        };
        
        const cfg = config[this.difficulty] || config.normal;
        
        // Créer la grille de base
        for (let y = 0; y < this.gridSize; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.gridSize; x++) {
                // Bordures
                if (x === 0 || y === 0 || x === this.gridSize - 1 || y === this.gridSize - 1) {
                    this.grid[y][x] = 'wall';
                } else {
                    this.grid[y][x] = 'empty';
                }
            }
        }
        
        // Générer un labyrinthe
        this.generateMaze();
        
        // Ajouter des murs supplémentaires
        this.addRandomWalls(cfg.walls);
        
        // Position du joueur
        this.playerPosition = { x: 1, y: 1 };
        this.grid[1][1] = 'player';
        
        // Position de sortie
        this.exitPosition = { x: this.gridSize - 2, y: this.gridSize - 2 };
        this.grid[this.gridSize - 2][this.gridSize - 2] = this.exitOpen ? 'openExit' : 'exit';
        
        // Générer les éléments
        this.generateCoins(15 + this.level * 5);
        this.generateTraps(cfg.traps);
        this.generateTeleporters(cfg.teleporters);
        this.generateKeys(3);
        this.generateEnemies(cfg.enemies);
        this.generateWater(cfg.water);
        this.generateFire(cfg.fire);
        this.generateChests(cfg.chests);
        
        // S'assurer qu'il y a un chemin
        this.ensurePath();
    }

    generateMaze() {
        // Algorithme simple pour générer un labyrinthe
        const walls = [];
        const visited = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(false));
        
        // Commencer au centre
        const startX = Math.floor(this.gridSize / 2);
        const startY = Math.floor(this.gridSize / 2);
        
        visited[startY][startX] = true;
        
        // Ajouter les murs adjacents
        this.addWalls(startX, startY, walls);
        
        while (walls.length > 0) {
            const randomIndex = Math.floor(Math.random() * walls.length);
            const wall = walls[randomIndex];
            walls.splice(randomIndex, 1);
            
            const { x, y, fromX, fromY } = wall;
            
            if (x >= 1 && x < this.gridSize - 1 && y >= 1 && y < this.gridSize - 1) {
                if (!visited[y][x]) {
                    visited[y][x] = true;
                    this.grid[y][x] = 'empty';
                    
                    const wallX = Math.floor((x + fromX) / 2);
                    const wallY = Math.floor((y + fromY) / 2);
                    this.grid[wallY][wallX] = 'empty';
                    
                    this.addWalls(x, y, walls, visited);
                }
            }
        }
    }

    addWalls(x, y, walls, visited = null) {
        const directions = [
            { dx: 2, dy: 0 },
            { dx: -2, dy: 0 },
            { dx: 0, dy: 2 },
            { dx: 0, dy: -2 }
        ];
        
        for (const dir of directions) {
            const newX = x + dir.dx;
            const newY = y + dir.dy;
            
            if (newX >= 1 && newX < this.gridSize - 1 && 
                newY >= 1 && newY < this.gridSize - 1) {
                
                if (!visited || !visited[newY][newX]) {
                    walls.push({ x: newX, y: newY, fromX: x, fromY: y });
                }
            }
        }
    }

    addRandomWalls(density) {
        const wallsToAdd = Math.floor((this.gridSize * this.gridSize) * density);
        
        for (let i = 0; i < wallsToAdd; i++) {
            const x = Math.floor(Math.random() * (this.gridSize - 2)) + 1;
            const y = Math.floor(Math.random() * (this.gridSize - 2)) + 1;
            
            if (this.grid[y][x] === 'empty' && 
                !(x === this.playerPosition.x && y === this.playerPosition.y) &&
                !(x === this.exitPosition.x && y === this.exitPosition.y)) {
                this.grid[y][x] = 'wall';
            }
        }
    }

    generateCoins(count) {
        for (let i = 0; i < count; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) {
                this.coinsPositions.push(pos);
                this.grid[pos.y][pos.x] = 'coin';
            }
        }
    }

    generateTraps(count) {
        for (let i = 0; i < count; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) {
                this.trapsPositions.push(pos);
                this.grid[pos.y][pos.x] = 'trap';
            }
        }
    }

    generateTeleporters(count) {
        for (let i = 0; i < count; i++) {
            const pos1 = this.getRandomEmptyPosition();
            const pos2 = this.getRandomEmptyPosition();
            
            if (pos1 && pos2) {
                this.teleporters.push({
                    entry: pos1,
                    exit: pos2
                });
                
                this.grid[pos1.y][pos1.x] = 'teleporter';
                this.grid[pos2.y][pos2.x] = 'teleporter';
            }
        }
    }

    generateKeys(count) {
        for (let i = 0; i < count; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) {
                this.keysPositions.push(pos);
                this.grid[pos.y][pos.x] = 'key';
            }
        }
    }

    generateEnemies(count) {
        const enemyTypes = ['👹', '👻', '🐉', '🦇', '🕷️'];
        
        for (let i = 0; i < count; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) {
                this.enemies.push({
                    x: pos.x,
                    y: pos.y,
                    type: enemyTypes[Math.floor(Math.random() * enemyTypes.length)],
                    direction: this.getRandomDirection(),
                    speed: 1 + Math.floor(Math.random() * 2),
                    pattern: Math.random() > 0.5 ? 'random' : 'patrol'
                });
                this.grid[pos.y][pos.x] = 'enemy';
            }
        }
    }

    generateWater(count) {
        for (let i = 0; i < count; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) {
                this.waterCells.push(pos);
                this.grid[pos.y][pos.x] = 'water';
            }
        }
    }

    generateFire(count) {
        for (let i = 0; i < count; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) {
                this.fireCells.push(pos);
                this.grid[pos.y][pos.x] = 'fire';
            }
        }
    }

    generateChests(count) {
        for (let i = 0; i < count; i++) {
            const pos = this.getRandomEmptyPosition();
            if (pos) {
                this.chests.push(pos);
                this.grid[pos.y][pos.x] = 'chest';
            }
        }
    }

    getRandomEmptyPosition() {
        let attempts = 0;
        while (attempts < 100) {
            const x = Math.floor(Math.random() * (this.gridSize - 2)) + 1;
            const y = Math.floor(Math.random() * (this.gridSize - 2)) + 1;
            
            if (this.grid[y][x] === 'empty' && 
                !(x === this.playerPosition.x && y === this.playerPosition.y) &&
                !(x === this.exitPosition.x && y === this.exitPosition.y)) {
                return { x, y };
            }
            attempts++;
        }
        return null;
    }

    getRandomDirection() {
        const directions = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
        ];
        return directions[Math.floor(Math.random() * directions.length)];
    }

    ensurePath() {
        // Vérifier l'accessibilité avec BFS
        const visited = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(false));
        const queue = [{ x: this.playerPosition.x, y: this.playerPosition.y }];
        const directions = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
        ];
        
        visited[this.playerPosition.y][this.playerPosition.x] = true;
        
        while (queue.length > 0) {
            const current = queue.shift();
            
            if (current.x === this.exitPosition.x && current.y === this.exitPosition.y) {
                return true;
            }
            
            for (const dir of directions) {
                const newX = current.x + dir.dx;
                const newY = current.y + dir.dy;
                
                if (newX >= 0 && newX < this.gridSize && newY >= 0 && newY < this.gridSize) {
                    if (!visited[newY][newX] && this.grid[newY][newX] !== 'wall') {
                        visited[newY][newX] = true;
                        queue.push({ x: newX, y: newY });
                    }
                }
            }
        }
        
        // Créer un chemin d'urgence
        this.createEmergencyPath();
        return false;
    }

    createEmergencyPath() {
        let x = this.playerPosition.x;
        let y = this.playerPosition.y;
        
        while (x !== this.exitPosition.x || y !== this.exitPosition.y) {
            if (x < this.exitPosition.x) x++;
            else if (x > this.exitPosition.x) x--;
            else if (y < this.exitPosition.y) y++;
            else if (y > this.exitPosition.y) y--;
            
            if (this.grid[y][x] === 'wall') {
                this.grid[y][x] = 'empty';
            }
        }
    }

    renderGrid() {
        const mazeGrid = document.getElementById('mazeGrid');
        if (!mazeGrid) return;
        
        mazeGrid.innerHTML = '';
        mazeGrid.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                const cell = document.createElement('div');
                cell.className = 'maze-cell';
                cell.dataset.x = x;
                cell.dataset.y = y;
                
                const cellContent = document.createElement('div');
                cellContent.className = 'cell-content';
                
                switch(this.grid[y][x]) {
                    case 'wall':
                        cellContent.innerHTML = '🧱';
                        cellContent.title = 'Mur infranchissable';
                        cell.classList.add('wall');
                        break;
                    case 'player':
                        cellContent.innerHTML = '🧩';
                        cellContent.title = 'Vous';
                        cell.classList.add('player');
                        break;
                    case 'exit':
                        cellContent.innerHTML = this.exitOpen ? '🎯' : '🔒';
                        cellContent.title = this.exitOpen ? 'Sortie (ouverte)' : 'Sortie (verrouillée)';
                        cell.classList.add('exit');
                        break;
                    case 'openExit':
                        cellContent.innerHTML = '🎯';
                        cellContent.title = 'Sortie ouverte';
                        cell.classList.add('open-exit');
                        break;
                    case 'coin':
                        cellContent.innerHTML = '🪙';
                        cellContent.title = 'Pièce (+10 points)';
                        cell.classList.add('coin');
                        break;
                    case 'trap':
                        cellContent.innerHTML = '💀';
                        cellContent.title = 'Piège (-10s, -1 vie)';
                        cell.classList.add('trap');
                        break;
                    case 'teleporter':
                        cellContent.innerHTML = '🌀';
                        cellContent.title = 'Téléporteur';
                        cell.classList.add('teleporter');
                        break;
                    case 'key':
                        cellContent.innerHTML = '🗝️';
                        cellContent.title = 'Clé (nécessaire pour la sortie)';
                        cell.classList.add('key');
                        break;
                    case 'enemy':
                        cellContent.innerHTML = '👹';
                        cellContent.title = 'Ennemi (-1 vie)';
                        cell.classList.add('enemy');
                        break;
                    case 'water':
                        cellContent.innerHTML = '💧';
                        cellContent.title = 'Eau (ralentissement, -2s)';
                        cell.classList.add('water');
                        break;
                    case 'fire':
                        cellContent.innerHTML = '🔥';
                        cellContent.title = 'Feu (-5s, -1 vie)';
                        cell.classList.add('fire');
                        break;
                    case 'chest':
                        cellContent.innerHTML = '📦';
                        cellContent.title = 'Coffre (peut contenir une clé)';
                        cell.classList.add('chest');
                        break;
                    default:
                        cellContent.innerHTML = '·';
                        cellContent.title = 'Case vide';
                        cell.classList.add('empty');
                }
                
                cell.appendChild(cellContent);
                mazeGrid.appendChild(cell);
            }
        }
    }

    startGame() {
        if (this.gameInterval) return;
        
        this.gameStarted = true;
        this.score = 0;
        this.coins = 0;
        this.keys = 0;
        this.lives = 3;
        this.moves = 0;
        this.level = 1;
        this.timeLeft = 600;
        this.exitOpen = false;
        this.currentPuzzle = 1;
        
        // Activer les boutons
        const solveHintBtn = document.getElementById('solveHintBtn');
        const puzzleHintBtn = document.getElementById('puzzleHintBtn');
        const startBtn = document.getElementById('startBtn');
        const difficultySelect = document.getElementById('difficultySelect');
        
        if (solveHintBtn) solveHintBtn.disabled = false;
        if (puzzleHintBtn) puzzleHintBtn.disabled = false;
        if (startBtn) startBtn.disabled = true;
        if (difficultySelect) difficultySelect.disabled = true;
        
        // Générer un nouveau labyrinthe
        this.generateGrid();
        this.renderGrid();
        this.updatePuzzleDisplay();
        
        // Démarrer le timer
        this.gameInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            
            if (this.timeLeft <= 0) {
                this.gameOver('Temps écoulé !');
            }
        }, 1000);
        
        // Démarrer le mouvement des ennemis
        this.enemyInterval = setInterval(() => {
            this.moveEnemies();
        }, 2000);
        
        // Démarrer les effets
        this.effectsInterval = setInterval(() => {
            this.updateEffects();
        }, 500);
        
        this.updateDisplay();
        this.showMessage(`Niveau ${this.level} - Trouvez 3 clés pour ouvrir la sortie !`, 'info');
        
        // Plein écran sur mobile
        if (this.isMobile && !this.isFullscreen) {
            this.toggleFullscreen();
        }
    }

    movePlayer(dx, dy) {
        if (!this.gameStarted || !this.gameInterval) return;
        
        const newX = this.playerPosition.x + dx;
        const newY = this.playerPosition.y + dy;
        
        // Vérifier les limites
        if (newX < 0 || newX >= this.gridSize || newY < 0 || newY >= this.gridSize) {
            return;
        }
        
        // Vérifier les murs
        if (this.grid[newY][newX] === 'wall') {
            this.showMessage('Mur infranchissable !', 'error');
            return;
        }
        
        // Enregistrer l'ancienne position
        const oldX = this.playerPosition.x;
        const oldY = this.playerPosition.y;
        
        // Déplacer le joueur
        this.grid[oldY][oldX] = 'empty';
        this.playerPosition.x = newX;
        this.playerPosition.y = newY;
        
        // Gérer la nouvelle case
        this.handleNewCell(newX, newY);
        
        this.moves++;
        this.updateDisplay();
        this.renderGrid();
        this.saveState();
    }

    handleNewCell(x, y) {
        const cellType = this.grid[y][x];
        
        switch(cellType) {
            case 'coin':
                this.coins++;
                this.score += 10;
                this.showMessage('Pièce collectée ! +10 points', 'success');
                this.grid[y][x] = 'player';
                break;
                
            case 'trap':
                this.lives--;
                this.timeLeft -= 10;
                this.showMessage('Piège ! -10 secondes et -1 vie', 'error');
                this.grid[y][x] = 'player';
                this.checkGameOver();
                break;
                
            case 'teleporter':
                this.handleTeleport(x, y);
                break;
                
            case 'key':
                this.keys++;
                this.score += 50;
                this.showMessage('Clé trouvée ! +50 points', 'success');
                this.grid[y][x] = 'player';
                
                if (this.keys >= 3 && !this.exitOpen) {
                    this.exitOpen = true;
                    this.grid[this.exitPosition.y][this.exitPosition.x] = 'openExit';
                    this.showMessage('La sortie est maintenant ouverte !', 'success');
                }
                break;
                
            case 'enemy':
                this.lives--;
                this.showMessage('Ennemi ! -1 vie', 'error');
                this.grid[y][x] = 'player';
                this.checkGameOver();
                break;
                
            case 'water':
                this.timeLeft -= 2;
                this.showMessage('Zone marécageuse... -2 secondes', 'warning');
                this.grid[y][x] = 'player';
                break;
                
            case 'fire':
                this.lives--;
                this.timeLeft -= 5;
                this.showMessage('Feu ! -5 secondes et -1 vie', 'error');
                this.grid[y][x] = 'player';
                this.checkGameOver();
                break;
                
            case 'chest':
                this.handleChest(x, y);
                break;
                
            case 'openExit':
                this.completeLevel();
                return;
                
            case 'exit':
                if (!this.exitOpen) {
                    this.showMessage('La sortie est verrouillée. Trouvez 3 clés !', 'warning');
                    this.grid[y][x] = 'exit';
                } else {
                    this.completeLevel();
                }
                break;
                
            default:
                this.grid[y][x] = 'player';
        }
    }

    handleTeleport(x, y) {
        for (const teleporter of this.teleporters) {
            if ((teleporter.entry.x === x && teleporter.entry.y === y) ||
                (teleporter.exit.x === x && teleporter.exit.y === y)) {
                
                const destination = (teleporter.entry.x === x && teleporter.entry.y === y) 
                    ? teleporter.exit 
                    : teleporter.entry;
                
                this.grid[y][x] = 'teleporter';
                this.playerPosition.x = destination.x;
                this.playerPosition.y = destination.y;
                
                const destCell = this.grid[destination.y][destination.x];
                if (destCell !== 'teleporter') {
                    this.grid[destination.y][destination.x] = 'player';
                }
                
                this.showMessage('Téléportation !', 'info');
                break;
            }
        }
    }

    handleChest(x, y) {
        if (Math.random() < 0.7) {
            this.keys++;
            this.score += 100;
            this.showMessage('Coffre ouvert ! Clé trouvée ! +100 points', 'success');
            
            if (this.keys >= 3 && !this.exitOpen) {
                this.exitOpen = true;
                this.grid[this.exitPosition.y][this.exitPosition.x] = 'openExit';
                this.showMessage('La sortie est maintenant ouverte !', 'success');
            }
        } else {
            this.score += 30;
            this.showMessage('Coffre ouvert... mais vide ! +30 points', 'info');
        }
        
        this.grid[y][x] = 'player';
    }

    checkPuzzleAnswer() {
        const answerInput = document.getElementById('puzzleAnswer');
        if (!answerInput) return;
        
        const answer = answerInput.value.trim();
        
        if (!answer) {
            this.showMessage('Veuillez entrer une réponse', 'error');
            return;
        }
        
        if (this.currentPuzzle > 0 && this.currentPuzzle <= this.puzzleSolutions.length) {
            const puzzle = this.puzzleSolutions[this.currentPuzzle - 1];
            
            if (answer.toLowerCase() === puzzle.solution.toLowerCase()) {
                const puzzlePoints = 100 + (this.currentPuzzle * 50);
                this.score += puzzlePoints;
                this.currentPuzzle++;
                
                this.showMessage(`Énigme résolue ! +${puzzlePoints} points`, 'success');
                
                this.openPathSegment();
                
                if (this.currentPuzzle > this.totalPuzzles) {
                    this.exitOpen = true;
                    if (this.grid[this.exitPosition.y]) {
                        this.grid[this.exitPosition.y][this.exitPosition.x] = 'openExit';
                    }
                    this.showMessage('Toutes les énigmes sont résolues ! La sortie est ouverte !', 'success');
                }
                
                this.updatePuzzleDisplay();
                answerInput.value = '';
            } else {
                this.timeLeft -= 15;
                this.showMessage('Mauvaise réponse ! -15 secondes', 'error');
            }
            
            this.updateDisplay();
        }
    }

    openPathSegment() {
        const directions = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
        ];
        
        for (let i = 0; i < 3; i++) {
            const x = Math.floor(Math.random() * (this.gridSize - 2)) + 1;
            const y = Math.floor(Math.random() * (this.gridSize - 2)) + 1;
            
            if (this.grid[y] && this.grid[y][x] === 'wall') {
                this.grid[y][x] = 'empty';
            }
        }
        
        this.renderGrid();
    }

    moveEnemies() {
        if (!this.gameStarted || !this.gameInterval) return;
        
        const directions = [
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 },
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 }
        ];
        
        for (const enemy of this.enemies) {
            if (this.grid[enemy.y][enemy.x] === 'enemy') {
                this.grid[enemy.y][enemy.x] = 'empty';
            }
            
            if (enemy.pattern === 'random' || Math.random() > 0.7) {
                enemy.direction = directions[Math.floor(Math.random() * directions.length)];
            }
            
            const newX = enemy.x + enemy.direction.dx * enemy.speed;
            const newY = enemy.y + enemy.direction.dy * enemy.speed;
            
            if (newX >= 1 && newX < this.gridSize - 1 && 
                newY >= 1 && newY < this.gridSize - 1 &&
                this.grid[newY][newX] !== 'wall' &&
                this.grid[newY][newX] !== 'exit' &&
                this.grid[newY][newX] !== 'openExit') {
                
                enemy.x = newX;
                enemy.y = newY;
            }
            
            if (enemy.x === this.playerPosition.x && enemy.y === this.playerPosition.y) {
                this.lives--;
                this.showMessage('Un ennemi vous a attaqué ! -1 vie', 'error');
                this.checkGameOver();
            }
            
            if (this.grid[enemy.y][enemy.x] === 'empty') {
                this.grid[enemy.y][enemy.x] = 'enemy';
            }
        }
        
        this.renderGrid();
    }

    updateEffects() {
        if (!this.gameStarted || !this.gameInterval) return;
        
        const teleporters = document.querySelectorAll('.teleporter');
        teleporters.forEach(tp => {
            tp.style.opacity = tp.style.opacity === '0.5' ? '1' : '0.5';
        });
        
        const enemies = document.querySelectorAll('.enemy');
        enemies.forEach(enemy => {
            enemy.style.transform = `translate(${Math.random() * 2 - 1}px, ${Math.random() * 2 - 1}px)`;
        });
        
        const fires = document.querySelectorAll('.fire');
        fires.forEach(fire => {
            fire.style.fontSize = `${Math.random() * 0.2 + 0.9}em`;
        });
    }

    showSolutionHint() {
        if (this.timeLeft <= 30) {
            this.showMessage('Pas assez de temps pour un indice !', 'error');
            return;
        }
        
        this.timeLeft -= 30;
        
        if (this.currentPuzzle > 0 && this.currentPuzzle <= this.puzzleSolutions.length) {
            const puzzle = this.puzzleSolutions[this.currentPuzzle - 1];
            this.showMessage(`Indice : ${puzzle.hint} (-30 secondes)`, 'info');
        }
        
        this.updateDisplay();
    }

    showPuzzleHint() {
        if (this.timeLeft <= 15) {
            this.showMessage('Pas assez de temps pour un indice !', 'error');
            return;
        }
        
        this.timeLeft -= 15;
        
        const cells = document.querySelectorAll('.maze-cell');
        cells.forEach(cell => {
            const x = parseInt(cell.dataset.x);
            const y = parseInt(cell.dataset.y);
            
            if (this.grid[y] && this.grid[y][x] === 'wall') {
                cell.style.backgroundColor = 'rgba(46, 64, 87, 0.8)';
            }
        });
        
        this.showMessage('Carte révélée pendant 3 secondes ! -15s', 'info');
        
        setTimeout(() => {
            this.renderGrid();
        }, 3000);
        
        this.updateDisplay();
    }

    toggleFullscreen() {
        const gameContainer = document.querySelector('.game-container');
        
        if (!document.fullscreenElement) {
            if (gameContainer.requestFullscreen) {
                gameContainer.requestFullscreen();
            } else if (gameContainer.webkitRequestFullscreen) {
                gameContainer.webkitRequestFullscreen();
            } else if (gameContainer.msRequestFullscreen) {
                gameContainer.msRequestFullscreen();
            }
            this.isFullscreen = true;
            const fullscreenBtn = document.getElementById('fullscreenBtn');
            if (fullscreenBtn) {
                fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
            this.isFullscreen = false;
            const fullscreenBtn = document.getElementById('fullscreenBtn');
            if (fullscreenBtn) {
                fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
            }
        }
    }

    showMapHint() {
        if (this.timeLeft <= 15) {
            this.showMessage('Pas assez de temps pour utiliser la carte !', 'error');
            return;
        }
        
        this.timeLeft -= 15;
        
        const cells = document.querySelectorAll('.maze-cell');
        cells.forEach(cell => {
            const x = parseInt(cell.dataset.x);
            const y = parseInt(cell.dataset.y);
            
            if (this.grid[y] && this.grid[y][x] === 'wall') {
                cell.style.backgroundColor = 'rgba(46, 64, 87, 0.8)';
            }
        });
        
        this.showMessage('Carte révélée pendant 3 secondes ! -15s', 'info');
        
        setTimeout(() => {
            this.renderGrid();
        }, 3000);
        
        this.updateDisplay();
    }

    completeLevel() {
        const timeBonus = Math.max(0, this.timeLeft) * 2;
        const coinBonus = this.coins * 5;
        const keyBonus = this.keys * 50;
        const levelBonus = this.level * 100;
        const moveBonus = Math.max(0, 500 - this.moves);
        
        this.score += timeBonus + coinBonus + keyBonus + levelBonus + moveBonus;
        
        this.showMessage(`Niveau ${this.level} terminé ! Bonus: ${timeBonus + coinBonus + keyBonus + levelBonus + moveBonus} points`, 'success');
        
        this.level++;
        
        if (this.level % 3 === 0) {
            const difficulties = ['facile', 'normal', 'difficile', 'expert'];
            const currentIndex = difficulties.indexOf(this.difficulty);
            if (currentIndex < difficulties.length - 1) {
                this.difficulty = difficulties[currentIndex + 1];
                const difficultySelect = document.getElementById('difficultySelect');
                if (difficultySelect) {
                    difficultySelect.value = this.difficulty;
                }
            }
        }
        
        this.timeLeft = 600 + (this.level * 30);
        this.coins = 0;
        this.keys = 0;
        this.moves = 0;
        this.lives = Math.min(5, this.lives + 1);
        this.exitOpen = false;
        this.currentPuzzle = 1;
        
        setTimeout(() => {
            this.generateGrid();
            this.renderGrid();
            this.updatePuzzleDisplay();
            this.updateDisplay();
            
            this.showMessage(`Niveau ${this.level} - ${this.difficulty.charAt(0).toUpperCase() + this.difficulty.slice(1)}`, 'info');
        }, 2000);
    }

    checkGameOver() {
        if (this.lives <= 0) {
            this.gameOver('Plus de vies !');
        }
    }

    gameOver(reason) {
        clearInterval(this.gameInterval);
        clearInterval(this.enemyInterval);
        clearInterval(this.effectsInterval);
        
        this.gameStarted = false;
        this.gameInterval = null;
        this.enemyInterval = null;
        this.effectsInterval = null;
        
        if (typeof StorageManager !== 'undefined') {
            StorageManager.saveScore('labyrinthe', this.score);
        }
        
        const totalBonuses = {
            pièces: this.coins * 10,
            clés: this.keys * 50,
            temps: Math.max(0, this.timeLeft) * 2,
            niveau: this.level * 100,
            mouvements: Math.max(0, 500 - this.moves)
        };
        
        const totalScore = Object.values(totalBonuses).reduce((a, b) => a + b, 0);
        
        document.getElementById('gameContent').innerHTML = `
            <div class="game-over">
                <h2>${reason === 'Plus de vies !' ? '💀' : '⏱️'} ${reason}</h2>
                
                <div class="final-stats">
                    <div class="stat-final">
                        <h3>Score Final</h3>
                        <p class="big-number">${totalScore}</p>
                    </div>
                    
                    <div class="stats-grid">
                        <div class="stat-item">
                            <i class="fas fa-layer-group"></i>
                            <span>Niveau atteint: ${this.level}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-key"></i>
                            <span>Clés trouvées: ${this.keys}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-coins"></i>
                            <span>Pièces: ${this.coins}</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-shoe-prints"></i>
                            <span>Mouvements: ${this.moves}</span>
                        </div>
                    </div>
                    
                    <div class="bonus-breakdown">
                        <h4>Détail des points :</h4>
                        <ul>
                            <li>Pièces: ${totalBonuses.pièces} pts</li>
                            <li>Clés: ${totalBonuses.clés} pts</li>
                            <li>Temps restant: ${totalBonuses.temps} pts</li>
                            <li>Niveau: ${totalBonuses.niveau} pts</li>
                            <li>Mouvements: ${totalBonuses.mouvements} pts</li>
                        </ul>
                    </div>
                </div>
                
                <div class="achievements">
                    <h4><i class="fas fa-trophy"></i> Récompenses :</h4>
                    ${this.getAchievements()}
                </div>
                
                <div class="actions">
                    <button onclick="new LabyrintheGame().init()" class="btn btn-primary">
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
        
        if (this.level >= 5) {
            achievements += '<p>🏆 Maître du labyrinthe (Niveau 5+)</p>';
        }
        if (this.coins >= 50) {
            achievements += '<p>💰 Riche comme Crésus (50+ pièces)</p>';
        }
        if (this.moves <= 100) {
            achievements += '<p>⚡ Éclair (Moins de 100 mouvements)</p>';
        }
        if (this.keys >= 5) {
            achievements += '<p>🗝️ Collectionneur de clés (5+ clés)</p>';
        }
        
        return achievements || '<p>Continuez à jouer pour débloquer des récompenses !</p>';
    }

    togglePause() {
        if (!this.gameInterval) return;
        
        if (this.isPaused) {
            this.gameInterval = setInterval(() => {
                this.timeLeft--;
                this.updateDisplay();
                
                if (this.timeLeft <= 0) {
                    this.gameOver('Temps écoulé !');
                }
            }, 1000);
            
            this.enemyInterval = setInterval(() => {
                this.moveEnemies();
            }, 2000);
            
            this.effectsInterval = setInterval(() => {
                this.updateEffects();
            }, 500);
            
            this.isPaused = false;
            this.showMessage('Jeu repris', 'info');
        } else {
            clearInterval(this.gameInterval);
            clearInterval(this.enemyInterval);
            clearInterval(this.effectsInterval);
            this.isPaused = true;
            this.showMessage('Jeu en pause', 'info');
            this.saveState();
        }
    }

    updateDisplay() {
        const levelElement = document.getElementById('level');
        const keysElement = document.getElementById('keys');
        const coinsElement = document.getElementById('coins');
        const livesElement = document.getElementById('lives');
        const timerDisplay = document.getElementById('timerDisplay');
        const puzzleCount = document.getElementById('puzzleCount');
        
        if (levelElement) levelElement.textContent = this.level;
        if (keysElement) keysElement.textContent = `${this.keys}/3`;
        if (coinsElement) coinsElement.textContent = this.coins;
        
        if (livesElement) {
            let livesHTML = '';
            for (let i = 0; i < 5; i++) {
                livesHTML += i < this.lives ? '❤️' : '🖤';
            }
            livesElement.innerHTML = livesHTML;
        }
        
        if (timerDisplay) {
            const minutes = Math.floor(this.timeLeft / 60);
            const seconds = this.timeLeft % 60;
            timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
        
        if (puzzleCount) {
            puzzleCount.textContent = `${this.currentPuzzle}/${this.totalPuzzles}`;
        }
        
        const currentScoreElement = document.getElementById('currentScore');
        const timerElement = document.getElementById('timer');
        
        if (currentScoreElement) currentScoreElement.textContent = `Score: ${this.score}`;
        if (timerElement) {
            const minutes = Math.floor(this.timeLeft / 60);
            const seconds = this.timeLeft % 60;
            timerElement.textContent = `Temps: ${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    showMessage(text, type) {
        const message = document.getElementById('message');
        if (!message) return;
        
        message.textContent = text;
        message.className = `message message-${type}`;
        message.style.display = 'block';
        
        setTimeout(() => {
            message.style.display = 'none';
        }, 3000);
    }

    loadSavedState() {
        if (typeof StorageManager !== 'undefined') {
            const saved = StorageManager.loadGameState('labyrinthe');
            if (saved) {
                this.score = saved.score || 0;
                this.level = saved.level || 1;
                this.timeLeft = saved.timeLeft || 600;
                this.coins = saved.coins || 0;
                this.keys = saved.keys || 0;
                this.lives = saved.lives || 3;
                this.moves = saved.moves || 0;
                this.exitOpen = saved.exitOpen || false;
                this.difficulty = saved.difficulty || 'normal';
                this.currentPuzzle = saved.currentPuzzle || 1;
                
                this.updateDisplay();
                
                if (this.timeLeft > 0) {
                    this.showMessage('Partie en cours trouvée', 'info');
                }
            }
        }
    }

    saveState() {
        if (typeof StorageManager !== 'undefined' && this.gameInterval) {
            StorageManager.saveGameState('labyrinthe', {
                score: this.score,
                level: this.level,
                timeLeft: this.timeLeft,
                coins: this.coins,
                keys: this.keys,
                lives: this.lives,
                moves: this.moves,
                exitOpen: this.exitOpen,
                difficulty: this.difficulty,
                currentPuzzle: this.currentPuzzle,
                playerPosition: this.playerPosition
            });
        }
    }
}

function initLabyrinthe() {
    new LabyrintheGame();
}