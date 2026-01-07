// Gestion de l'authentification
class AuthManager {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateUI();
    }

    bindEvents() {
        // Boutons de connexion/inscription
        document.getElementById('loginBtn').addEventListener('click', () => this.showModal('login'));
        document.getElementById('registerBtn').addEventListener('click', () => this.showModal('register'));
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());

        // Fermer les modals
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => this.hideModals());
        });

        // Fermer en cliquant en dehors
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModals();
            }
        });

        // Formulaires
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });
    }

    showModal(modalType) {
        this.hideModals();
        
        if (modalType === 'login') {
            document.getElementById('loginModal').style.display = 'block';
        } else if (modalType === 'register') {
            document.getElementById('registerModal').style.display = 'block';
        }
    }

    hideModals() {
        document.getElementById('loginModal').style.display = 'none';
        document.getElementById('registerModal').style.display = 'none';
        this.clearErrors();
    }

    clearErrors() {
        document.getElementById('loginError').textContent = '';
        document.getElementById('registerError').textContent = '';
    }

    handleLogin() {
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!username || !password) {
            document.getElementById('loginError').textContent = 'Veuillez remplir tous les champs';
            return;
        }

        const result = StorageManager.authenticateUser(username, password);
        
        if (result.success) {
            this.hideModals();
            this.updateUI();
            document.getElementById('loginForm').reset();
            this.showMessage('Connexion réussie !', 'success');
        } else {
            document.getElementById('loginError').textContent = result.message;
        }
    }

    handleRegister() {
        const username = document.getElementById('registerUsername').value.trim();
        const password = document.getElementById('registerPassword').value;
        const gender = document.getElementById('gender').value;
        const age = parseInt(document.getElementById('age').value);

        // Validation
        if (!username || !password || !gender || !age) {
            document.getElementById('registerError').textContent = 'Veuillez remplir tous les champs';
            return;
        }

        if (username.length < 3) {
            document.getElementById('registerError').textContent = 'Le nom d\'utilisateur doit contenir au moins 3 caractères';
            return;
        }

        if (password.length < 4) {
            document.getElementById('registerError').textContent = 'Le mot de passe doit contenir au moins 4 caractères';
            return;
        }

        if (age < 9) {
            document.getElementById('registerError').textContent = 'L\'âge doit être d\'au moins 9 ans';
            return;
        }

        const result = StorageManager.registerUser(username, password, gender, age);
        
        if (result.success) {
            // Auto-connexion après inscription
            StorageManager.authenticateUser(username, password);
            this.hideModals();
            this.updateUI();
            document.getElementById('registerForm').reset();
            this.showMessage('Inscription réussie ! Vous êtes maintenant connecté.', 'success');
        } else {
            document.getElementById('registerError').textContent = result.message;
        }
    }

    logout() {
        StorageManager.logoutUser();
        this.updateUI();
        this.showMessage('Déconnexion réussie', 'info');
    }

    updateUI() {
        const user = StorageManager.getCurrentUser();
        const welcomeMessage = document.getElementById('welcomeMessage');
        const loginBtn = document.getElementById('loginBtn');
        const registerBtn = document.getElementById('registerBtn');
        const logoutBtn = document.getElementById('logoutBtn');

        if (user) {
            welcomeMessage.textContent = `Bonjour, ${user.username}`;
            loginBtn.style.display = 'none';
            registerBtn.style.display = 'none';
            logoutBtn.style.display = 'inline-block';
        } else {
            welcomeMessage.textContent = '';
            loginBtn.style.display = 'inline-block';
            registerBtn.style.display = 'inline-block';
            logoutBtn.style.display = 'none';
        }
    }

    showMessage(text, type) {
        // Créer une notification temporaire
        const message = document.createElement('div');
        message.textContent = text;
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: 500;
            z-index: 1000;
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
                document.body.removeChild(message);
            }, 300);
        }, 3000);
    }
}

// Initialiser l'authentification
document.addEventListener('DOMContentLoaded', () => {
    new AuthManager();
});