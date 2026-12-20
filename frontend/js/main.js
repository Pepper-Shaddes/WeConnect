
const token = localStorage.getItem("token");

// Protection de la page principale
if (!token) {
    window.location.replace("welcome.html");
} else {
    initializeApp();
}


// =========================================
// INITIALISATION
// =========================================

async function initializeApp() {
    const postForm = document.getElementById("post-form");

    await setupUserNavigation();

    createCommentsModal();

    displayPosts();

    // Création d'une publication
    if (postForm) {
        postForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const titre = document.getElementById("post-title").value.trim();
            const contenu = document.getElementById("post-content").value.trim();

            if (!titre || !contenu) return;

            const button = postForm.querySelector("button");

            button.disabled = true;
            button.textContent = "Publication...";

            const result = await createPost(titre, contenu);

            button.disabled = false;
            button.textContent = "Publier";

            if (result) {
                postForm.reset();
                await displayPosts();
            } else {
                alert("Impossible de publier. Réessaie.");
            }
        });
    }
}


// =========================================
// SIDEBAR ET NAVIGATION UTILISATEUR
// =========================================

async function setupUserNavigation() {
    const sidebarBottom = document.getElementById("sidebar-bottom");
    const composerAvatar = document.getElementById("composer-avatar");

    if (!sidebarBottom) return;

    let username = "Étudiant";

    try {
        const response = await fetch(`${API_URL}/profile/me/`, {
            method: "GET",
            headers: {
                "Authorization": `Token ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (response.ok) {
            const profile = await response.json();
            username = profile.username || "Étudiant";
        }
    } catch (error) {
        console.error("Erreur de récupération du profil :", error);
    }

    const initial = username.charAt(0).toUpperCase();

    // Avatar du formulaire de publication
    if (composerAvatar) {
        composerAvatar.textContent = initial;
    }

    // Informations utilisateur dans la sidebar
    sidebarBottom.innerHTML = "";

    const profileLink = document.createElement("a");
    profileLink.href = "./pages/profile.html";
    profileLink.className = "nav-user";

    const avatar = document.createElement("span");
    avatar.className = "nav-avatar";
    avatar.textContent = initial;

    const userInfo = document.createElement("span");
    userInfo.className = "nav-user-info";

    const name = document.createElement("strong");
    name.textContent = username;

    const handle = document.createElement("small");
    handle.textContent = `@${username}`;

    userInfo.append(name, handle);
    profileLink.append(avatar, userInfo);

    // Bouton de déconnexion
    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.id = "logout-button";
    logoutButton.className = "logout-button";
    logoutButton.textContent = "Déconnexion";

    logoutButton.addEventListener("click", () => {
        localStorage.removeItem("token");
        window.location.replace("welcome.html");
    });

    sidebarBottom.append(profileLink, logoutButton);
}


// =========================================
// AFFICHAGE DES PUBLICATIONS
// =========================================

async function displayPosts() {
    const container = document.getElementById("posts-container");

    if (!container) return;

    container.innerHTML = `
        <div class="loading-message">
            Chargement des publications...
        </div>
    `;

    const posts = await getPosts();

    container.innerHTML = "";

    if (!posts || posts.length === 0) {
        container.innerHTML = `
            <div class="empty-posts">
                <h3>Pas encore de publication</h3>
                <p>
                    Les échanges commencent ici.
                    Sois le premier à partager une idée avec la communauté !
                </p>
            </div>
        `;
        return;
    }

    posts.forEach(post => {
        const card = document.createElement("article");
        card.className = "post-card";

        // Auteur
        const author = document.createElement("div");
        author.className = "post-author";

        const avatar = document.createElement("div");
        avatar.className = "post-avatar";
        avatar.textContent = "E";

        const authorInfo = document.createElement("div");
        authorInfo.className = "post-author-info";

        const authorName = document.createElement("strong");
        authorName.textContent = `Étudiant ${post.auteur}`;

        const date = document.createElement("small");
        date.textContent = formatDate(post.date_creation);

        authorInfo.append(authorName, date);
        author.append(avatar, authorInfo);

        // Titre
        const title = document.createElement("h3");
        title.className = "post-title";
        title.textContent = post.titre;

        // Contenu
        const content = document.createElement("p");
        content.className = "post-content";
        content.textContent = post.contenu;

        // Actions
        const actions = document.createElement("div");
        actions.className = "post-actions";

        // Like
        const likes = document.createElement("button");
        likes.className = "post-action like-button";
        likes.type = "button";

        const likeCount = Array.isArray(post.likes)
            ? post.likes.length
            : 0;

        likes.innerHTML = `
            <span class="action-icon">♡</span>
            <span>${likeCount} J'aime</span>
        `;

        likes.addEventListener("click", async () => {
            likes.disabled = true;

            const result = await toggleLike(post.id);

            if (result) {
                await displayPosts();
            } else {
                likes.disabled = false;
                alert("Impossible d'effectuer cette action.");
            }
        });

        // Commentaires
        const commentsButton = document.createElement("button");
        commentsButton.className = "post-action comment-button";
        commentsButton.type = "button";

        commentsButton.innerHTML = `
            <span class="action-icon">◯</span>
            <span>Commenter</span>
        `;

        commentsButton.addEventListener("click", () => {
            openCommentsModal(post);
        });

        actions.append(likes, commentsButton);

        card.append(author, title, content, actions);
        container.appendChild(card);
    });
}


// =========================================
// FENÊTRE DES COMMENTAIRES
// =========================================

function createCommentsModal() {
    if (document.getElementById("comments-modal")) return;

    const modal = document.createElement("div");
    modal.id = "comments-modal";
    modal.className = "comments-modal";

    modal.innerHTML = `
        <div class="comments-dialog">

            <div class="comments-header">
                <div>
                    <h2>Commentaires</h2>
                    <p>Échangez avec la communauté</p>
                </div>

                <button
                    type="button"
                    class="close-modal"
                    aria-label="Fermer"
                >&times;</button>
            </div>

            <div class="comments-post-preview">
                <h3 id="modal-post-title"></h3>
                <p id="modal-post-content"></p>
            </div>

            <div id="comments-list" class="comments-list">
                <p class="loading-message">
                    Chargement des commentaires...
                </p>
            </div>

            <form id="comment-form" class="comment-form">
                <textarea
                    id="comment-input"
                    placeholder="Écris ton commentaire..."
                    maxlength="2000"
                    required
                ></textarea>

                <button type="submit" id="comment-submit">
                    Publier le commentaire
                </button>
            </form>

        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".close-modal")
        .addEventListener("click", closeCommentsModal);

    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeCommentsModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            modal.classList.contains("visible")
        ) {
            closeCommentsModal();
        }
    });

    document.getElementById("comment-form")
        .addEventListener("submit", submitComment);
}


