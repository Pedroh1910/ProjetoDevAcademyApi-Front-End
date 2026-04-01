const API_URL = 'http://localhost:5037/api';
const TOKEN_KEY = 'app_auth_token';

const messageBox = document.getElementById('message-box');
const cursoForm = document.getElementById('curso-form');
const token = localStorage.getItem(TOKEN_KEY);

function mostrarMensagem(text, type = 'error') {
    if (!messageBox) return;
    messageBox.textContent = text;
    messageBox.className = type === 'error' ? 'msg-error' : 'msg-success';
    messageBox.style.display = 'block';
    setTimeout(() => { messageBox.style.display = 'none'; }, 4000);
}

function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}

let userRole = null;
if (token) {
    const payload = parseJwt(token);
    if (payload) {
        userRole = payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || payload.role;
    }
}

const rolesArray = Array.isArray(userRole) ? userRole : (userRole ? [userRole] : []);
const temPermissao = rolesArray.includes('Admin') || rolesArray.includes('Professor');

if (!token || !temPermissao) {
    alert("Acesso Negado.");
    window.location.href = 'index.html';
}

const tituloCurso = document.getElementById('titulo');
const descricaoCurso = document.getElementById('descricao');
const cargaCurso = document.getElementById('cargaHoraria');
const submitCurso = document.getElementById('submit-curso');

cursoForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    try {
        submitCurso.disabled = true;
        submitCurso.textContent = 'Aguarde...';

        const resposta = await fetch(`${API_URL}/cursos`, {
            method: 'POST',
            headers: {
                "Content-Type": 'application/json',
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ 
                titulo: tituloCurso.value, 
                descricao: descricaoCurso.value, 
                cargaHoraria: Number(cargaCurso.value) 
            }),
        });

        let dados = {};
        const contentType = resposta.headers.get("content-type");
        if (contentType && contentType.includes("application/json") && resposta.status !== 204) {
            dados = await resposta.json();
        }

        if (!resposta.ok) {
            throw new Error(dados.mensagem || dados.errors || "Erro ao cadastrar curso.");
        }

        mostrarMensagem("Curso cadastrado com sucesso!", "success");
        cursoForm.reset();

    } catch (error) {
        mostrarMensagem(error.message, "error");
    } finally {
        submitCurso.disabled = false;
        submitCurso.textContent = 'Salvar Curso';
    }
});