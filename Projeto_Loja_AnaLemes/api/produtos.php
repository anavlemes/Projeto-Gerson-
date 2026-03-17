<?php
header("Content-Type: application/json");
require_once '../config/db.php';

$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'GET') {
    $stmt = $pdo->query("SELECT * FROM itens ORDER BY id DESC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
} 

if ($metodo === 'POST') {
    $dados = json_decode(file_get_contents("php://input"), true);
    
    $sql = "INSERT INTO itens (nome, categoria, preco, estoque, descricao) VALUES (?, ?, ?, ?, ?)";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        $dados['nome'], 
        $dados['categoria'], 
        $dados['preco'], 
        $dados['estoque'], 
        $dados['descricao']
    ]);
    
    echo json_encode(["sucesso" => true, "id" => $pdo->lastInsertId()]);
}