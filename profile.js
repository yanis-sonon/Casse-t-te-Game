// Gestion du profil utilisateur
class ProfileManager {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupModals();
    }

    bindEvents() {
        // Bouton pour afficher le profil est géré par auth.js
        // Bouton retour depuis le profil est géré par menu.js
        
        // Bouton modifier profil
        const editProfileBtn = document.getElementById('editProfileBtn');
        if (editProfileBtn) {
            editProfileBtn.addEventListener('click', () => this.openEditModal());
        }
        
        // Bouton annuler modification
        const cancelEditBtn = document.getElementById('cancelEditBtn');
        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => this.closeModal('editProfileModal'));
        }
        
        // Bouton supprimer statistiques
        const deleteStatsBtn = document.getElementById('deleteStatsBtn');
        if (deleteStatsBtn) {
            deleteStatsBtn.addEventListener('click', () => this.deleteStats());
        }
        
        // Formulaire de modification
        const editProfileForm = document.getElementById('editProfileForm');
        if (editProfileForm) {
            editProfileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProfileChanges();
            });
        }
    }

    setupModals() {
        // Fermer les modaux en cliquant sur X
        document.querySelectorAll('#editProfileModal .close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                this.closeModal('editProfileModal');
            });
        });
        
        // Fermer les modaux en cliquant à l'extérieur
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
    }

    openModal(modalId) {
        document.getElementById(modalId).style.display = 'flex';
    }

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
        const errorElement = document.getElementById(modalId.replace('Modal', 'Error'));
        if (errorElement) {
            errorElement.textContent = '';
        }
    }

    openEditModal() {
        const user = StorageManager.getCurrentUser();
        if (!user) return;
        
        document.getElementById('editUsername').value = user.username || '';
        document.getElementById('editGender').value = user.gender || '';
        document.getElementById('editAge').value = user.age || '';
        
        this.openModal('editProfileModal');
    }

    loadProfileData() {
        const user = StorageManager.getCurrentUser();
        if (!user) {
            console.warn('Aucun utilisateur connecté');
            return;
        }
        
        // Informations personnelles
        document.getElementById('profileUsername').textContent = user.username || 'Inconnu';
        document.getElementById('profileGender').textContent = this.getGenderText(user.gender);
        document.getElementById('profileAge').textContent = user.age || 'Non spécifié';
        document.getElementById('profileJoinDate').textContent = user.createdAt ? 
            new Date(user.createdAt).toLocaleDateString('fr-FR') : 'Date inconnue';
        
        // Charger les statistiques
        this.loadUserStats(user.username);
    }

    loadUserStats(username) {
        if (!username) return;
        
        const userStats = StorageManager.getUserStats(username);
        if (!userStats) return;
        
        let totalBestScore = 0;
        let totalPlayTime = 0;
        let totalGamesPlayed = 0;
        
        // Jeux disponibles
        const games = [
            { id: 'azertype', name: 'AzerType', icon: 'keyboard' },
            { id: 'devinette', name: 'Devinette', icon: 'question' },
            { id: 'labyrinthe', name: 'Labyrinthe', icon: 'th' },
            { id: 'memory', name: 'Memory', icon: 'images' },
            { id: 'qcm', name: 'Devinette QCM', icon: 'list-ol' }
        ];
        
        games.forEach(game => {
            const gameStats = userStats.gameStats?.[game.id] || {};
            const score = userStats.scores?.[game.id] || 0;
            const gamesPlayed = gameStats.gamesPlayed || 0;
            const playTime = gameStats.totalPlayTime || 0;
            
            // Calculer le niveau
            const level = this.calculateLevel(score);
            
            // Mettre à jour l'affichage
            const scoreElement = document.getElementById(`${game.id}ProfileScore`);
            const levelElement = document.getElementById(`${game.id}Level`);
            const gamesPlayedElement = document.getElementById(`${game.id}GamesPlayed`);
            
            if (scoreElement) scoreElement.textContent = score;
            if (levelElement) {
                levelElement.textContent = level;
                levelElement.className = `level-badge ${this.getLevelClass(level)}`;
            }
            if (gamesPlayedElement) gamesPlayedElement.textContent = gamesPlayed;
            
            // Ajouter aux totaux
            totalBestScore += score;
            totalPlayTime += playTime;
            totalGamesPlayed += gamesPlayed;
        });
        
        // Mettre à jour les statistiques globales
        document.getElementById('totalBestScore').textContent = totalBestScore;
        document.getElementById('totalPlayTime').textContent = this.formatPlayTime(totalPlayTime);
        document.getElementById('totalGamesPlayed').textContent = totalGamesPlayed;
    }

    calculateLevel(score) {
        if (score >= 1000) return 'Expert';
        if (score >= 500) return 'Avancé';
        if (score >= 100) return 'Intermédiaire';
        return 'Débutant';
    }

    getLevelClass(level) {
        switch(level) {
            case 'Expert': return 'level-expert';
            case 'Avancé': return 'level-advanced';
            case 'Intermédiaire': return 'level-intermediate';
            default: return 'level-beginner';
        }
    }

    getGenderText(genderCode) {
        switch(genderCode) {
            case 'M': return 'Homme';
            case 'F': return 'Femme';
            case 'O': return 'Autre';
            default: return 'Non spécifié';
        }
    }

    formatPlayTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours > 0) {
            return `${hours}h ${mins.toString().padStart(2, '0')}min`;
        }
        return `${mins}min`;
    }

    saveProfileChanges() {
        const currentUser = StorageManager.getCurrentUser();
        if (!currentUser) return;
        
        const username = document.getElementById('editUsername').value.trim();
        const gender = document.getElementById('editGender').value;
        const age = parseInt(document.getElementById('editAge').value);
        const password = document.getElementById('currentPassword').value;
        
        // Validation
        if (!username || !gender || !age || !password) {
            document.getElementById('editProfileError').textContent = 'Tous les champs sont obligatoires';
            return;
        }
        
        if (age < 9) {
            document.getElementById('editProfileError').textContent = 'L\'âge doit être d\'au moins 9 ans';
            return;
        }
        
        if (username.length < 3) {
            document.getElementById('editProfileError').textContent = 'Le nom d\'utilisateur doit contenir au moins 3 caractères';
            return;
        }
        
        // Vérifier le mot de passe
        const users = StorageManager.getUsers();
        const user = users.find(u => u.username === currentUser.username && u.password === password);
        
        if (!user) {
            document.getElementById('editProfileError').textContent = 'Mot de passe incorrect';
            return;
        }
        
        // Vérifier si le nouveau nom est déjà utilisé (sauf par l'utilisateur actuel)
        if (username !== currentUser.username) {
            const usernameExists = users.some(u => u.username === username);
            if (usernameExists) {
                document.getElementById('editProfileError').textContent = 'Ce nom d\'utilisateur est déjà utilisé';
                return;
            }
        }
        
        // Mettre à jour l'utilisateur
        const updatedUser = {
            ...user,
            username: username,
            gender: gender,
            age: age
        };
        
        // Mettre à jour dans la liste des utilisateurs
        const updatedUsers = users.map(u => 
            u.username === currentUser.username ? updatedUser : u
        );
        
        // Sauvegarder les changements
        localStorage.setItem(StorageManager.KEYS.USERS, JSON.stringify(updatedUsers));
        
        // Mettre à jour l'utilisateur courant
        const currentUserData = {
            ...currentUser,
            username: username,
            gender: gender,
            age: age
        };
        localStorage.setItem(StorageManager.KEYS.CURRENT_USER, JSON.stringify(currentUserData));
        
        // Mettre à jour les scores et statistiques avec le nouveau nom
        this.updateUserReferences(currentUser.username, username);
        
        // Mettre à jour l'affichage
        this.loadProfileData();
        this.updateWelcomeMessage();
        
        // Fermer le modal
        this.closeModal('editProfileModal');
        
        // Afficher un message de succès
        this.showMessage('Profil mis à jour avec succès !', 'success');
    }

    updateUserReferences(oldUsername, newUsername) {
        // Mettre à jour les références dans les scores
        const scores = StorageManager.getScores();
        if (scores[oldUsername]) {
            scores[newUsername] = scores[oldUsername];
            delete scores[oldUsername];
            localStorage.setItem(StorageManager.KEYS.SCORES, JSON.stringify(scores));
        }
        
        // Mettre à jour les références dans les statistiques
        const gameStats = StorageManager.getGameStats();
        if (gameStats[oldUsername]) {
            gameStats[newUsername] = gameStats[oldUsername];
            delete gameStats[oldUsername];
            localStorage.setItem(StorageManager.KEYS.GAME_STATS, JSON.stringify(gameStats));
        }
    }

    updateWelcomeMessage() {
        const user = StorageManager.getCurrentUser();
        const welcomeMessage = document.getElementById('welcomeMessage');
        if (user && welcomeMessage) {
            welcomeMessage.textContent = `Bonjour, ${user.username}`;
        }
    }

    deleteStats() {
        if (!confirm('Êtes-vous sûr de vouloir supprimer toutes vos statistiques ? Cette action est irréversible.')) {
            return;
        }
        
        const user = StorageManager.getCurrentUser();
        if (!user) return;
        
        // Réinitialiser les statistiques
        StorageManager.deleteUserStats(user.username);
        
        // Recharger les données
        this.loadUserStats(user.username);
        
        // Afficher un message
        this.showMessage('Toutes vos statistiques ont été supprimées.', 'info');
    }

    showMessage(text, type) {
        const message = document.createElement('div');
        message.textContent = text;
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: bold;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        if (type === 'success') {
            message.style.backgroundColor = '#2ecc71';
        } else if (type === 'error') {
            message.style.backgroundColor = '#e74c3c';
        } else {
            message.style.backgroundColor = '#3498db';
        }
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (message.parentNode) {
                    document.body.removeChild(message);
                }
            }, 300);
        }, 3000);
    }
}

// Initialiser le gestionnaire de profil
document.addEventListener('DOMContentLoaded', () => {
    new ProfileManager();
});

// Fonction globale pour charger les données du profil
function loadProfileData() {
    const profileManager = new ProfileManager();
    profileManager.loadProfileData();
}