// Gestion du menu principal
function updateScores() {
    if (typeof StorageManager === 'undefined') {
        console.warn('StorageManager non disponible');
        return;
    }
    
    const games = ['azertype', 'devinette', 'labyrinthe', 'memory', 'qcm'];
    
    games.forEach(game => {
        const score = StorageManager.getScore(game);
        const element = document.getElementById(`${game}Score`);
        if (element) {
            element.textContent = score;
        }
    });
}

// Initialiser le menu quand la page est chargée
document.addEventListener('DOMContentLoaded', function() {
    console.log('Menu initialisé');
    
    // Mettre à jour les scores
    updateScores();
    
    // Gérer le bouton retour au menu
    const backToMenuBtn = document.getElementById('backToMenu');
    if (backToMenuBtn) {
        backToMenuBtn.addEventListener('click', function() {
            document.getElementById('gameArea').style.display = 'none';
            document.getElementById('gameMenu').style.display = 'block';
            document.getElementById('profileSection').style.display = 'none';
        });
    }
    
    // Gérer le bouton retour depuis le profil
    const backToMenuFromProfile = document.getElementById('backToMenuFromProfile');
    if (backToMenuFromProfile) {
        backToMenuFromProfile.addEventListener('click', function() {
            document.getElementById('profileSection').style.display = 'none';
            document.getElementById('gameMenu').style.display = 'block';
        });
    }
    
    // Rafraîchir les scores toutes les 30 secondes
    setInterval(updateScores, 30000);
});

// Fonction pour retourner au menu (utilisée depuis les jeux)
function returnToMenu() {
    document.getElementById('gameArea').style.display = 'none';
    document.getElementById('profileSection').style.display = 'none';
    document.getElementById('gameMenu').style.display = 'block';
    
    // Arrêter tous les jeux en cours si nécessaire
    if (typeof stopAllGames === 'function') {
        stopAllGames();
    }
}