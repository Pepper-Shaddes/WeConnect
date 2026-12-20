
const API_URL = "http://127.0.0.1:8000/api";

// Récupérer les publications
async function getPosts() {
    try {
        const response = await fetch(`${API_URL}/posts/`);

        if (!response.ok) {
            throw new Error("Erreur de chargement des publications");
        }

        return await response.json();
    } catch (error) {
        console.error(error);
        return [];
    }
}

// Créer une publication
async function createPost(titre, contenu) {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API_URL}/posts/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${token}`
            },
            body: JSON.stringify({ titre, contenu })
        });

        if (!response.ok) {
            throw new Error("Impossible de créer la publication");
        }

        return await response.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}

// Aimer ou retirer son like
async function toggleLike(postId) {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API_URL}/posts/${postId}/like/`, {
            method: "POST",
            headers: {
                "Authorization": `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Impossible de liker cette publication");
        }

        return await response.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}

// Récupérer les commentaires d'une publication
async function getComments(postId) {
    try {
        const response = await fetch(`${API_URL}/comments/`);

        if (!response.ok) {
            throw new Error("Impossible de charger les commentaires");
        }

        const comments = await response.json();

        return comments.filter(
            comment => Number(comment.post) === Number(postId)
        );
    } catch (error) {
        console.error(error);
        return [];
    }
}

// Ajouter un commentaire
async function createComment(postId, contenu) {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`${API_URL}/comments/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${token}`
            },
            body: JSON.stringify({
                post: postId,
                contenu: contenu
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error("Erreur commentaire :", errorData);
            throw new Error("Impossible de publier le commentaire");
        }

        return await response.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}
