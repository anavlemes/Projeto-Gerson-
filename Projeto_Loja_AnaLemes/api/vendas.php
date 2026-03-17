<?php
header("Content-Type: application/json");
require_once '../config/db.php';

$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'POST') {
    $dados = json_decode(file_get_contents("php://input"), true);
    
    $item_id = $dados['item_id'];
    $quantidade = $dados['quantidade'];

    try {
        // Iniciamos uma transação para garantir que as duas operações ocorram juntas
        $pdo->beginTransaction();

        // 1. Buscar o preço atual do item para calcular o total
        $stmtPreco = $pdo->prepare("SELECT preco, estoque FROM itens WHERE id = ?");
        $stmtPreco->execute([$item_id]);
        $produto = $stmtPreco->fetch(PDO::FETCH_ASSOC);

        if (!$produto || $produto['estoque'] < $quantidade) {
            throw new Exception("Estoque insuficiente ou produto não encontrado!");
        }

        $valor_total = $produto['preco'] * $quantidade;

        // 2. Registrar a venda
        $sqlVenda = "INSERT INTO vendas (item_id, quantidade, valor_total) VALUES (?, ?, ?)";
        $stmtVenda = $pdo->prepare($sqlVenda);
        $stmtVenda->execute([$item_id, $quantidade, $valor_total]);

        // 3. Atualizar o estoque na tabela de itens
        $sqlEstoque = "UPDATE itens SET estoque = estoque - ? WHERE id = ?";
        $stmtEstoque = $pdo->prepare($sqlEstoque);
        $stmtEstoque->execute([$quantidade, $item_id]);

        // Se chegou aqui, deu tudo certo! Salva no banco.
        $pdo->commit();

        echo json_encode([
            "sucesso" => true, 
            "mensagem" => "Venda realizada!",
            "valor_total" => $valor_total
        ]);

    } catch (Exception $e) {
        // Se algo deu errado, desfaz tudo que foi feito na transação
        $pdo->rollBack();
        echo json_encode(["sucesso" => false, "erro" => $e->getMessage()]);
    }
}

if ($metodo === 'GET') {
    // Lista as vendas recentes para o seu "Status do Caixa"
    $stmt = $pdo->query("SELECT v.*, i.nome FROM vendas v JOIN itens i ON v.item_id = i.id ORDER BY v.data_venda DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}