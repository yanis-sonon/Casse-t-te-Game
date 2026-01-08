// Gestion du localStorage
const StorageManager = {
    // Clés
    KEYS: {
        USERS: 'game_users',
        CURRENT_USER: 'current_user',
        SCORES: 'game_scores',
        GAME_STATS: 'game_stats',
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
        if (!localStorage.getItem(this.KEYS.GAME_STATS)) {
            localStorage.setItem(this.KEYS.GAME_STATS, JSON.stringify({}));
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
            password,
            gender,
            age: parseInt(age),
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
        
        // Connecter automatiquement
        this.authenticateUser(username, password);
        
        return { success: true };
    },

    authenticateUser(username, password) {
        const users = this.getUsers();
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            // Mettre à jour la date de dernière connexion
            user.lastLogin = new Date().toISOString();
            this.updateUser(user);
            
            const userData = { 
                username: user.username, 
                gender: user.gender, 
                age: user.age,
                createdAt: user.createdAt,
                lastLogin: user.lastLogin
            };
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

    updateUser(updatedUser) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.username === updatedUser.username);
        if (index !== -1) {
            users[index] = updatedUser;
            localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
            return true;
        }
        return false;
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

    // Statistiques de jeu
    saveGameStats(game, stats) {
        const user = this.getCurrentUser();
        if (!user) return false;

        const allStats = this.getGameStats();
        const username = user.username;

        if (!allStats[username]) allStats[username] = {};
        if (!allStats[username][game]) {
            allStats[username][game] = {
                gamesPlayed: 0,
                totalPlayTime: 0,
                bestScore: 0,
                lastPlayed: null
            };
        }

        // Mettre à jour les statistiques
        const gameStats = allStats[username][game];
        gameStats.gamesPlayed += stats.gamesPlayed || 0;
        gameStats.totalPlayTime += stats.playTime || 0;
        
        if (stats.score > gameStats.bestScore) {
            gameStats.bestScore = stats.score;
        }
        
        gameStats.lastPlayed = new Date().toISOString();

        localStorage.setItem(this.KEYS.GAME_STATS, JSON.stringify(allStats));
        return true;
    },

    getGameStats(username = null) {
        const statsJson = localStorage.getItem(this.KEYS.GAME_STATS);
        const allStats = statsJson ? JSON.parse(statsJson) : {};
        
        if (username) {
            return allStats[username] || {};
        }
        
        return allStats;
    },

    // États de parties (sauvegardes)
    getGameStates() {
        const statesJson = localStorage.getItem(this.KEYS.GAME_STATES);
        return statesJson ? JSON.parse(statesJson) : {};
    },

    saveGameState(game, state) {
        const user = this.getCurrentUser();
        const owner = user ? user.username : '_global';

        const allStates = this.getGameStates();
        if (!allStates[owner]) allStates[owner] = {};
        allStates[owner][game] = state;

        localStorage.setItem(this.KEYS.GAME_STATES, JSON.stringify(allStates));
        return true;
    },

    loadGameState(game) {
        const user = this.getCurrentUser();
        const owner = user ? user.username : '_global';

        const allStates = this.getGameStates();
        if (allStates[owner] && allStates[owner][game]) {
            return allStates[owner][game];
        }
        return null;
    },

    deleteGameState(game) {
        const user = this.getCurrentUser();
        const owner = user ? user.username : '_global';

        const allStates = this.getGameStates();
        if (allStates[owner] && allStates[owner][game]) {
            delete allStates[owner][game];
            localStorage.setItem(this.KEYS.GAME_STATES, JSON.stringify(allStates));
            return true;
        }
        return false;
    },

    getUserGameStats(username) {
        const stats = this.getGameStats();
        return stats[username] || {};
    },

    updateUserStats(username, game, score, playTime = 0) {
        const stats = this.getGameStats();
        if (!stats[username]) stats[username] = {};
        if (!stats[username][game]) {
            stats[username][game] = {
                gamesPlayed: 0,
                totalPlayTime: 0,
                bestScore: 0,
                lastPlayed: null
            };
        }

        const gameStats = stats[username][game];
        gameStats.gamesPlayed++;
        gameStats.totalPlayTime += playTime;
        
        if (score > gameStats.bestScore) {
            gameStats.bestScore = score;
        }
        
        gameStats.lastPlayed = new Date().toISOString();
        
        // Sauvegarder aussi le score séparément
        this.saveScore(game, score);
        
        localStorage.setItem(this.KEYS.GAME_STATS, JSON.stringify(stats));
        return gameStats;
    },

    getUserStats(username) {
        const user = username ? { username } : this.getCurrentUser();
        if (!user) return null;

        const scores = this.getScores();
        const stats = this.getGameStats();
        const userScores = scores[user.username] || {};
        const userStats = stats[user.username] || {};

        return {
            username: user.username,
            scores: userScores,
            gameStats: userStats
        };
    },

    deleteUserStats(username) {
        const user = username ? { username } : this.getCurrentUser();
        if (!user) return false;

        const scores = this.getScores();
        const stats = this.getGameStats();

        delete scores[user.username];
        delete stats[user.username];

        localStorage.setItem(this.KEYS.SCORES, JSON.stringify(scores));
        localStorage.setItem(this.KEYS.GAME_STATS, JSON.stringify(stats));
        
        return true;
    },

    // Fonctions utilitaires
    getTotalBestScore(username) {
        const userScores = this.getUserStats(username)?.scores || {};
        return Object.values(userScores).reduce((total, score) => total + score, 0);
    },

    getTotalPlayTime(username) {
        const userStats = this.getUserStats(username)?.gameStats || {};
        let totalTime = 0;
        Object.values(userStats).forEach(game => {
            totalTime += game.totalPlayTime || 0;
        });
        return totalTime;
    },

    getTotalGamesPlayed(username) {
        const userStats = this.getUserStats(username)?.gameStats || {};
        let totalGames = 0;
        Object.values(userStats).forEach(game => {
            totalGames += game.gamesPlayed || 0;
        });
        return totalGames;
    }
};

// Initialiser
StorageManager.init();

// Wrapper de compatibilité pour l'ancien API `gameStorage`
const gameStorage = {
    saveScore: (game, score) => StorageManager.saveScore(game, score),
    getScore: (game) => StorageManager.getScore(game),
    getAllScores: () => StorageManager.getScores(),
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
    clearCurrentUser: () => StorageManager.logoutUser(),
    
    // Nouvelles fonctions
    updateGameStats: (game, score, playTime = 0) => {
        const user = StorageManager.getCurrentUser();
        if (user) {
            return StorageManager.updateUserStats(user.username, game, score, playTime);
        }
        return null;
    },
    getUserStats: (username) => StorageManager.getUserStats(username),
    deleteUserStats: (username) => StorageManager.deleteUserStats(username)
};

// Rendre accessible globalement
window.gameStorage = gameStorage;
window.StorageManager = StorageManager;