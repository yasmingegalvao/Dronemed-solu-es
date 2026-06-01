const express = require("express");

console.log("SERVIDOR NOVO CARREGADO");

const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { vizinhoMaisProximo } = require("./tsp");

const app = express();

app.use(cors());
app.use(express.json());

const unidadesPath = path.join(__dirname, "unidades.json");
const usuariosPath = path.join(__dirname, "usuarios.json");

function lerArquivo(caminho) {
  return JSON.parse(fs.readFileSync(caminho, "utf8"));
}

function salvarArquivo(caminho, dados) {
  fs.writeFileSync(caminho, JSON.stringify(dados, null, 2));
}

// Rota inicial para teste
app.get("/", (req, res) => {
  res.send("API DroneMed online");
});

// Login
app.post("/login", (req, res) => {
  const { usuario, senha } = req.body;

  const usuarios = lerArquivo(usuariosPath);

  const encontrado = usuarios.find(
    (u) =>
      u.usuario === usuario &&
      u.senha === senha
  );

  if (!encontrado) {
    return res.status(401).json({
      erro: "Usuário ou senha inválidos"
    });
  }

  res.json({
    sucesso: true,
    usuario: encontrado.usuario,
    perfil: encontrado.perfil
  });
});

// Listar unidades
app.get("/unidades", (req, res) => {
  const unidades = lerArquivo(unidadesPath);
  res.json(unidades);
});

// Cadastrar unidade
app.post("/unidades", (req, res) => {
  const novaUnidade = req.body;

  const unidades = lerArquivo(unidadesPath);

  unidades.push(novaUnidade);

  salvarArquivo(
    unidadesPath,
    unidades
  );

  res.json({
    sucesso: true,
    unidades
  });
});

// Calcular rota
app.post("/rota", (req, res) => {
  const pontos = req.body;

  if (
    !Array.isArray(pontos) ||
    pontos.length === 0
  ) {
    return res.status(400).json({
      erro: "Lista inválida de pontos."
    });
  }

  const rota =
    vizinhoMaisProximo(pontos);

  res.json({
    rota
  });
});

// Porta Render
const PORT =
  process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(
    `Servidor rodando na porta ${PORT}`
  );
});