// =========================================
// OUVRIR LES COMMENTAIRES
// =========================================

async function openCommentsModal(post) {
    const modal = document.getElementById("comments-modal");

    document.getElementById("modal-post-title").textContent = post.titre;
    document.getElementById("modal-post-content").textContent = post.contenu;

    modal.dataset.postId = post.id;
    modal.classList.add("visible");

    document.body.classList.add("modal-open");

    const list = document.getElementById("comments-list");

    list.innerHTML = `
        <p class="loading-message">
            Chargement des commentaires...
        </p>
    `;

    const comments = await getComments(post.id);

    if (Number(modal.dataset.postId) !== Number(post.id)) return;

    list.innerHTML = "";

    if (!comments || comments.length === 0) {
        list.innerHTML = `
            <div class="empty-comments">
                <span>💬</span>
                <h3>Aucun commentaire</h3>
                <p>Sois le premier à commenter cette publication !</p>
            </div>
        `;
        return;
    }

    comments.forEach(comment => {
        const item = document.createElement("div");
        item.className = "comment-item";

        const avatar = document.createElement("div");
        avatar.className = "comment-avatar";
        avatar.textContent = "E";

        const body = document.createElement("div");
        body.className = "comment-body";

        const author = document.createElement("strong");
        author.textContent = `Étudiant ${comment.auteur}`;

        const text = document.createElement("p");
        text.textContent = comment.contenu;

        const date = document.createElement("small");
        date.textContent = formatDate(comment.date_creation);

        body.append(author, text, date);
        item.append(avatar, body);

        list.appendChild(item);
    });

    list.scrollTop = list.scrollHeight;
}


// =========================================
// PUBLIER UN COMMENTAIRE
// =========================================

async function submitComment(event) {
    event.preventDefault();

    const modal = document.getElementById("comments-modal");
    const postId = modal.dataset.postId;

    const input = document.getElementById("comment-input");
    const button = document.getElementById("comment-submit");

    const contenu = input.value.trim();

    if (!contenu || !postId) return;

    button.disabled = true;
    button.textContent = "Publication...";

    const result = await createComment(postId, contenu);

    button.disabled = false;
    button.textContent = "Publier le commentaire";

    if (result) {
        input.value = "";

        const post = {
            id: postId,
            titre: document.getElementById("modal-post-title").textContent,
            contenu: document.getElementById("modal-post-content").textContent
        };

        await openCommentsModal(post);
    } else {
        alert("Impossible de publier le commentaire. Réessaie.");
    }
}


// =========================================
// FERMER LES COMMENTAIRES
// =========================================

function closeCommentsModal() {
    const modal = document.getElementById("comments-modal");

    modal.classList.remove("visible");
    document.body.classList.remove("modal-open");
}


// =========================================
// FORMATAGE DES DATES
// =========================================

function formatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}
