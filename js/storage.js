// Gestion du localStorage
const StorageManager = {
    // Clés
    KEYS: {
        USERS: 'game_users',
        CURRENT_USER: 'current_user',
        SCORES: 'game_scores',
        GAME_STATES: 'game_states'
    },

    // Initialiser
    init() {
        if (!localStorage.getItem(this.KEYS.USERS)) {
            localStorage.setItem(this.KEYS.USERS, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.KEYS.SCORES)) {
            localStorage.setItem(this.KEYS.SCORES, JSON.stringify({}));
        }
        if (!localStorage.getItem(this.KEYS.GAME_STATES)) {
            localStorage.setItem(this.KEYS.GAME_STATES, JSON.stringify({}));
        }
    },

    // Utilisateurs
    registerUser(username, password, gender, age) {
        const users = this.getUsers();
        
        if (users.some(u => u.username === username)) {
            return { success: false, message: "Nom d'utilisateur déjà utilisé" };
        }

        const newUser = {
            username,
            password, // Note: En production, il faudrait hacher le mot de passe
            gender,
            age: parseInt(age),
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
        return { success: true };
    },

    authenticateUser(username, password) {
        const users = this.getUsers();
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            const userData = { username: user.username, gender: user.gender, age: user.age };
            localStorage.setItem(this.KEYS.CURRENT_USER, JSON.stringify(userData));
            return { success: true, user: userData };
        }
        
        return { success: false, message: "Nom d'utilisateur ou mot de passe incorrect" };
    },

    getCurrentUser() {
        const userJson = localStorage.getItem(this.KEYS.CURRENT_USER);
        return userJson ? JSON.parse(userJson) : null;
    },

    logoutUser() {
        localStorage.removeItem(this.KEYS.CURRENT_USER);
    },

    getUsers() {
        const usersJson = localStorage.getItem(this.KEYS.USERS);
        return usersJson ? JSON.parse(usersJson) : [];
    },

    // Scores
    saveScore(game, score) {
        const user = this.getCurrentUser();
        if (!user) return false;

        const scores = this.getScores();
        const username = user.username;

        if (!scores[username]) scores[username] = {};
        
        const currentScore = scores[username][game] || 0;
        if (score > currentScore) {
            scores[username][game] = score;
            localStorage.setItem(this.KEYS.SCORES, JSON.stringify(scores));
            return true;
        }
        
        return false;
    },

    getScore(game) {
        const user = this.getCurrentUser();
        if (!user) return 0;

        const scores = this.getScores();
        const username = user.username;

        return scores[username] && scores[username][game] ? scores[username][game] : 0;
    },

    getScores() {
        const scoresJson = localStorage.getItem(this.KEYS.SCORES);
        return scoresJson ? JSON.parse(scoresJson) : {};
    },

    // États de jeu
    saveGameState(game, state) {
        const user = this.getCurrentUser();
        if (!user) return false;

        const states = this.getGameStates();
        const username = user.username;

        if (!states[username]) states[username] = {};
        states[username][game] = state;

        localStorage.setItem(this.KEYS.GAME_STATES, JSON.stringify(states));
        return true;
    },

    loadGameState(game) {
        const user = this.getCurrentUser();
        if (!user) return null;

        const states = this.getGameStates();
        const username = user.username;

        return states[username] && states[username][game] ? states[username][game] : null;
    },

    deleteGameState(game) {
        const user = this.getCurrentUser();
        if (!user) return false;

        const states = this.getGameStates();
        const username = user.username;

        if (states[username] && states[username][game]) {
            delete states[username][game];
            localStorage.setItem(this.KEYS.GAME_STATES, JSON.stringify(states));
            return true;
        }

        return false;
    },

    getGameStates() {
        const statesJson = localStorage.getItem(this.KEYS.GAME_STATES);
        return statesJson ? JSON.parse(statesJson) : {};
    }
};

// Initialiser
StorageManager.init();

// Wrapper de compatibilité pour l'ancien API `gameStorage`
const gameStorage = {
    saveScore: (game, score) => StorageManager.saveScore(game, score),
    getScore: (game) => StorageManager.getScore(game),
    getAllScores: () => StorageManager.getScores(),
    saveGameState: (game, state) => StorageManager.saveGameState(game, state),
    getGameState: (game) => StorageManager.loadGameState(game),
    clearGameState: (game) => StorageManager.deleteGameState(game),
    findUser: (username) => {
        const users = StorageManager.getUsers();
        return users.find(u => u.username === username) || null;
    },
    setCurrentUser: (user) => localStorage.setItem(StorageManager.KEYS.CURRENT_USER, JSON.stringify(user)),
    getCurrentUser: () => StorageManager.getCurrentUser(),
    usernameExists: (username) => StorageManager.getUsers().some(u => u.username === username),
    saveUser: (user) => {
        const users = StorageManager.getUsers();
        users.push(user);
        localStorage.setItem(StorageManager.KEYS.USERS, JSON.stringify(users));
    },
    clearCurrentUser: () => StorageManager.logoutUser()
};

// Rendre accessible globalement pour les anciens scripts
window.gameStorage = gameStorage;