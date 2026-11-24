const video = document.querySelector("#videoPadaria");
const barraProgresso = document.querySelector("#barraProgresso");

// Atualiza uma barra simples enquanto o vídeo toca.
video.addEventListener("timeupdate", () => {
    if (video.duration) {
        barraProgresso.style.width =
            `${(video.currentTime / video.duration) * 100}%`;
    }
});

// Dá um movimento leve ao vídeo conforme o mouse se move.
const inicio = document.querySelector("#inicio");

inicio.addEventListener("mousemove", (evento) => {
    if (window.innerWidth < 700) {
        return;
    }

    const centroX = window.innerWidth / 2;
    const distancia = (evento.clientX - centroX) / centroX;
    video.style.transform = `scale(1.03) translateX(${-distancia * 8}px)`;
});

inicio.addEventListener("mouseleave", () => {
    video.style.transform = "scale(1)";
});
