// FILTROS DO CATÁLOGO E PÁGINA DE DETALHES

const grade = document.getElementById("grade-catalogo");

if (grade) {
    const livros = [...grade.querySelectorAll(".livro")];
    const parametros = new URLSearchParams(location.search);
    const busca = document.querySelector(".pesquisa input");
    const ordem = document.getElementById("ordenacao");
    const filtros = document.querySelector(".filtros");

    busca.value = parametros.get("busca") || "";

    document.querySelectorAll('[name="categoria"]').forEach(item => {
        item.checked = item.value === parametros.get("categoria");
    });

    function filtrar() {
        const categorias = [...document.querySelectorAll('[name="categoria"]:checked')].map(item => item.value);
        const faixas = [...document.querySelectorAll('[name="preco"]:checked')].map(item => item.value);
        const texto = busca.value.toLowerCase().trim();
        let encontrados = 0;

        livros.sort((a, b) => {
            if (ordem.value === "nome") return a.dataset.titulo.localeCompare(b.dataset.titulo, "pt-BR");
            if (ordem.value === "menor-preco") return Number(a.dataset.preco) - Number(b.dataset.preco);
            if (ordem.value === "maior-preco") return Number(b.dataset.preco) - Number(a.dataset.preco);
            if (ordem.value === "recentes") {
                const livroA = dadosLivros.find(l => l.id === a.dataset.id);
                const livroB = dadosLivros.find(l => l.id === b.dataset.id);
                return livroB.ano - livroA.ano;
            }
            return 0;
        });

        livros.forEach(livro => {
            const preco = Number(livro.dataset.preco);
            const categoriaOk = !categorias.length || categorias.includes(livro.dataset.categoria);
            const precoOk = !faixas.length || faixas.some(faixa => {
                const [min, max] = faixa.split("-").map(Number);
                return (min === 0 ? preco <= max : preco > min && preco <= max);
            });
            const buscaOk = (livro.dataset.titulo + " " + livro.dataset.autor).includes(texto);
            const mostrar = categoriaOk && precoOk && buscaOk;
            livro.hidden = !mostrar;
            if (mostrar) encontrados++;
            grade.append(livro);
        });

        document.getElementById("total-livros").textContent = encontrados + (encontrados === 1 ? " livro encontrado" : " livros encontrados");
        let vazio = document.getElementById("catalogo-vazio");
        if (!encontrados && !vazio) {
            vazio = document.createElement("p");
            vazio.id = "catalogo-vazio";
            vazio.className = "catalogo-vazio";
            vazio.textContent = "Nenhum livro encontrado com esses filtros.";
            grade.append(vazio);
        } else if (encontrados && vazio) vazio.remove();
    }

    filtros.addEventListener("change", filtrar);
    ordem.addEventListener("change", filtrar);
    busca.addEventListener("input", filtrar);
    document.querySelector(".pesquisa").addEventListener("submit", event => {
        event.preventDefault();
        filtrar();
    });
    filtrar();
}

// O cartão completo só é montado nesta página, depois de abrir "Detalhar".
const areaDetalhe = document.getElementById("detalhe-livro");

if (areaDetalhe) {
    const id = new URLSearchParams(location.search).get("id");
    const livro = dadosLivros.find(item => item.id === id);

    if (!livro) {
        areaDetalhe.innerHTML = '<p class="catalogo-vazio">Livro não encontrado. <a href="catalogo.html">Voltar ao catálogo</a></p>';
    } else {
        const idade = new Date().getFullYear() - livro.ano;
        const classico = idade >= 75;

        areaDetalhe.innerHTML = `
            <a class="voltar" href="catalogo.html">← Voltar aos livros</a>
            <section class="detalhes-produto">
                <div class="imagens-produto"><img class="imagem-principal" src="${livro.capa}" alt="Capa de ${livro.titulo}"></div>
                <div class="informacoes-compra">
                    ${classico ? '<span class="selo">Clássico</span>' : ''}
                    <h1>${livro.titulo}</h1><p>${livro.autor}</p>
                    <h2>${livro.preco.toLocaleString("pt-BR", {style:"currency",currency:"BRL"})}</h2>
                    <p class="estoque">Em estoque</p>
                    <label>Quantidade: <input type="number" id="quantidade" value="1" min="1"></label>
                    <button id="comprar">Comprar agora</button>
                </div>
                <aside class="informacoes-livro"><h2>Informações</h2>
                    <ul>
                        <li>Editora: ${livro.editora}</li><li>Páginas: ${livro.paginas}</li>
                        <li>Idioma: ${livro.idioma}</li><li>Ano: ${livro.ano} (${idade} anos)</li>
                        <li>Gênero: ${livro.categoria}</li>
                        ${classico ? '<li>Destaque: Obra clássica da literatura</li>' : ''}
                    </ul>
                </aside>
            </section>
            <section class="descricao-produto"><h2>Descrição</h2><p>${livro.descricao}</p></section>`;

        document.title = "LiraLivros - " + livro.titulo;
        document.getElementById("comprar").addEventListener("click", () => {
            const quantidade = Number(document.getElementById("quantidade").value);
            if (!Number.isInteger(quantidade) || quantidade < 1) {
                alert("Informe uma quantidade válida.");
                return;
            }
            alert("Total a pagar: " + (livro.preco * quantidade).toLocaleString("pt-BR", {style:"currency",currency:"BRL"}));
        });
    }
}
