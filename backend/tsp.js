function calcularDistancia(a, b) {
  return Math.sqrt(
    Math.pow(a.lat - b.lat, 2) +
    Math.pow(a.lng - b.lng, 2)
  );
}

function vizinhoMaisProximo(pontos) {
  if (pontos.length === 0) {
    return [];
  }

  const visitados = [];
  const naoVisitados = [...pontos];

  let atual = naoVisitados.shift();
  visitados.push(atual);

  while (naoVisitados.length > 0) {
    let maisProximo = naoVisitados[0];
    let menorDistancia = calcularDistancia(atual, maisProximo);

    for (let i = 1; i < naoVisitados.length; i++) {
      const distancia = calcularDistancia(atual, naoVisitados[i]);

      if (distancia < menorDistancia) {
        menorDistancia = distancia;
        maisProximo = naoVisitados[i];
      }
    }

    atual = maisProximo;
    visitados.push(atual);

    const index = naoVisitados.indexOf(maisProximo);
    naoVisitados.splice(index, 1);
  }

  return visitados;
}

module.exports = {
  vizinhoMaisProximo
};