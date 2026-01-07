// Gestion du menu principal
function updateScores() {
    // Cette fonction met à jour les scores affichés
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
    
    // Rafraîchir les scores toutes les 30 secondes
    setInterval(updateScores, 30000);
});