
const form = document.getElementById("loginForm");

const nameGroup = document.getElementById("nameGroup");
const passwordGroup = document.getElementById("passwordGroup");
const password = document.getElementById("password");

const formTitle = document.getElementById("formTitle");
const formDescription = document.getElementById("formDescription");
const submitText = document.getElementById("submitText");
const formOptions = document.getElementById("formOptions");

const message = document.getElementById("message");

let mode = "login";


// MOSTRAR / OCULTAR SENHA

document.getElementById("togglePassword").addEventListener("click", function () {

    const visible = password.type === "text";

    password.type = visible ? "password" : "text";

    this.setAttribute(
        "aria-label",
        visible ? "Mostrar senha" : "Ocultar senha"
    );

});


// ALTERNAR ENTRE LOGIN E CADASTRO

document.getElementById("registerButton").addEventListener("click", () => {

    mode = mode === "login" ? "register" : "login";

    message.textContent = "";
    message.className = "";

    if (mode === "register") {

        formTitle.textContent = "Crie sua conta!";
        formDescription.textContent = "Faça parte da família Pão do Amanhã.";

        nameGroup.hidden = false;
        nameGroup.querySelector("input").required = true;

        formOptions.hidden = true;

        submitText.textContent = "Cadastrar";

        document.getElementById("registerButton").textContent = "Entrar";

        password.autocomplete = "new-password";

    } else {

        formTitle.textContent = "Bem-vindo de volta!";
        formDescription.textContent = "Entre na sua conta para continuar.";

        nameGroup.hidden = true;
        nameGroup.querySelector("input").required = false;

        formOptions.hidden = false;

        submitText.textContent = "Entrar";

        document.getElementById("registerButton").textContent = "Cadastre-se";

        password.autocomplete = "current-password";
    }

});


// RECUPERAÇÃO DE SENHA

document.getElementById("forgotPassword").addEventListener("click", () => {

    const email = document.getElementById("email").value;

    if (!email) {
        message.textContent = "Informe seu e-mail primeiro.";
        document.getElementById("email").focus();
        return;
    }

    message.textContent =
        "Solicitação demonstrativa recebida. A recuperação real precisa de backend.";

});


// ENVIO DO FORMULÁRIO

form.addEventListener("submit", (event) => {

    event.preventDefault();

    if (!form.reportValidity()) return;

    const email = document.getElementById("email").value.trim();
    const passwordValue = password.value;

    if (passwordValue.length < 6) {
        message.textContent = "A senha deve ter pelo menos 6 caracteres.";
        return;
    }

    let account = {
        email: email
    };

    if (mode === "register") {

        const name = document.getElementById("name").value.trim();

        if (!name) return;

        account.name = name;

        message.textContent = "Cadastro demonstrativo realizado!";
    } else {

        account.name = email.split("@")[0];

        message.textContent = "Login demonstrativo realizado!";
    }

    message.className = "success";

    // Somente dados básicos de demonstração.
    // Nunca salvar a senha no localStorage.

    try {
        localStorage.setItem("pda_session", JSON.stringify(account));
    } catch (error) {
        console.warn("Não foi possível salvar a sessão.");
    }

    setTimeout(() => {
        window.location.href = "index.html";
    }, 1200);

});


// ACESSAR COMO VISITANTE

document.getElementById("guestButton").addEventListener("click", () => {

    window.location.href = "index.html";

});
