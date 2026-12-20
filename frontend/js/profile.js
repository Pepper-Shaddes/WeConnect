
const API_URL = "http://127.0.0.1:8000/api";
const token = localStorage.getItem("token");

// Vérifier que l'utilisateur est connecté
if (!token) {
    window.location.replace("../welcome.html");
} else {
    loadProfile();
}

// Déconnexion
const logoutButton = document.getElementById("logout-link");

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        localStorage.removeItem("token");
        window.location.replace("../welcome.html");
    });
}

// Charger les informations du profil
async function loadProfile() {
    try {
        const response = await fetch(`${API_URL}/profile/me/`, {
            method: "GET",
            headers: {
                "Authorization": `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Impossible de récupérer le profil.");
        }

        const profile = await response.json();

        const username = profile.username || "Étudiant";
        const initial = username.charAt(0).toUpperCase();

        // Informations principales du profil
        document.getElementById("profile-username").textContent = username;
        document.getElementById("profile-email").textContent =
            profile.email || "Aucune adresse e-mail";

        document.getElementById("profile-bio-text").textContent =
            profile.bio || "Cet étudiant n'a pas encore ajouté de présentation.";

        document.getElementById("bio-input").value = profile.bio || "";

        document.getElementById("profile-avatar").textContent = initial;

        // Synchronisation de la sidebar
        document.getElementById("sidebar-username").textContent = username;
        document.getElementById("sidebar-avatar").textContent = initial;

        // Date d'inscription
        const joinedElement = document.getElementById("profile-joined");

        if (joinedElement && profile.date_inscription) {
            joinedElement.textContent =
                "Membre depuis le " +
                new Date(profile.date_inscription).toLocaleDateString("fr-FR");
        }

        // Charger les publications
        await loadMyPosts(profile.user_id);

    } catch (error) {
        console.error("Erreur profil :", error);

        document.getElementById("profile-message").textContent =
            "Impossible de charger le profil. Vérifie le serveur.";
    }
}

// Charger les publications de l'utilisateur
async function loadMyPosts(userId) {
    const container = document.getElementById("profile-posts");

    try {
        const response = await fetch(`${API_URL}/posts/`, {
            headers: {
                "Authorization": `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Impossible de récupérer les publications.");
        }

        const posts = await response.json();

        const myPosts = posts.filter(
            post => Number(post.auteur) === Number(userId)
        );

        document.getElementById("posts-count").textContent = myPosts.length;
        container.innerHTML = "";

        if (myPosts.length === 0) {
            container.innerHTML = `
                <div class="profile-empty">
                    <h3>Aucune publication</h3>
                    <p>Tu n'as pas encore partagé de contenu.</p>
                    <a href="../index.html">Créer une publication</a>
                </div>
            `;
            return;
        }

        myPosts.forEach(post => {
            const card = document.createElement("article");
            card.className = "profile-post";

            const title = document.createElement("h3");
            title.textContent = post.titre;

            const content = document.createElement("p");
            content.textContent = post.contenu;

            const date = document.createElement("small");
            date.textContent =
                new Date(post.date_creation).toLocaleDateString("fr-FR");

            card.append(title, content, date);
            container.appendChild(card);
        });

    } catch (error) {
        console.error("Erreur publications :", error);
        container.textContent = "Impossible de charger tes publications.";
    }
}

// Modifier la biographie
document.getElementById("bio-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const bio = document.getElementById("bio-input").value.trim();
    const button = document.getElementById("save-bio");
    const message = document.getElementById("profile-message");

    button.disabled = true;
    button.textContent = "Enregistrement...";

    try {
        const response = await fetch(`${API_URL}/profile/me/`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${token}`
            },
            body: JSON.stringify({ bio })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error("Erreur lors de la modification.");
        }

        document.getElementById("profile-bio-text").textContent =
            data.bio || "Aucune présentation pour le moment.";

        message.textContent = "Présentation mise à jour !";
        message.style.color = "#25865a";

    } catch (error) {
        console.error(error);

        message.textContent = "Impossible d'enregistrer les modifications.";
        message.style.color = "#d04444";

    } finally {
        button.disabled = false;
        button.textContent = "Enregistrer les modifications";
    }
});
