
// ==================================
// ZYNORA AI - INTERACTIVE CHARACTER
// ==================================

const character = document.getElementById("character");
const characterArea = document.getElementById("characterArea");

const pupils = document.querySelectorAll(".pupil");
const robotFace = document.querySelector(".robot-face");
const smile = document.querySelector(".robot-smile");

const helloBtn = document.getElementById("helloBtn");
const meetBtn = document.getElementById("meetBtn");

const message = document.getElementById("message");
const floatingText = document.getElementById("floatingText");

// 1. EYES FOLLOW THE MOUSE

document.addEventListener("mousemove", (event) => {

    const face = robotFace.getBoundingClientRect();

    const centerX = face.left + face.width / 2;
    const centerY = face.top + face.height / 2;

    const angle = Math.atan2(
        event.clientY - centerY,
        event.clientX - centerX
    );

    const distance = 5;

    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;

    pupils.forEach((pupil) => {
        pupil.style.transform = `translate(${x}px, ${y}px)`;
    });

    // Smile when the mouse approaches
    const distanceFromCharacter = Math.hypot(
        event.clientX - centerX,
        event.clientY - centerY
    );

    if (distanceFromCharacter < 180) {
        smile.style.width = "34px";
        smile.style.height = "15px";
    } else {
        smile.style.width = "25px";
        smile.style.height = "11px";
    }

});


// 2. NATURAL BLINKING

function blink() {

    robotFace.classList.add("blink");

    setTimeout(() => {
        robotFace.classList.remove("blink");
    }, 180);

}

// Random blinking
function randomBlink() {

    blink();

    const nextBlink = Math.random() * 2500 + 2000;

    setTimeout(randomBlink, nextBlink);

}

randomBlink();


// 3. AI WAVE FUNCTION

function waveHello() {

    character.classList.remove("wave");

    void character.offsetWidth;

    character.classList.add("wave");

    setTimeout(() => {
        character.classList.remove("wave");
    }, 1200);

}


// 4. HELLO BUTTON

helloBtn.addEventListener("click", () => {

    message.textContent = "Hello! So happy to see you! 💙";

    floatingText.textContent = "Hi there! 👋";

    waveHello();

});


// 5. MEET ZYNORA BUTTON

meetBtn.addEventListener("click", () => {

    message.textContent = "Hey! I'm ZYNORA. Let's be friends! ✨";

    floatingText.textContent = "Nice to meet you!";

    waveHello();

    characterArea.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

});


// 6. CHARACTER CLICK INTERACTION

character.addEventListener("click", () => {

    message.textContent = "Hehe! That tickles! 🤭";

    floatingText.textContent = "You found me! 💙";

    smile.style.width = "38px";
    smile.style.height = "18px";

    waveHello();

    setTimeout(() => {
        smile.style.width = "25px";
        smile.style.height = "11px";
    }, 1800);

});


// 7. CHARACTER AREA MOUSE INTERACTION

characterArea.addEventListener("mouseenter", () => {

    message.textContent = "I can see you! 👀";

});

characterArea.addEventListener("mouseleave", () => {

    message.textContent = "I'm waiting for you!";

});


// ==================================
// ZYNORA AI - REAL GEMINI CHAT
// ==================================

const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");

// Store conversation history
let chatHistory = [];

// Display messages
function addChatMessage(text, sender) {

    const bubble = document.createElement("div");

    bubble.classList.add("chat-bubble");

    if (sender === "user") {
        bubble.classList.add("user-message");
    } else {
        bubble.classList.add("bot-message");
    }

    bubble.textContent = text;

    chatMessages.appendChild(bubble);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    return bubble;
}


// Send message to Gemini AI
async function sendMessage() {

    const userMessage = chatInput.value.trim();

    if (!userMessage) return;

    // Display user message
    addChatMessage(userMessage, "user");

    chatInput.value = "";

    sendBtn.disabled = true;

    // Show typing message
    const typingBubble = addChatMessage(
        "ZYNORA is thinking... 💙",
        "bot"
    );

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

        // Remove typing message
        typingBubble.remove();

        // Display AI response
        addChatMessage(data.reply, "bot");

        // Save conversation history
        chatHistory.push(
            {
                role: "user",
                text: userMessage
            },
            {
                role: "model",
                text: data.reply
            }
        );

    } catch (error) {

        typingBubble.textContent =
            "Sorry! I couldn't connect right now. Please try again. 💙";

        console.error("Chat error:", error);

    } finally {

        sendBtn.disabled = false;

        chatInput.focus();

    }

}


// Send button click
sendBtn.addEventListener("click", sendMessage);


// Press Enter to send
chatInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        sendMessage();
    }

});
