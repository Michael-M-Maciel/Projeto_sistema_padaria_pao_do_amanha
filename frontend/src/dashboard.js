document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("paoDoAmanhaToken");
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const resposta = await fetch("http://localhost:8080/api/gerente/dashboard", {
        headers: { Authorization: `Bearer ${token}` }
    });
    if (!resposta.ok) {
        document.querySelector("#mensagemDashboard").textContent =
            resposta.status === 403 ? "Acesso permitido somente para gerentes." : "Faça login para continuar.";
        return;
    }

    const dados = await resposta.json();
    document.querySelector("#indicadores").innerHTML = `
        <p>Total de pedidos: <strong>${dados.totalPedidos}</strong></p>
        <p>Recebidos: <strong>${dados.pedidosRecebidos}</strong></p>
        <p>Em preparação: <strong>${dados.pedidosEmPreparacao}</strong></p>
        <p>Saiu para entrega: <strong>${dados.pedidosSaiuParaEntrega}</strong></p>
        <p>Entregues: <strong>${dados.pedidosEntregues}</strong></p>
        <p>Cancelados: <strong>${dados.pedidosCancelados}</strong></p>`;

    document.querySelector("#sairDashboard").addEventListener("click", (evento) => {
        evento.preventDefault();
        localStorage.removeItem("paoDoAmanhaToken");
        window.location.href = "index.html";
    });
});
