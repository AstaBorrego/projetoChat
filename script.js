import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    onSnapshot, 
    query, 
    orderBy, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyC2HuySfvlMRVMOBwsds3WQkSxbd-aAqeA",
    authDomain: "projetochatbatepapo.firebaseapp.com",
    projectId: "projetochatbatepapo",
    storageBucket: "projetochatbatepapo.firebasestorage.app",
    messagingSenderId: "309460871437",
    appId: "1:309460871437:web:a4f3abc0853e79bb552844"
  };

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const messageInput = document.getElementById('message-input');
const messagesArea = document.getElementById('messages');

const messagesRef = collection(db, "mensagens");

// 💡 MELHORIA 3: Carrega o nome guardado no navegador (se existir)
const savedUser = localStorage.getItem('chat_username');
if (savedUser) {
    userInput.value = savedUser;
}

// Salva o nome automaticamente no localStorage quando o usuário digita
userInput.addEventListener('input', () => {
    localStorage.setItem('chat_username', userInput.value.trim());
});

// ENVIAR MENSAGEM
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const autor = userInput.value.trim();
    const texto = messageInput.value.trim();

    if (autor !== "" && texto !== "") {
        // Garante que o nome atual fique salvo
        localStorage.setItem('chat_username', autor);

        try {
            await addDoc(messagesRef, {
                usuario: autor,
                texto: texto,
                criadoEm: serverTimestamp()
            });

            messageInput.value = "";
        } catch (erro) {
            console.error("Erro ao enviar mensagem:", erro);
        }
    }
});

// ESCUTAR EM TEMPO REAL
const q = query(messagesRef, orderBy("criadoEm", "asc"));

onSnapshot(q, (snapshot) => {
    messagesArea.innerHTML = "";

    const usuarioAtual = userInput.value.trim().toLowerCase();

    snapshot.forEach((doc) => {
        const dados = doc.data();

        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message-bubble');

        // 💡 MELHORIA 2: Aplica estilo verde/direita para o próprio usuário
        if (dados.usuario && dados.usuario.toLowerCase() === usuarioAtual) {
            messageDiv.classList.add('mine');
        } else {
            messageDiv.classList.add('other');
        }

        // 💡 MELHORIA 1: Formatação do Horário (HH:MM)
        let horaFormatada = "--:--";
        if (dados.criadoEm) {
            const data = dados.criadoEm.toDate(); // Converte o Timestamp do Firebase em Date JS
            horaFormatada = data.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }

        messageDiv.innerHTML = `
            <div class="message-author">${dados.usuario || 'Anônimo'}</div>
            <div class="message-text">${dados.texto}</div>
            <div class="message-time">${horaFormatada}</div>
        `;

        messagesArea.appendChild(messageDiv);
    });

    messagesArea.scrollTop = messagesArea.scrollHeight;
});