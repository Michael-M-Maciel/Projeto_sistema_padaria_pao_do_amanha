document.addEventListener("DOMContentLoaded", () => {
    const video = document.getElementById("video-padaria");
    const barraProgresso = document.getElementById("progresso-video");
    const btnRever = document.getElementById("btn-rever");
    const cenaParallax = document.getElementById("cena-parallax");
    const canvasVapor = document.getElementById("canvas-vapor");

    if (video && barraProgresso && btnRever && cenaParallax && canvasVapor) {
        const ctx = canvasVapor.getContext("2d");

        let cenaFinalRevelada = false;
        let vaporAtivo = false;
        let ventoMouseX = 0;

        const emissoresVapor = [
            {
                nome: "Cafe",
                xPct: 0.825,
                yPct: 0.43,
                largura: 26,
                velocidadeY: 0.72,
                raioBase: 14,
                crescimento: 0.16,
                opacidade: 0.18,
                taxaSpawn: 0.45
            },
            {
                nome: "Cuscuz",
                xPct: 0.375,
                yPct: 0.44,
                largura: 36,
                velocidadeY: 0.62,
                raioBase: 16,
                crescimento: 0.17,
                opacidade: 0.17,
                taxaSpawn: 0.42
            }
        ];

        const particulasVapor = [];

        function redimensionarCanvas() {
            canvasVapor.width = cenaParallax.offsetWidth || window.innerWidth;
            canvasVapor.height = cenaParallax.offsetHeight || window.innerHeight;
        }
        window.addEventListener("resize", redimensionarCanvas);
        redimensionarCanvas();

        function criarVoluta(emissor, avancoInicial = 0) {
            const baseX = canvasVapor.width * emissor.xPct;
            const baseY = canvasVapor.height * emissor.yPct;
            const vidaMax = 140 + Math.random() * 80;
            const vidaInicial = Math.floor(vidaMax * avancoInicial);

            const p = {
                x: baseX + (Math.random() - 0.5) * emissor.largura,
                y: baseY + (Math.random() - 0.5) * 6,
                vy: -(emissor.velocidadeY * (0.85 + Math.random() * 0.35)),
                vx: (Math.random() - 0.5) * 0.18,
                raio: emissor.raioBase * (0.8 + Math.random() * 0.4),
                crescimento: emissor.crescimento * (0.85 + Math.random() * 0.3),
                vida: vidaInicial,
                vidaMax: vidaMax,
                opacidadeMax: emissor.opacidade * (0.85 + Math.random() * 0.3),
                fase1: Math.random() * Math.PI * 2,
                freq1: 0.022 + Math.random() * 0.014,
                fase2: Math.random() * Math.PI * 2,
                freq2: 0.045 + Math.random() * 0.02
            };

            if (vidaInicial > 0) {
                p.y += p.vy * vidaInicial;
                p.raio += p.crescimento * vidaInicial;
            }

            particulasVapor.push(p);
        }

        function iniciarVaporContinuo() {
            if (vaporAtivo) return;
            vaporAtivo = true;

            emissoresVapor.forEach((emissor) => {
                for (let i = 0; i < 14; i++) {
                    criarVoluta(emissor, Math.random() * 0.75);
                }
            });

            gsap.to(canvasVapor, {
                opacity: 1,
                duration: 1.2,
                ease: "power2.out"
            });
        }

        function loopVapor() {
            ctx.clearRect(0, 0, canvasVapor.width, canvasVapor.height);

            if (vaporAtivo) {
                emissoresVapor.forEach((emissor) => {
                    if (Math.random() < emissor.taxaSpawn) {
                        criarVoluta(emissor, 0);
                    }
                });
            }

            for (let i = particulasVapor.length - 1; i >= 0; i--) {
                const p = particulasVapor[i];
                p.vida++;

                if (p.vida >= p.vidaMax) {
                    particulasVapor.splice(i, 1);
                    continue;
                }

                const progresso = p.vida / p.vidaMax;

                let envelope;
                if (progresso < 0.18) {
                    envelope = progresso / 0.18;
                } else {
                    envelope = Math.pow(1 - (progresso - 0.18) / 0.82, 1.35);
                }
                const alpha = envelope * p.opacidadeMax;

                p.fase1 += p.freq1;
                p.fase2 += p.freq2;
                const ondulacao = Math.sin(p.fase1) * 0.42 + Math.cos(p.fase2) * 0.22;

                p.x += p.vx + ondulacao + (ventoMouseX * progresso * 1.1);
                p.y += p.vy;
                p.raio += p.crescimento;

                const gradiente = ctx.createRadialGradient(p.x, p.y, p.raio * 0.08, p.x, p.y, p.raio);
                gradiente.addColorStop(0, `rgba(255, 250, 240, ${alpha})`);
                gradiente.addColorStop(0.45, `rgba(252, 241, 224, ${alpha * 0.55})`);
                gradiente.addColorStop(1, "rgba(252, 241, 224, 0)");

                ctx.fillStyle = gradiente;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.raio, 0, Math.PI * 2);
                ctx.fill();
            }

            ventoMouseX *= 0.94;
            requestAnimationFrame(loopVapor);
        }
        loopVapor();

        gsap.from(".cabecalho-topo", {
            y: -20,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out"
        });

        function revelarCenaFinal() {
            if (cenaFinalRevelada) return;
            cenaFinalRevelada = true;

            if (!video.paused) {
                video.pause();
            }

            iniciarVaporContinuo();

            gsap.to(".fase-final", {
                autoAlpha: 1,
                y: 0,
                duration: 0.85,
                stagger: 0.1,
                ease: "power3.out"
            });
        }

        video.addEventListener("timeupdate", () => {
            if (!video.duration) return;

            const ratio = video.currentTime / video.duration;
            barraProgresso.style.width = `${ratio * 100}%`;

            if (!vaporAtivo && ratio >= 0.78) {
                iniciarVaporContinuo();
            }

            if (!cenaFinalRevelada && video.currentTime >= video.duration - 0.35) {
                revelarCenaFinal();
            }
        });

        video.addEventListener("ended", revelarCenaFinal);
        video.addEventListener("error", revelarCenaFinal);

        btnRever.addEventListener("click", () => {
            cenaFinalRevelada = false;
            vaporAtivo = false;

            gsap.to(canvasVapor, {
                opacity: 0,
                duration: 0.3
            });

            gsap.to(".fase-final", {
                autoAlpha: 0,
                y: 16,
                duration: 0.35,
                ease: "power2.in",
                onComplete: () => {
                    particulasVapor.length = 0;
                    video.currentTime = 0;
                    video.play();
                }
            });
        });

        const moveX = gsap.quickTo(cenaParallax, "x", { duration: 1.1, ease: "power3.out" });
        const moveY = gsap.quickTo(cenaParallax, "y", { duration: 1.1, ease: "power3.out" });
        const rotY = gsap.quickTo(cenaParallax, "rotationY", { duration: 1.1, ease: "power3.out" });
        const rotX = gsap.quickTo(cenaParallax, "rotationX", { duration: 1.1, ease: "power3.out" });

        let ultimoMouseX = window.innerWidth / 2;

        if (window.matchMedia("(pointer: fine)").matches) {
            window.addEventListener("mousemove", (e) => {
                const normX = (e.clientX / window.innerWidth - 0.5) * 2;
                const normY = (e.clientY / window.innerHeight - 0.5) * 2;

                const deltaX = e.clientX - ultimoMouseX;
                ultimoMouseX = e.clientX;
                ventoMouseX = Math.max(-2.2, Math.min(2.2, deltaX * 0.05));

                moveX(normX * -18);
                moveY(normY * -12);
                rotY(normX * 2.5);
                rotX(normY * -2);
            });

            document.addEventListener("mouseleave", () => {
                moveX(0);
                moveY(0);
                rotY(0);
                rotX(0);
            });
        }

        const painelCalibrador = document.getElementById("painel-calibrador");
        const statusCalibrador = document.getElementById("status-calibrador");
        const btnFecharCalibrador = document.getElementById("fechar-calibrador");
        let modoCalibracao = false;
        let etapaCalibracao = 0;

        function alternarCalibrador(forcarEstado) {
            modoCalibracao = typeof forcarEstado === "boolean" ? forcarEstado : !modoCalibracao;
            painelCalibrador.hidden = !modoCalibracao;
            document.body.classList.toggle("modo-calibracao", modoCalibracao);

            if (modoCalibracao) {
                etapaCalibracao = 0;
                iniciarVaporContinuo();
                statusCalibrador.innerHTML = 'Modo Ajuste: Clique no centro do <strong>Café</strong>';
            }
        }

        window.addEventListener("keydown", (e) => {
            if (e.key.toLowerCase() === "c" && !e.ctrlKey && !e.metaKey) {
                alternarCalibrador();
            }
        });

        btnFecharCalibrador.addEventListener("click", () => alternarCalibrador(false));

        window.addEventListener("click", (e) => {
            if (!modoCalibracao || e.target.closest(".painel-calibrador")) return;

            const rect = cenaParallax.getBoundingClientRect();
            const xPct = Number(((e.clientX - rect.left) / rect.width).toFixed(3));
            const yPct = Number(((e.clientY - rect.top) / rect.height).toFixed(3));

            if (etapaCalibracao === 0) {
                emissoresVapor[0].xPct = xPct;
                emissoresVapor[0].yPct = yPct;
                particulasVapor.length = 0;
                etapaCalibracao = 1;
                statusCalibrador.innerHTML = 'Café salvo! Agora clique no topo do <strong>Cuscuz</strong>';
            } else {
                emissoresVapor[1].xPct = xPct;
                emissoresVapor[1].yPct = yPct;
                particulasVapor.length = 0;
                etapaCalibracao = 0;
                statusCalibrador.innerHTML = `Posições atualizadas! Café (${emissoresVapor[0].xPct}, ${emissoresVapor[0].yPct}) | Cuscuz (${xPct}, ${yPct})`;
                console.log("Coordenadas atualizadas:", JSON.stringify(emissoresVapor, null, 2));
            }
        });
    }

    if (document.body.classList.contains("catalogo-page")) {
        const catalogoGrid = document.getElementById("lista-produtos");
        const filtros = document.querySelectorAll(".filtro-btn");
        const carrinhoList = document.getElementById("itens-carrinho");
        const subtotalEl = document.getElementById("subtotal");
        const taxaEl = document.getElementById("taxa-entrega");
        const totalEl = document.getElementById("total");
        const mensagemStatus = document.getElementById("mensagem-status");
        const valorMinimo = 15;
        const taxaEntrega = 5;
        const cepsAtendidos = ["50000-000", "50100-000", "50720-000", "52000-000", "53000-000", "54000-000"];

        const produtos = [
            { id: 1, nome: "Pão Francês", categoria: "paes", preco: 8.9, tag: "Quentinho" },
            { id: 2, nome: "Baguete de Queijo", categoria: "paes", preco: 16.5, tag: "Especial" },
            { id: 3, nome: "Café com Leite", categoria: "bebidas", preco: 12, tag: "Clássico" },
            { id: 4, nome: "Sonho Recheado", categoria: "doces", preco: 10.5, tag: "Doce" },
            { id: 5, nome: "Coxinha de Frango", categoria: "salgados", preco: 14.9, tag: "Fritas" },
            { id: 6, nome: "Torta de Banana", categoria: "doces", preco: 18.8, tag: "Da casa" },
            { id: 7, nome: "Suco Natural", categoria: "bebidas", preco: 9.5, tag: "Refrescante" },
            { id: 8, nome: "Esfiha de Carne", categoria: "salgados", preco: 15.2, tag: "Tradicional" }
        ];

        const carrinho = [];

        function formatarMoeda(valor) {
            return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);
        }

        function getCategoriaLabel(categoria) {
            const labels = {
                todos: "Todos",
                paes: "Pães",
                doces: "Doces",
                salgados: "Salgados",
                bebidas: "Bebidas"
            };
            return labels[categoria] || categoria;
        }

        function getItemCarrinho(id) {
            return carrinho.find((item) => item.id === id);
        }

        function renderCatalogo(filtro = "todos") {
            catalogoGrid.innerHTML = "";
            const produtosFiltrados = filtro === "todos" ? produtos : produtos.filter((item) => item.categoria === filtro);

            produtosFiltrados.forEach((produto) => {
                const card = document.createElement("article");
                card.className = "produto-card";
                card.innerHTML = `
                    <div class="produto-visual ${produto.categoria}">
                        ${produto.categoria === "paes" ? "🥖" : produto.categoria === "doces" ? "🥐" : produto.categoria === "salgados" ? "🥪" : "☕"}
                    </div>
                    <div class="produto-info">
                        <div class="produto-topo">
                            <span class="produto-tag">${produto.tag}</span>
                            <span class="produto-preco">${formatarMoeda(produto.preco)}</span>
                        </div>
                        <h3>${produto.nome}</h3>
                    </div>
                    <button class="btn-adicionar" data-id="${produto.id}">Adicionar</button>
                `;
                catalogoGrid.appendChild(card);
            });
        }

        function atualizarCarrinho() {
            carrinhoList.innerHTML = "";

            if (carrinho.length === 0) {
                const vazio = document.createElement("li");
                vazio.className = "vazio";
                vazio.textContent = "Seu carrinho está vazio.";
                carrinhoList.appendChild(vazio);
                subtotalEl.textContent = formatarMoeda(0);
                taxaEl.textContent = formatarMoeda(0);
                totalEl.textContent = formatarMoeda(0);
                return;
            }

            let subtotal = 0;
            carrinho.forEach((item) => {
                subtotal += item.preco * item.quantidade;
                const linha = document.createElement("li");
                linha.className = "item-carrinho";
                linha.innerHTML = `
                    <div>
                        <strong>${item.nome}</strong>
                        <span>Qtd: ${item.quantidade}</span>
                    </div>
                    <div class="valor-item">
                        <span>${formatarMoeda(item.preco * item.quantidade)}</span>
                        <button data-id="${item.id}" class="btn-remover">-</button>
                    </div>
                `;
                carrinhoList.appendChild(linha);
            });

            const valorEntrega = subtotal >= valorMinimo ? taxaEntrega : 0;
            const total = subtotal + valorEntrega;

            subtotalEl.textContent = formatarMoeda(subtotal);
            taxaEl.textContent = formatarMoeda(valorEntrega);
            totalEl.textContent = formatarMoeda(total);

            if (subtotal < valorMinimo && subtotal > 0) {
                mensagemStatus.textContent = `Para fechar o pedido, o subtotal mínimo é ${formatarMoeda(valorMinimo)} sem frete.`;
                mensagemStatus.classList.add("erro");
            } else {
                mensagemStatus.textContent = "Pedido pronto para revisão e pagamento.";
                mensagemStatus.classList.remove("erro");
            }
        }

        filtros.forEach((botao) => {
            botao.addEventListener("click", () => {
                filtros.forEach((item) => item.classList.toggle("ativo", item === botao));
                renderCatalogo(botao.dataset.filter);
            });
        });

        catalogoGrid.addEventListener("click", (event) => {
            const botao = event.target.closest(".btn-adicionar");
            if (!botao) return;

            const id = Number(botao.dataset.id);
            const produto = produtos.find((item) => item.id === id);
            if (!produto) return;

            const itemExistente = getItemCarrinho(id);
            if (itemExistente) {
                itemExistente.quantidade += 1;
            } else {
                carrinho.push({ ...produto, quantidade: 1 });
            }
            atualizarCarrinho();
        });

        carrinhoList.addEventListener("click", (event) => {
            const botaoRemover = event.target.closest(".btn-remover");
            if (!botaoRemover) return;

            const id = Number(botaoRemover.dataset.id);
            const item = getItemCarrinho(id);
            if (!item) return;

            if (item.quantidade > 1) {
                item.quantidade -= 1;
            } else {
                const idx = carrinho.findIndex((produto) => produto.id === id);
                carrinho.splice(idx, 1);
            }
            atualizarCarrinho();
        });

        const cepInput = document.getElementById("cep-entrega");
        const btnValidarCep = document.getElementById("btn-validar-cep");
        const btnFinalizar = document.getElementById("btn-finalizar");

        function validarCep(cep) {
            const cepLimpo = cep.replace(/\D/g, "");
            return cepsAtendidos.includes(cepLimpo.replace(/^(\d{5})(\d{3})$/, "$1-$2"));
        }

        btnValidarCep.addEventListener("click", () => {
            const cep = cepInput.value.trim();
            if (!cep) {
                mensagemStatus.textContent = "Informe um CEP para verificar a entrega.";
                mensagemStatus.classList.add("erro");
                return;
            }

            if (validarCep(cep)) {
                mensagemStatus.textContent = `CEP ${cep} atendido pela nossa área de entrega.`;
                mensagemStatus.classList.remove("erro");
            } else {
                mensagemStatus.textContent = `O CEP ${cep} está fora da área de cobertura.`;
                mensagemStatus.classList.add("erro");
            }
        });

        btnFinalizar.addEventListener("click", () => {
            if (carrinho.length === 0) {
                mensagemStatus.textContent = "Adicione pelo menos um item ao carrinho antes de finalizar.";
                mensagemStatus.classList.add("erro");
                return;
            }

            const subtotal = carrinho.reduce((sum, item) => sum + item.preco * item.quantidade, 0);
            const cep = cepInput.value.trim();

            if (subtotal < valorMinimo) {
                mensagemStatus.textContent = `Pedido mínimo de ${formatarMoeda(valorMinimo)} antes do frete.`;
                mensagemStatus.classList.add("erro");
                return;
            }

            if (!validarCep(cep)) {
                mensagemStatus.textContent = "CEP inválido para entrega. Revise a cobertura antes de concluir.";
                mensagemStatus.classList.add("erro");
                return;
            }

            const total = subtotal + taxaEntrega;
            mensagemStatus.textContent = `Pedido confirmado! Total final: ${formatarMoeda(total)}.`;
            mensagemStatus.classList.remove("erro");
        });

        renderCatalogo();
        atualizarCarrinho();
    }
});