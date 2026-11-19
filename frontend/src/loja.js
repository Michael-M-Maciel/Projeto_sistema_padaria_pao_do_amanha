const API_BASE = "http://localhost:8080";
const CHAVE_CARRINHO = "paoDoAmanhaCarrinho";

function lerCarrinho() {
    return JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || "[]");
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
    atualizarResumoCarrinho(carrinho);
}

function atualizarResumoCarrinho(carrinho = lerCarrinho()) {
    const quantidade = carrinho.reduce((total, item) => total + item.quantidade, 0);
    const total = carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
    const quantidadeElemento = document.querySelector("#quantidadeCarrinho");
    const totalElemento = document.querySelector("#totalCarrinho");

    if (quantidadeElemento) quantidadeElemento.textContent = quantidade;
    if (totalElemento) totalElemento.textContent = formatarMoeda(total);
}

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function adicionarProduto(produto) {
    const carrinho = lerCarrinho();
    const item = carrinho.find((atual) => atual.idProduto === produto.idProduto);

    if (item) {
        item.quantidade += 1;
    } else {
        carrinho.push({
            idProduto: produto.idProduto,
            nome: produto.nome,
            preco: Number(produto.preco),
            quantidade: 1
        });
    }

    salvarCarrinho(carrinho);
}

function configurarCardapio() {
    const catalogo = document.querySelector("#catalogo");
    if (!catalogo) return;

    fetch(`${API_BASE}/api/catalogo`)
        .then((resposta) => {
            if (!resposta.ok) throw new Error("Não foi possível carregar o cardápio.");
            return resposta.json();
        })
        .then((produtos) => {
            catalogo.innerHTML = `
                <section class="categoria" id="produtos-api">
                    <h2>PRODUTOS <span>DISPONÍVEIS</span> <small>♨</small></h2>
                    <div class="produtos" id="produtosApiLista"></div>
                </section>`;

            const lista = document.querySelector("#produtosApiLista");
            produtos.forEach((produto) => {
                const card = document.createElement("article");
                card.className = "produto";
                card.dataset.nome = produto.nome;
                card.innerHTML = `
                    <div class="produto-sem-imagem">♨</div>
                    <h3>${produto.nome}</h3>
                    <p>${produto.descricao || "Preparado com carinho pela nossa padaria."}</p>
                    <div class="produto-rodape">
                        <strong>${formatarMoeda(Number(produto.preco))}</strong>
                        <button class="adicionar" type="button">+</button>
                    </div>`;
                card.querySelector(".adicionar").addEventListener("click", () => adicionarProduto(produto));
                lista.appendChild(card);
            });
        })
        .catch(() => {
            const aviso = document.createElement("p");
            aviso.className = "mensagem-api";
            aviso.textContent = "Não foi possível conectar ao cardápio. Verifique se a API está em execução.";
            catalogo.prepend(aviso);
        });

    document.querySelector("#campoBusca")?.addEventListener("input", (evento) => {
        const termo = evento.target.value.toLowerCase();
        document.querySelectorAll(".produto").forEach((produto) => {
            produto.hidden = !produto.dataset.nome.toLowerCase().includes(termo);
        });
    });

    atualizarResumoCarrinho();
}

function renderizarCarrinho() {
    const lista = document.querySelector("#itensCarrinho");
    if (!lista) return;

    const carrinho = lerCarrinho();
    const vazio = document.querySelector("#carrinhoVazio");
    vazio.hidden = carrinho.length > 0;
    lista.innerHTML = "";

    carrinho.forEach((item) => {
        const linha = document.createElement("div");
        linha.className = "item-carrinho";
        linha.innerHTML = `
            <div>
                <strong>${item.nome}</strong>
                <small>${formatarMoeda(item.preco)} cada</small>
            </div>
            <div class="controles-item">
                <button type="button" data-acao="diminuir">−</button>
                <span>${item.quantidade}</span>
                <button type="button" data-acao="aumentar">+</button>
                <button type="button" data-acao="remover">Remover</button>
            </div>`;

        linha.querySelectorAll("button").forEach((botao) => {
            botao.addEventListener("click", () => {
                const acao = botao.dataset.acao;
                if (acao === "aumentar") item.quantidade += 1;
                if (acao === "diminuir") item.quantidade -= 1;
                if (acao === "remover" || item.quantidade <= 0) {
                    carrinho.splice(carrinho.indexOf(item), 1);
                }
                salvarCarrinho(carrinho);
                renderizarCarrinho();
            });
        });
        lista.appendChild(linha);
    });

    const subtotal = carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
    document.querySelector("#subtotal").textContent = formatarMoeda(subtotal);
    document.querySelector("#frete").textContent = formatarMoeda(carrinho.length ? 5 : 0);
    document.querySelector("#total").textContent = formatarMoeda(carrinho.length ? subtotal + 5 : 0);
}

async function finalizarPedido() {
    const token = localStorage.getItem("paoDoAmanhaToken");
    const carrinho = lerCarrinho();
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    const resposta = await fetch(`${API_BASE}/api/pedidos`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
            cepEntrega: document.querySelector("#cep").value,
            logradouro: document.querySelector("#logradouro").value,
            numero: document.querySelector("#numero").value,
            formaPagamento: document.querySelector("#formaPagamento").value,
            trocoPara: document.querySelector("#formaPagamento").value === "DINHEIRO"
                ? Number(document.querySelector("#trocoPara").value)
                : null,
            itens: carrinho.map((item) => ({ idProduto: item.idProduto, quantidade: item.quantidade }))
        })
    });

    if (!resposta.ok) {
        const erro = await resposta.json().catch(() => ({}));
        alert(erro.mensagem || "Não foi possível criar o pedido.");
        return;
    }

    localStorage.removeItem(CHAVE_CARRINHO);
    alert("Pedido criado com sucesso!");
    window.location.href = "perfil.html";
}

document.addEventListener("DOMContentLoaded", () => {
    configurarCardapio();
    renderizarCarrinho();
    document.querySelector("#fecharPedido")?.addEventListener("click", finalizarPedido);
});
