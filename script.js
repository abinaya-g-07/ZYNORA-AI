
// ==================================
// ZYNORA AI - CHARACTER ANIMATIONS
// ==================================


// ==================================
// ZYNORA AI - SMART MOUSE DETECTION
// ==================================

const character = document.getElementById("character");
const characterArea = document.getElementById("characterArea");
const message = document.getElementById("message");

const eyes = document.querySelectorAll(".eye");
const smile = document.querySelector(".smile");

// Eye blinking
function blink() {
    eyes.forEach(eye => {
        const x = eye.dataset.eyeX || 0;
        const y = eye.dataset.eyeY || 0;

        eye.style.transform =
            `translate(${x}px, ${y}px) scaleY(0.1)`;
    });

    setTimeout(() => {
        eyes.forEach(eye => {
            const x = eye.dataset.eyeX || 0;
            const y = eye.dataset.eyeY || 0;

            eye.style.transform =
                `translate(${x}px, ${y}px) scaleY(1)`;
        });
    }, 180);
}

// Mouse enters character area
if (characterArea) {

    characterArea.addEventListener("mouseenter", () => {
        message.textContent = "Yay! You're here! 💙";

        smile?.classList.add("is-happy");

        blink();
    });

    // Eyes follow mouse movement
    characterArea.addEventListener("mousemove", event => {

        const face = document.querySelector(".character-face");

        if (!face) return;

        const rect = face.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const moveX = Math.max(-4, Math.min(4,
            (event.clientX - centerX) / 20
        ));

        const moveY = Math.max(-4, Math.min(4,
            (event.clientY - centerY) / 20
        ));

        eyes.forEach(eye => {

            eye.dataset.eyeX = moveX;
            eye.dataset.eyeY = moveY;

            eye.style.transform =
                `translate(${moveX}px, ${moveY}px) scaleY(1)`;

        });
    });

    // Mouse leaves character area
    characterArea.addEventListener("mouseleave", () => {

        message.textContent = "Hey! I'm ZYNORA 💙";

        smile?.classList.remove("is-happy");

        eyes.forEach(eye => {
            eye.dataset.eyeX = 0;
            eye.dataset.eyeY = 0;
            eye.style.transform = "translate(0, 0) scaleY(1)";
        });
    });
}

// Random natural blinking
setInterval(blink, 3000);

// Click character
if (character) {
    character.addEventListener("click", () => {
        message.textContent = "Hehe! That tickles! 💙";
        blink();
    });
}


// Character mouse interaction
if (characterArea) {
    characterArea.addEventListener("mouseenter", () => {
        message.textContent = "Hey! I see you! 👋";
    });

    characterArea.addEventListener("mouseleave", () => {
        message.textContent = "Hey! I'm ZYNORA 💙";
    });
}

// Random blinking
function blink() {
    const eyes = document.querySelectorAll(".eye");

    eyes.forEach(eye => {
        eye.style.transform = "scaleY(0.1)";

        setTimeout(() => {
            eye.style.transform = "scaleY(1)";
        }, 180);
    });
}

setInterval(blink, 3000);

// ==================================
// ZYNORA AI - GEMINI CHAT
// ==================================

const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");

let chatHistory = [];

function addChatMessage(text, sender) {
    const bubble = document.createElement("div");

    bubble.classList.add("chat-bubble");
    bubble.classList.add(
        sender === "user" ? "user-message" : "bot-message"
    );

    bubble.textContent = text;
    chatMessages.appendChild(bubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return bubble;
}

async function sendMessage() {
    const userMessage = chatInput.value.trim();

    if (!userMessage) return;

    addChatMessage(userMessage, "user");

    chatInput.value = "";
    sendBtn.disabled = true;

   const typingBubble = addChatMessage("", "bot");

typingBubble.classList.add("typing-bubble");

typingBubble.innerHTML = `
    <span></span>
    <span></span>
    <span></span>
`;

    try {
        const response = await fetch(
            "http://localhost:3000/api/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: userMessage,
                    history: chatHistory
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        typingBubble.remove();

        addChatMessage(data.reply, "bot");

        chatHistory.push(
            { role: "user", text: userMessage },
            { role: "model", text: data.reply }
        );

    } catch (error) {
        console.error("Chat error:", error);

        typingBubble.textContent =
            "Sorry! I couldn't connect. Please try again. 💙";

    } finally {
        sendBtn.disabled = false;
        chatInput.focus();
    }
}

if (sendBtn && chatInput && chatMessages) {
    sendBtn.addEventListener("click", sendMessage);

    chatInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            sendMessage();
        }
    });
}
