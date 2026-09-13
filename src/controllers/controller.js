import { database } from "../config/database.js";
import { FoodRepository } from "../repositories/repository.js";

const foodRep = new FoodRepository(database);

// ============================================================
// ROTAS DE COMIDAS
// ============================================================
export async function getFood(request, response) {
    const resultDB = await foodRep.getFood();
    if (resultDB.error) return response.status(500).json(resultDB.error);
    response.status(200).json(resultDB);
}

export async function getFoodById(request, response) {
    const id = request.params.id;
    const resultFood = await foodRep.getFoodById(id);
    if (resultFood.error) return response.status(500).json(resultFood.error);
    const resultFillings = await foodRep.getFillingsById(id);
    if (resultFillings.error) return response.status(500).json(resultFillings.error);
    response.status(200).json({ food: resultFood, fillings: resultFillings });
}

// ============================================================
// ROTAS DE CATEGORIAS
// ============================================================
export async function getCategorias(request, response) {
    try {
        const sql = "SELECT * FROM categorias ORDER BY ordem";
        const result = await database.query(sql);
        response.status(200).json(result.rows);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}

// ============================================================
// ROTAS DE MESAS
// ============================================================
export async function criarMesa(request, response) {
    try {
        const { numero } = request.body;
        if (!numero) {
            return response.status(400).json({ error: "Número da mesa é obrigatório" });
        }
        const sql = "INSERT INTO mesas (numero, status) VALUES ($1, 'livre') RETURNING *";
        const result = await database.query(sql, [numero]);
        response.status(201).json(result.rows[0]);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}

export async function listarMesas(request, response) {
    try {
        const sql = "SELECT * FROM mesas ORDER BY numero";
        const result = await database.query(sql);
        response.status(200).json(result.rows);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}

export async function atualizarMesa(request, response) {
    try {
        const id = request.params.id;
        const { status } = request.body;
        if (!status) {
            return response.status(400).json({ error: "Status é obrigatório" });
        }
        const sql = "UPDATE mesas SET status = $1 WHERE id = $2 RETURNING *";
        const result = await database.query(sql, [status, id]);
        if (result.rows.length === 0) {
            return response.status(404).json({ error: "Mesa não encontrada" });
        }
        response.status(200).json(result.rows[0]);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}

export async function deletarMesa(request, response) {
    try {
        const id = request.params.id;
        const sql = "DELETE FROM mesas WHERE id = $1 RETURNING *";
        const result = await database.query(sql, [id]);
        if (result.rows.length === 0) {
            return response.status(404).json({ error: "Mesa não encontrada" });
        }
        response.status(200).json({ message: "Mesa removida com sucesso" });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}

// ============================================================
// ROTAS DE PEDIDOS
// ============================================================
export async function criarPedido(request, response) {
    try {
        const { mesa_id, comida_id, quantidade, preco_unitario, observacao } = request.body;
        if (!mesa_id || !comida_id || !quantidade || !preco_unitario) {
            return response.status(400).json({ error: "Campos obrigatórios: mesa_id, comida_id, quantidade, preco_unitario" });
        }
        const sql = `
            INSERT INTO pedidos (mesa_id, comida_id, quantidade, preco_unitario, observacao, status) 
            VALUES ($1, $2, $3, $4, $5, 'pendente') 
            RETURNING *
        `;
        const result = await database.query(sql, [mesa_id, comida_id, quantidade, preco_unitario, observacao || '']);
        response.status(201).json(result.rows[0]);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}

export async function listarPedidos(request, response) {
    try {
        const mesaId = request.params.mesaId;
        if (!mesaId) {
            return response.status(400).json({ error: "ID da mesa é obrigatório" });
        }
        const sql = `
            SELECT p.*, c.nome as comida_nome 
            FROM pedidos p
            JOIN comidas c ON p.comida_id = c.id
            WHERE p.mesa_id = $1 AND p.status != 'cancelado' AND p.status != 'finalizado'
            ORDER BY p.criado_em
        `;
        const result = await database.query(sql, [mesaId]);
        response.status(200).json(result.rows);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}

export async function atualizarPedido(request, response) {
    try {
        const id = request.params.id;
        const { quantidade } = request.body;
        if (!quantidade || quantidade < 1) {
            return response.status(400).json({ error: "Quantidade deve ser maior que zero" });
        }
        const sql = "UPDATE pedidos SET quantidade = $1 WHERE id = $2 RETURNING *";
        const result = await database.query(sql, [quantidade, id]);
        if (result.rows.length === 0) {
            return response.status(404).json({ error: "Pedido não encontrado" });
        }
        response.status(200).json(result.rows[0]);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}

export async function deletarPedido(request, response) {
    try {
        const id = request.params.id;
        const sql = "DELETE FROM pedidos WHERE id = $1 RETURNING *";
        const result = await database.query(sql, [id]);
        if (result.rows.length === 0) {
            return response.status(404).json({ error: "Pedido não encontrado" });
        }
        response.status(200).json({ message: "Pedido removido com sucesso" });
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}

export async function fecharConta(request, response) {
    try {
        const { mesa_id, forma_pagamento, desconto } = request.body;
        if (!mesa_id) {
            return response.status(400).json({ error: "mesa_id é obrigatório" });
        }

        // Verifica se a mesa existe
        const mesaCheck = await database.query("SELECT * FROM mesas WHERE id = $1", [mesa_id]);
        if (mesaCheck.rows.length === 0) {
            return response.status(404).json({ error: `Mesa com ID ${mesa_id} não encontrada` });
        }

        // Busca pedidos ativos da mesa
        const pedidosSql = `
            SELECT p.*, c.nome as comida_nome 
            FROM pedidos p
            JOIN comidas c ON p.comida_id = c.id
            WHERE p.mesa_id = $1 AND p.status NOT IN ('cancelado', 'finalizado')
        `;
        const pedidosResult = await database.query(pedidosSql, [mesa_id]);

        if (pedidosResult.rows.length === 0) {
            return response.status(400).json({ error: "Nenhum pedido para fechar" });
        }

        // Calcula total
        let total = 0;
        for (const pedido of pedidosResult.rows) {
            total += pedido.preco_unitario * pedido.quantidade;
        }
        const descontoAplicado = desconto || 0;
        const totalComDesconto = total - descontoAplicado;

        // Insere no histórico
        const historicoSql = `
            INSERT INTO historico_pedidos (mesa_id, total, forma_pagamento, desconto) 
            VALUES ($1, $2, $3, $4) 
            RETURNING *
        `;
        const historicoResult = await database.query(historicoSql, [
            mesa_id,
            totalComDesconto,
            forma_pagamento || 'dinheiro',
            descontoAplicado
        ]);

        // Insere itens do histórico
        for (const pedido of pedidosResult.rows) {
            const itemSql = `
                INSERT INTO historico_itens (historico_id, produto_nome, quantidade, preco_unitario, subtotal, observacao) 
                VALUES ($1, $2, $3, $4, $5, $6)
            `;
            const subtotal = pedido.preco_unitario * pedido.quantidade;
            await database.query(itemSql, [
                historicoResult.rows[0].id,
                pedido.comida_nome,
                pedido.quantidade,
                pedido.preco_unitario,
                subtotal,
                pedido.observacao || ''
            ]);
        }

        // Atualiza status da mesa para 'livre'
        await database.query("UPDATE mesas SET status = 'livre' WHERE id = $1", [mesa_id]);

        // Marca pedidos como finalizados
        await database.query("UPDATE pedidos SET status = 'finalizado' WHERE mesa_id = $1", [mesa_id]);

        response.status(201).json({
            message: 'Conta fechada com sucesso',
            historico: historicoResult.rows[0],
            total: totalComDesconto,
            itens: pedidosResult.rows.length
        });

    } catch (error) {
        console.error('Erro ao fechar conta:', error);
        response.status(500).json({ error: error.message });
    }
}

// ============================================================
// ROTAS FUTURAS (COMENTADAS)
// ============================================================
export async function getHistory(request, response) {
    try {
        const sql = "SELECT * FROM historico_pedidos ORDER BY criado_em DESC LIMIT 100";
        const result = await database.query(sql);
        response.status(200).json(result.rows);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
}
