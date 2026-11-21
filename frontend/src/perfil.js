const API_BASE_PERFIL = "http://localhost:8080";

async function carregarPerfil() {
    const token = localStorage.getItem("paoDoAmanhaToken");
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const cabecalho = { Authorization: `Bearer ${token}` };
    const perfilResposta = await fetch(`${API_BASE_PERFIL}/api/usuarios/me`, { headers: cabecalho });
    const pedidosResposta = await fetch(`${API_BASE_PERFIL}/api/pedidos`, { headers: cabecalho });
    if (!perfilResposta.ok || !pedidosResposta.ok) {
        localStorage.removeItem("paoDoAmanhaToken");
        window.location.href = "login.html";
        return;
    }

    const perfil = await perfilResposta.json();
    const pedidos = await pedidosResposta.json();
    document.querySelector("#dadosUsuario").innerHTML =
        `<p><strong>${perfil.nome}</strong><br>${perfil.email}<br>${perfil.numero}</p>`;
    document.querySelector("#meusPedidos").innerHTML = pedidos.length
        ? pedidos.map((pedido) => `<p>Pedido #${pedido.idPedido} — ${pedido.status} — ${pedido.valorTotal}</p>`).join("")
        : "<p>Você ainda não fez pedidos.</p>";
}

document.addEventListener("DOMContentLoaded", () => {
    carregarPerfil().catch(() => {
        document.querySelector("#dadosUsuario").textContent = "Não foi possível carregar o perfil.";
    });
    document.querySelector("#sair").addEventListener("click", (evento) => {
        evento.preventDefault();
        localStorage.removeItem("paoDoAmanhaToken");
        window.location.href = "index.html";
    });
});
