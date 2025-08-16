const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// This will hold the history of the conversation for context
const conversationHistory = [];

/**
 * Appends a message to the chat box UI.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msgElement = document.createElement('div');
  msgElement.classList.add('message', sender);
  msgElement.textContent = text;
  chatBox.appendChild(msgElement);
  // Scroll to the bottom to show the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msgElement;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return;
  }

  // 1. Add the user's message to the chat box and history
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', content: userMessage });
  input.value = '';

  // 2. Show a temporary "Thinking..." bot message
  const thinkingMsgElement = appendMessage('bot', 'Gemini is thinking...');

  try {
    // 3. Send the user's message (and history) to the backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages: conversationHistory }),
    });

    if (!response.ok) {
      // Try to get a specific error message from the server
      const errorData = await response.json().catch(() => null);
      const errorMessage = errorData?.error || `Failed to get response from server. Status: ${response.status}`;
      throw new Error(errorMessage);
    }

    const data = await response.json();

    // 4. Replace the "Thinking..." message with the AI's reply
    if (data && data.result) {
      thinkingMsgElement.textContent = data.result;
      // Add the AI's response to the history for future context
      // The Gemini API uses 'model' for the assistant's role
      conversationHistory.push({ role: 'model', content: data.result });
    } else {
      thinkingMsgElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Chat Error:', error);
    // 5. If an error occurs, show an error message
    thinkingMsgElement.textContent = error.message || 'Failed to get response from server.';
  }
});
