const form = document.getElementById("chatForm");
const input = document.getElementById("prompt");
const messages = document.getElementById("messages");
const sendButton = document.getElementById("sendButton");

const history = [];

function addMessage(text, role) {
    const bubble = document.createElement("div");

    bubble.className = `message ${role}`;
    bubble.textContent = text;

    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;

    return bubble;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const text = input.value.trim();

    if (!text) return;

    addMessage(text, "user");

    history.push({
        role: "user",
        content: text
    });

    input.value = "";
    sendButton.disabled = true;

    const waiting = addMessage("Pensando...", "bot");

    try {
        const response = await fetch("/api/chat", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                messages: history
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Erro na conexão.");
        }

        const answer = data.reply;

        waiting.textContent = answer;

        history.push({
            role: "assistant",
            content: answer
        });

    } catch (error) {

        waiting.textContent =
            "Erro: Não consegui conectar ao OpenGenAI.";

        console.error(error);

    } finally {

        sendButton.disabled = false;
        input.focus();

    }
});