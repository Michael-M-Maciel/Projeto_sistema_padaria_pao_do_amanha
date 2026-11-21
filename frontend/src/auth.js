const API_BASE_AUTH = "http://localhost:8080";

async function enviarFormulario(formulario, rota, montarCorpo, aoSucesso) {
    const mensagem = formulario.querySelector(".mensagem-formulario");
    try {
        const resposta = await fetch(`${API_BASE_AUTH}${rota}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(montarCorpo())
        });
        const dados = await resposta.json().catch(() => ({}));
        if (!resposta.ok) throw new Error(dados.mensagem || "Não foi possível concluir a operação.");
        aoSucesso(dados);
    } catch (erro) {
        mensagem.textContent = erro.message;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelector("#formLogin")?.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const formulario = evento.currentTarget;
        enviarFormulario(formulario, "/api/auth/login", () => ({
            email: formulario.email.value,
            senha: formulario.senha.value
        }), (dados) => {
            localStorage.setItem("paoDoAmanhaToken", dados.token);
            window.location.href = "perfil.html";
        });
    });

    document.querySelector("#formCadastro")?.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const formulario = evento.currentTarget;
        enviarFormulario(formulario, "/api/auth/cadastro", () => ({
            nome: formulario.nome.value,
            email: formulario.email.value,
            numero: formulario.numero.value,
            senha: formulario.senha.value
        }), () => {
            formulario.querySelector(".mensagem-formulario").textContent =
                "Cadastro realizado. Você já pode fazer login.";
            formulario.reset();
        });
    });

    document.querySelector("#formRecuperar")?.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const formulario = evento.currentTarget;
        enviarFormulario(formulario, "/api/auth/recuperar-senha", () => ({
            email: formulario.email.value
        }), (dados) => {
            formulario.querySelector(".mensagem-formulario").textContent = dados.mensagem;
        });
    });

    document.querySelector("#formRedefinir")?.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const formulario = evento.currentTarget;
        enviarFormulario(formulario, "/api/auth/redefinir-senha", () => ({
            token: formulario.token.value,
            novaSenha: formulario.novaSenha.value
        }), () => {
            formulario.querySelector(".mensagem-formulario").textContent =
                "Senha redefinida. Você já pode fazer login.";
        });
    });
});
