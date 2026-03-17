const form = document.getElementById('prodForm');
const lista = document.getElementById('listaProdutos');
const statusCaixa = document.getElementById('statusCaixa');

// 1. CARREGAR PRODUTOS (Organizado em colunas para a tabela)
async function carregarProdutos() {
    const res = await fetch('api/produtos.php');
    const produtos = await res.json();
    
    // Aqui montamos cada <li> com spans para as colunas ficarem alinhadas
    lista.innerHTML = produtos.map(p => `
        <li>
            <strong>${p.nome}</strong>
            <span>${p.categoria}</span>
            <span>R$ ${parseFloat(p.preco).toFixed(2)}</span>
            <span>${p.estoque} un.</span>
            <button class="btn-venda" onclick="registrarVenda(${p.id})">Vender</button>
        </li>
    `).join('');

    atualizarTotalCaixa();
}

// 2. REGISTRAR VENDA
async function registrarVenda(idDoProduto) {
    // Para simplificar, vamos vender 1 unidade por clique como no print
    const res = await fetch('api/vendas.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            item_id: idDoProduto,
            quantidade: 1 
        })
    });
    
    const resultado = await res.json();

    if(resultado.sucesso) {
        carregarProdutos(); // Atualiza a lista e o total do caixa
    } else {
        alert("Erro: " + resultado.erro);
    }
}

// 3. ATUALIZAR TOTAL DO CAIXA
async function atualizarTotalCaixa() {
    const res = await fetch('api/vendas.php');
    const vendas = await res.json();
    
    const total = vendas.reduce((acc, v) => acc + parseFloat(v.valor_total), 0);
    statusCaixa.innerText = `R$ ${total.toFixed(2)}`;
}

// 4. CADASTRAR PRODUTO
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const produto = {
        nome: document.getElementById('nome').value,
        categoria: document.getElementById('categoria').value,
        preco: document.getElementById('preco').value,
        estoque: document.getElementById('estoque').value,
        descricao: document.getElementById('descricao').value
    };

    const res = await fetch('api/produtos.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(produto)
    });

    if (res.ok) {
        form.reset();
        carregarProdutos();
    }
});

// Inicialização
carregarProdutos();