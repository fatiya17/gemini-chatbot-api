const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

/**
 * Mengonversi subset sederhana dari Markdown ke HTML untuk tampilan UI yang lebih baik.
 * Mendukung paragraf, format tebal (**teks**), dan daftar tidak berurutan (* item).
 * @param {string} text Teks markdown dari AI.
 * @returns {string} String HTML yang telah diformat.
 */
function markdownToHtml(text) {
  // Proses format tebal dan daftar.
  const lines = text.split('\n');
  let html = '';
  let inList = false;

  lines.forEach(line => {
    // Ubah **teks** menjadi <strong>teks</strong>
    line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Cek apakah baris adalah item daftar
    if (line.trim().startsWith('* ')) {
      if (!inList) {
        html += '<ul>';
        inList = true;
      }
      html += `<li>${line.trim().substring(2)}</li>`;
    } else {
      // Jika bukan item daftar, tutup tag <ul> jika sebelumnya terbuka
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      // Bungkus baris non-kosong dalam tag <p> sebagai paragraf
      if (line.trim()) {
        html += `<p>${line}</p>`;
      }
    }
  });

  // Tutup tag <ul> jika pesan diakhiri dengan item daftar
  if (inList) {
    html += '</ul>';
  }
  
  return html;
}

/**
 * Appends a message to the chat box and returns the created element.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box to see the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';

  // Show a temporary "Thinking..." message and store its element
  const thinkingMessage = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      // Throw an error for non-2xx responses (e.g., 404, 500)
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Replace "Thinking..." with the actual response or a specific error
    if (data && data.result) {
      thinkingMessage.innerHTML = markdownToHtml(data.result);
    } else {
      thinkingMessage.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    // Handle fetch errors (network issues) or errors thrown above
    console.error('Failed to get response:', error);
    thinkingMessage.textContent = 'Failed to get response from server.';
  }
});
