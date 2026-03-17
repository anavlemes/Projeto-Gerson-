// Seleção de elementos do HTML
const listaContainer = document.querySelector("#listaItens");
const inputBusca = document.querySelector("#busca");
const btnSalvar = document.querySelector("#btnSalvar");
const displayTotalCaixa = document.querySelector("#total-caixa");

// --- FUNÇÃO PRINCIPAL: ATUALIZAR A TELA ---
async function renderizarInterface(filtro = "") {
    const produtos = await buscarProdutos();
    listaContainer.innerHTML = "";
    let faturamentoTotal = 0;

    // Filtro de busca (Requisito Júnior)
    const filtrados = produtos.filter(p => 
        p.nome.toLowerCase().includes(filtro.toLowerCase())
    );

    if (filtrados.length === 0) {
        listaContainer.innerHTML = '<div class="empty-state">Nenhum produto encontrado.</div>';
        return;
    }

    filtrados.forEach(p => {
        const preco = parseFloat(p.preco);
        const div = document.createElement("div");
        div.className = "item-row";
        
        div.innerHTML = `
            <div class="item-info">
                <strong>${p.nome}</strong>
                <small>${p.categoria} | Estoque: ${p.estoque} | R$ ${preco.toLocaleString('pt-br', {minimumFractionDigits: 2})}</small>
            </div>
            <div class="actions">
                <button class="btn-venda" onclick="handleVenda(${p.id}, ${preco}, ${p.estoque})">Vender</button>
                <button class="btn-excluir" onclick="handleExcluir(${p.id})">Excluir</button>
            </div>
        `;
        listaContainer.appendChild(div);
    });

    // Atualiza o total do caixa (Simulação baseada nos produtos ou busca de vendas)
    // Para um sistema real, você faria um fetch em api/vendas.php para pegar o total
}

// --- EVENTO: CADASTRAR PRODUTO ---
btnSalvar.addEventListener("click", async () => {
    const produto = {
        nome: document.querySelector("#nome").value,
        categoria: document.querySelector("#categoria").value,
        preco: parseFloat(document.querySelector("#preco").value),
        estoque: parseInt(document.querySelector("#estoque").value),
        descricao: document.querySelector("#descricao").value
    };

    if (!produto.nome || isNaN(produto.preco)) {
        alert("Por favor, preencha o nome e o preço corretamente.");
        return;
    }

    await cadastrarProduto(produto);
    limparFormulario();
    renderizarInterface();
});

// --- EVENTO: BUSCA EM TEMPO REAL ---
inputBusca.addEventListener("input", (e) => {
    renderizarInterface(e.target.value);
});

// --- FUNÇÕES DE AÇÃO (Venda e Exclusão) ---
async function handleVenda(id, preco, estoqueAtual) {
    const qtd = prompt(`Quantas unidades deseja vender? (Disponível: ${estoqueAtual})`, "1");
    
    if (qtd && parseInt(qtd) <= estoqueAtual && parseInt(qtd) > 0) {
        const dadosVenda = {
            item_id: id,
            quantidade: parseInt(qtd),
            valor_total: preco * parseInt(qtd)
        };
        
        await registrarVenda(dadosVenda);
        renderizarInterface();
    } else {
        alert("Quantidade inválida ou estoque insuficiente.");
    }
}

async function handleExcluir(id) {
    if (confirm("Tem certeza que deseja remover este produto?")) {
        await deletarProduto(id);
        renderizarInterface();
    }
}

function limparFormulario() {
    document.querySelector("#nome").value = "";
    document.querySelector("#categoria").value = "";
    document.querySelector("#preco").value = "";
    document.querySelector("#estoque").value = "";
    document.querySelector("#descricao").value = "";
}

// Inicializa a tela ao carregar
renderizarInterface();