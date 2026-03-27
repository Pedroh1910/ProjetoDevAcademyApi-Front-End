//Configurações Globais

const API_URL = 'http://localhost:5037/api';
const TOKEN_KEY = 'app_auth_token';

//mostrar mensagens de ERRO ou SUCESSO no login no REGISTRO
const messageBox = document.getElementById('message-box');
function mostrarMensagem(text, type='error'){
    if(messageBox){return};
    messageBox.textContent = text;
    messageBox.className = type === 'error' ? 'msg-error' : 'msg-success';
    messageBox.style.display = 'block';
    setTimeout(() => {messageBox.style.display ='none';}, 4000);
}

//LOGIN
const loginForm = document.getElementById('login-form');
if(loginForm){
 const loginEmail = document.getElementById('login-email');
 const loginSenha = document.getElementById('login-password');
 const loginBtn = document.getElementById('login-btn');

 const loginSection = document.getElementById('login-section');
 const dashboardSection = document.getElementById('dashboard-section');
 const fetchDataBtn = document.getElementById('fetch-data-btn');
 const apiDataBox = document.getElementById('api-data');
 const logoutBtn = document.getElementById('logout-btn');


 function initIndex(){
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) { 
        loginSection.classList.add('hidden');
        dashboardSection.classList.remove('hidden');
     } else{ 
        dashboardSection.classList.add('hidden');
        loginSection.classList.remove('hidden');
      }
 }
    loginForm.addEventListener('submit' , async(event) => {
        event.preventDefault();
        const email = loginEmail.value;
        const senha = loginSenha.value;

        try {
            loginBtn.disabled = true;
            loginBtn.textContent = 'Aguarde...';

            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email, senha})
            });
            const dados = await response.json();

            if (!response.ok) throw new Error(dados.messagem || 'Credenciasis inválidas');

            if(dados.token){
                localStorage.setItem(TOKEN_KEY, dados.token);
                
                initIndex();

                /* sessionStorage.setItem('userEmail' , email) */
            }

        } catch (error) {
            mostrarMensagem(error, 'error');
        } finally {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Entrar';
        }
    });
    function logout(){
        //deleta as informações do Token que foram guardados localmente
        localStorage.removeItem(TOKEN_KEY);
        // chama função para mostrar/esconder as seções
        initIndex();
        //esconde as sessão com dados da api
        apiDataBox.style.display = 'none';
    }
    //escuta do botão de logout
    logoutBtn.addEventListener('click', logout);
}
const registerForm = document.getElementById('register-form');
if (registerForm) {
    if (localStorage.getItem(TOKEN_KEY)) {
        window.location.href = 'index.html';
    }

    const nomeRegistro = document.getElementById('nome');
    const emailRegistro = document.getElementById('email');
    const senhaRegistro = document.getElementById('password');
    const confirmarSenhaRegistro = document.getElementById('confirm-password');
    const perfil = document.getElementById('role');
    const submitBtn = document.getElementById('submit-btn');
    const formRegistro = document.getElementById('register-form'); // Mantido conforme seu código

    formRegistro.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const nome = nomeRegistro.value;
        const email = emailRegistro.value;
        const senha = senhaRegistro.value;
        const confirmarSenha = confirmarSenhaRegistro.value;
        const role = perfil.value;

        if (senha !== confirmarSenha) {
            mostrarMensagem('As senhas não coincidem', 'error');
            return;
        }

        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Aguarde...';

            const resposta = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nome, email, senha, role })
            });

            const dados = await resposta.json();

            if (!resposta.ok) throw new Error(dados.messagem || 'Erro no registro');

            alert('Conta criada com sucesso! Faça login.');
            window.location.href = 'index.html';

        } catch (error) {
            mostrarMensagem(error.message, 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Registrar';
        }
    });
}

initIndex();