
const registerForm = document.getElementById("register-form");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const message = document.getElementById("register-message");

        try {
            const response = await fetch(`${API_URL}/register/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent = "Erreur : " + JSON.stringify(data);
                message.style.color = "red";
                return;
            }

            message.textContent = "Compte créé ! Redirection vers la connexion...";
            message.style.color = "green";

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {
            message.textContent = "Impossible de contacter le serveur.";
            message.style.color = "red";
            console.error(error);
        }
    });
}


const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const username = document.getElementById("login-username").value.trim();
        const password = document.getElementById("login-password").value;
        const message = document.getElementById("login-message");

        try {
            const response = await fetch(`${API_URL}/login/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent = "Identifiants incorrects.";
                message.style.color = "red";
                return;
            }

            localStorage.setItem("token", data.token);

            message.textContent = "Connexion réussie !";
            message.style.color = "green";

            setTimeout(() => {
                window.location.href = "../index.html";
            }, 1000);

        } catch (error) {
            message.textContent = "Impossible de contacter le serveur.";
            message.style.color = "red";
            console.error(error);
        }
    });
}

function logout() {
    localStorage.removeItem("token");
    window.location.href = "../welcome.html";
}
