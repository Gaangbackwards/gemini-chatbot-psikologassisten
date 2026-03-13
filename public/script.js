const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const loadingBubbleTemplate = document.getElementById('loading-bubble-template');

// Untuk menyimpan riwayat percakapan
const conversationHistory = [];

/**
 * Menambahkan pesan teks baru ke kotak obrolan.
 * @param {string} sender - Pengirim pesan ('user' atau 'bot').
 * @param {string} text - Konten teks dari pesan.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });

  input.value = '';

  // Tampilkan gelembung loading sementara dan dapatkan referensinya
  const loadingElement = loadingBubbleTemplate.content.cloneNode(true).firstElementChild;
  chatBox.appendChild(loadingElement);
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: conversationHistory,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Gagal mem-parsing respons error' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Buat elemen pesan bot yang baru
    const botMessageElement = document.createElement('div');
    botMessageElement.classList.add('message', 'bot');

    if (data && data.result) {
      botMessageElement.textContent = data.result;
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      botMessageElement.textContent = 'Maaf, tidak ada respons yang diterima.';
    }
    
    // Ganti gelembung loading dengan pesan bot final
    loadingElement.replaceWith(botMessageElement);

  } catch (error) {
    console.error('Gagal mendapatkan respons dari server:', error);
    
    // Buat elemen pesan error
    const errorMessageElement = document.createElement('div');
    errorMessageElement.classList.add('message', 'bot');
    errorMessageElement.textContent = 'Gagal mendapatkan respons dari server.';
    
    // Ganti gelembung loading dengan pesan error
    loadingElement.replaceWith(errorMessageElement);
  } finally {
      // Pastikan tampilan scroll ke bawah setelah penggantian
      chatBox.scrollTop = chatBox.scrollHeight;
  }
});
