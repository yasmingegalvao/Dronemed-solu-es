const API = "https://dronemed-solu-es.onrender.com";

let mapa;
let pontos = [];
let marcadores = [];
let drone = null;
let linha = null;

const droneIcon = L.divIcon({
    html: `
        <div style="
            font-size:32px;
            filter:drop-shadow(0 0 10px #38bdf8);
        ">
            🚁
        </div>
    `,
    className: "",
    iconSize: [40, 40]
});

window.onload = () => {

    mapa = L.map("map").setView(
        [-8.7612, -63.9039],
        11
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution:
            "&copy; OpenStreetMap"
        }
    ).addTo(mapa);

    setTimeout(() => {
        mapa.invalidateSize();
    }, 500);

};

async function fazerLogin() {

    const usuario =
        document.getElementById(
            "usuario"
        ).value;

    const senha =
        document.getElementById(
            "senha"
        ).value;

    try {

        const resposta =
            await fetch(
                `${API}/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                        "application/json"
                    },
                    body: JSON.stringify({
                        usuario,
                        senha
                    })
                }
            );

        const dados =
            await resposta.json();

        if (!resposta.ok) {
            mostrarToast(
                dados.erro
            );
            return;
        }

        document.getElementById(
            "loginScreen"
        ).style.display = "none";

        document.getElementById(
            "appScreen"
        ).style.display = "block";

        setTimeout(() => {
            mapa.invalidateSize();
        }, 500);

        document.getElementById(
            "usuarioLogado"
        ).innerText =
            dados.perfil;

        await carregarUnidades();

        setTimeout(() => {
            mapa.invalidateSize();
        }, 800);

        mostrarToast(
            "Login realizado"
        );

    } catch {

        mostrarToast(
            "Erro ao conectar"
        );
    }
}

function sair() {

    location.reload();
}

async function carregarUnidades() {

    const resposta =
        await fetch(
            `${API}/unidades`
        );

    pontos =
        await resposta.json();

    atualizarMapa();
    atualizarSelects();

    setTimeout(() => {
        mapa.invalidateSize();
    }, 500);
}

function atualizarMapa() {

    marcadores.forEach(
        m => mapa.removeLayer(m)
    );

    marcadores = [];

    pontos.forEach(ponto => {

        const emoji =
            ponto.tipo ===
            "Ribeirinha"
            ? "🌊"
            : "🏥";

        const icon =
            L.divIcon({
                html: emoji,
                className: "",
                iconSize: [30, 30]
            });

        const marker =
            L.marker(
                [
                    ponto.lat,
                    ponto.lng
                ],
                {
                    icon
                }
            )
            .addTo(mapa)
            .bindPopup(`
                <b>${ponto.nome}</b>
                <br>
                ${ponto.tipo}
            `);

        marcadores.push(
            marker
        );
    });

    document.getElementById(
        "totalHospitais"
    ).innerText =
        pontos.length;
}

function atualizarSelects() {

    const origem =
        document.getElementById(
            "origem"
        );

    const destino =
        document.getElementById(
            "destino"
        );

    origem.innerHTML = "";
    destino.innerHTML = "";

    pontos.forEach((p, i) => {

        origem.innerHTML +=
            `<option value="${i}">
                ${p.nome}
            </option>`;

        destino.innerHTML +=
            `<option value="${i}">
                ${p.nome}
            </option>`;
    });
}

async function cadastrarUnidade() {

    const nome =
        document.getElementById(
            "nomeUnidade"
        ).value;

    const tipo =
        document.getElementById(
            "tipoUnidade"
        ).value;

    const lat =
        parseFloat(
            document.getElementById(
                "lat"
            ).value
        );

    const lng =
        parseFloat(
            document.getElementById(
                "lng"
            ).value
        );

    if (
        !nome ||
        isNaN(lat) ||
        isNaN(lng)
    ) {
        mostrarToast(
            "Preencha todos os campos"
        );
        return;
    }

    await fetch(
        `${API}/unidades`,
        {
            method: "POST",
            headers: {
                "Content-Type":
                "application/json"
            },
            body: JSON.stringify({
                nome,
                tipo,
                lat,
                lng
            })
        }
    );

    mostrarToast(
        "Unidade cadastrada"
    );

    await carregarUnidades();
}

function iniciarMissao() {

    const origemIndex =
        document.getElementById(
            "origem"
        ).value;

    const destinoIndex =
        document.getElementById(
            "destino"
        ).value;

    if (
        origemIndex ===
        destinoIndex
    ) {
        mostrarToast(
            "Origem e destino iguais"
        );
        return;
    }

    const origem =
        pontos[origemIndex];

    const destino =
        pontos[destinoIndex];

    executarDrone(
        origem,
        destino
    );
}

function executarDrone(
    origem,
    destino
) {

    if (linha) {
        mapa.removeLayer(
            linha
        );
    }

    if (drone) {
        mapa.removeLayer(
            drone
        );
    }

    linha = L.polyline(
        [
            [
                origem.lat,
                origem.lng
            ],
            [
                destino.lat,
                destino.lng
            ]
        ],
        {
            color: "#38bdf8",
            weight: 4
        }
    ).addTo(mapa);

    drone = L.marker(
        [
            origem.lat,
            origem.lng
        ],
        {
            icon: droneIcon
        }
    ).addTo(mapa);

    mapa.fitBounds(linha.getBounds(), {
        padding: [60, 60]
    });

    const passos = 150;

    let atual = 0;

    const barra =
        document.getElementById(
            "barra"
        );

    barra.style.width = "0%";

    document.getElementById(
        "statusDrone"
    ).innerText =
        "Drone em trânsito";

    const distancia =
        mapa.distance(
            [
                origem.lat,
                origem.lng
            ],
            [
                destino.lat,
                destino.lng
            ]
        ) / 1000;

    document.getElementById(
        "distancia"
    ).innerText =
        `${distancia.toFixed(1)} km`;

    document.getElementById(
        "tempo"
    ).innerText =
        `${Math.round(distancia)} min`;

    const animacao =
        setInterval(() => {

            atual++;

            const lat =
                origem.lat +
                (
                    (
                        destino.lat -
                        origem.lat
                    )
                    *
                    atual
                ) /
                passos;

            const lng =
                origem.lng +
                (
                    (
                        destino.lng -
                        origem.lng
                    )
                    *
                    atual
                ) /
                passos;

            drone.setLatLng(
                [lat, lng]
            );

            barra.style.width =
                `${(
                    atual /
                    passos
                ) * 100}%`;

            if (
                atual >=
                passos
            ) {

                clearInterval(
                    animacao
                );

                document.getElementById(
                    "statusDrone"
                ).innerText =
                    "Entrega concluída";

                mostrarToast(
                    "Missão finalizada"
                );
            }

        }, 50);
}

function mostrarToast(
    texto
) {

    const toast =
        document.createElement(
            "div"
        );

    toast.className =
        "toast";

    toast.innerText =
        texto;

    document.body.appendChild(
        toast
    );

    setTimeout(() => {

        toast.remove();

    }, 3000);
}
