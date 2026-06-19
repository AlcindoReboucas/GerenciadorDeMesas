let contadorMesas = 0;
let mesaSelecionada = null;
let cardapioData = [];
let categoriasData = [];
let mesaAtualParaPedido = null;
let filtroAtual = 'todos';

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    carregarMesas();
});

// ===== FUNÇÃO PARA CARREGAR MESAS DO BANCO =====
async function carregarMesas() {
    try {
        const response = await fetch('http://localhost:8080/mesas');
        const mesas = await response.json();
        const container = document.getElementById('mesas');
        container.innerHTML = '';
        if (mesas.length === 0) {
            await adicionarMesa();
        } else {
            mesas.forEach(mesa => criarMesaHTML(mesa));
            contadorMesas = mesas.length;
        }
    } catch (error) {
        console.error('Erro ao carregar mesas:', error);
        const container = document.getElementById('mesas');
        container.innerHTML = '';
        criarMesaHTML({ id: 1, numero: 1, status: 'livre' });
        contadorMesas = 1;
    }
}

// ===== FUNÇÃO PARA ADICIONAR MESA (SALVA NO BANCO) =====
async function adicionarMesa() {
    contadorMesas++;
    try {
        const response = await fetch('http://localhost:8080/mesas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ numero: contadorMesas })
        });
        if (!response.ok) throw new Error('Erro ao criar mesa no banco');
        const mesaSalva = await response.json();
        criarMesaHTML(mesaSalva);
    } catch (error) {
        alert('Erro ao criar mesa: ' + error.message);
        criarMesaHTML({ id: Date.now(), numero: contadorMesas, status: 'livre' });
    }
}

// ===== FUNÇÃO PARA CRIAR MESA NO HTML =====
function criarMesaHTML(mesa) {
    const container = document.getElementById('mesas');
    const novaMesa = document.createElement('section');
    novaMesa.className = 'mesa-card';
    novaMesa.dataset.id = mesa.id;
    novaMesa.dataset.numero = mesa.numero;
    novaMesa.pedidos = [];
    novaMesa.innerHTML = `
        <div class="mesa-header">
            <h2>Mesa ${mesa.numero}</h2>
            <span class="mesa-status ${mesa.status || 'livre'}">● ${mesa.status === 'ocupada' ? 'Ocupada' : 'Livre'}</span>
        </div>
        <div class="mesa-info">
            <span>0 itens</span>
            <span>R$ 0,00</span>
        </div>
    `;
    novaMesa.onclick = function () {
        abrirMesa(this);
    };
    container.appendChild(novaMesa);
}

// ===== FUNÇÃO PARA ABRIR MESA (CARREGA PEDIDOS) =====
async function abrirMesa(section) {
    mesaSelecionada = section;

    // Carrega os pedidos do banco
    try {
        const mesaId = parseInt(section.dataset.id);
        if (mesaId && !isNaN(mesaId)) {
            const response = await fetch(`http://localhost:8080/pedidos/${mesaId}`);
            
            if (response.ok) {
                const pedidosDoBanco = await response.json();
                
                // Converte para o formato do frontend
                section.pedidos = pedidosDoBanco.map(p => ({
                    id: p.comida_id,
                    pedido_id: p.id,
                    nome: p.comida_nome || p.nome,
                    preco: parseFloat(p.preco_unitario),
                    quantidade: p.quantidade,
                    observacao: p.observacao || ''
                }));
            } else {
                section.pedidos = section.pedidos || [];
            }
        } else {
            section.pedidos = section.pedidos || [];
        }
    } catch (error) {
        console.error('Erro ao carregar pedidos:', error);
        section.pedidos = section.pedidos || [];
    }

    // ===== RENDERIZA O PAINEL =====
    const painel = document.getElementById('painel');
    const total = section.pedidos?.reduce((acc, p) => acc + (p.preco * p.quantidade), 0) || 0;
    const qtdItens = section.pedidos?.length || 0;
    const status = qtdItens > 0 ? 'ocupada' : 'livre';
    const statusLabel = qtdItens > 0 ? '🟠 Ocupada' : '🟢 Livre';

    
    let listaPedidos = '';
    if (section.pedidos && section.pedidos.length > 0) {
        listaPedidos = section.pedidos.map(pedido => `
            <div class="pedido-item">
                <div class="pedido-info">
                    <span class="pedido-nome">${pedido.nome}</span>
                    <span class="pedido-qtd">${pedido.quantidade}x</span>
                </div>
                <div class="pedido-direita">
                    <span class="pedido-preco">R$ ${(pedido.preco * pedido.quantidade).toFixed(2)}</span>
                    <button class="btn-remover-item" onclick="removerItemDireto(${pedido.id})" title="Remover item">✕</button>
                </div>
            </div>
        `).join('');
    } else {
        listaPedidos = `
            <div class="sem-itens">
                🍽️ Nenhum pedido ainda
            </div>
        `;
    }

    painel.innerHTML = `
        <div class="painel-ativo">
            <div class="painel-header">
                <div>
                    <h2>${section.querySelector('h2').textContent}</h2>
                    <div class="painel-status">
                        <span class="status-item">Status: <span class="status-${status}">${statusLabel}</span></span>
                        <span class="status-item">Itens: <strong>${qtdItens}</strong></span>
                    </div>
                </div>
                <button class="btn-fechar-painel" onclick="fecharPainel()">✕</button>
            </div>

            <div class="lista-pedidos">
                <h3>📝 Pedidos</h3>
                ${listaPedidos}
            </div>

            <div class="painel-total">
                <span class="total-label">Total</span>
                <span class="total-valor">R$ ${total.toFixed(2)}</span>
            </div>

            <div class="painel-acoes">
                <button class="btn-acao btn-cardapio" onclick="abrirCardapio()">
                    📋 Cardápio
                </button>
                <button class="btn-acao btn-imprimir" onclick="imprimirConta()">
                    🖨️ Imprimir
                </button>
                <button class="btn-acao btn-fechar" onclick="fecharConta()">
                    💰 Fechar
                </button>
            </div>
        </div>
    `;

    painel.style.display = 'block';
    atualizarStatusMesa(section);
}

// ===== ATUALIZAR STATUS VISUAL DA MESA =====
function atualizarStatusMesa(section) {
    if (!section) return;
    const statusEl = section.querySelector('.mesa-status');
    const infoEl = section.querySelector('.mesa-info');
    const qtd = section.pedidos?.length || 0;
    const total = section.pedidos?.reduce((acc, p) => acc + (p.preco * p.quantidade), 0) || 0;
    if (statusEl) {
        if (qtd > 0) {
            statusEl.textContent = '● Ocupada';
            statusEl.className = 'mesa-status ocupada';
        } else {
            statusEl.textContent = '● Livre';
            statusEl.className = 'mesa-status livre';
        }
    }
    if (infoEl) {
        infoEl.innerHTML = `<span>${qtd} itens</span><span>R$ ${total.toFixed(2)}</span>`;
    }
}

// ===== FUNÇÕES DO CARDÁPIO =====
async function abrirCardapio() {
    if (!mesaSelecionada) {
        alert('Selecione uma mesa primeiro!');
        return;
    }
    mesaAtualParaPedido = mesaSelecionada;
    document.getElementById('mesasContainer').style.display = 'none';
    document.getElementById('cardapioContainer').style.display = 'block';
    if (cardapioData.length === 0 || categoriasData.length === 0) {
        await carregarCardapio();
    } else {
        renderizarCardapio(filtroAtual);
    }
}

async function carregarCardapio() {
    const container = document.getElementById('listaCardapio');
    container.innerHTML = '<div class="loading">🔄 Carregando cardápio...</div>';
    try {
        const [comidasRes, categoriasRes] = await Promise.all([
            fetch('http://localhost:8080/food'),
            fetch('http://localhost:8080/categorias')
        ]);
        if (!comidasRes.ok || !categoriasRes.ok) throw new Error('Erro ao carregar dados');
        cardapioData = await comidasRes.json();
        categoriasData = await categoriasRes.json();
        renderizarFiltros();
        renderizarCardapio('todos');
    } catch (error) {
        container.innerHTML = `<div class="loading" style="color:#e74c3c;">❌ ${error.message}</div>`;
    }
}

function renderizarFiltros() {
    const container = document.getElementById('filtroCategorias');
    let html = `<button class="filtro-btn ativo" data-categoria="todos" onclick="filtrarCardapio('todos')">📋 Todos</button>`;
    categoriasData.forEach(cat => {
        html += `<button class="filtro-btn" data-categoria="${cat.id}" onclick="filtrarCardapio(${cat.id})">${cat.icone || '📌'} ${cat.nome}</button>`;
    });
    container.innerHTML = html;
}

function filtrarCardapio(categoriaId) {
    filtroAtual = categoriaId;
    document.querySelectorAll('.filtro-btn').forEach(btn => {
        btn.classList.remove('ativo');
        if (btn.getAttribute('data-categoria') == categoriaId) btn.classList.add('ativo');
    });
    renderizarCardapio(categoriaId);
}

function renderizarCardapio(categoriaId) {
    const container = document.getElementById('listaCardapio');
    let itensFiltrados = cardapioData;
    if (categoriaId !== 'todos') {
        itensFiltrados = cardapioData.filter(item => item.categoria_id == categoriaId);
    }
    if (!itensFiltrados || itensFiltrados.length === 0) {
        container.innerHTML = `<div class="sem-itens" style="grid-column: 1 / -1;">🍽️ Nenhum item disponível nesta categoria</div>`;
        return;
    }
    if (categoriaId !== 'todos') {
        container.innerHTML = itensFiltrados.map(item => renderizarItem(item)).join('');
        return;
    }
    let html = '';
    const categoriasComItens = categoriasData.filter(cat => cardapioData.some(item => item.categoria_id === cat.id));
    categoriasComItens.forEach(cat => {
        const itensDaCategoria = cardapioData.filter(item => item.categoria_id === cat.id);
        html += `<div class="categoria-secao"><h3><span class="icone-cat">${cat.icone || '📌'}</span> ${cat.nome} <span style="font-size:14px;color:#888;font-weight:400;margin-left:auto;">${itensDaCategoria.length} itens</span></h3></div>`;
        html += itensDaCategoria.map(item => renderizarItem(item)).join('');
    });
    container.innerHTML = html;
}

function renderizarItem(item) {
    const quantidadeAtual = mesaAtualParaPedido?.pedidos?.find(p => p.id === item.id)?.quantidade || 0;
    return `
        <div class="cardapio-item">
            ${quantidadeAtual > 0 ? `<div class="item-badge">${quantidadeAtual}</div>` : ''}
            <div class="item-nome">${item.nome}</div>
            ${item.descricao ? `<div class="item-descricao">${item.descricao}</div>` : ''}
            <div class="item-preco">R$ ${parseFloat(item.preco).toFixed(2)}</div>
            <button class="btn-adicionar-item" onclick="adicionarItemMesa(${item.id}, this)">➕ Adicionar</button>
        </div>
    `;
}

// ===== FUNÇÃO PARA ADICIONAR ITEM (SALVA E ATUALIZA STATUS) =====
// ===== FUNÇÃO PARA ADICIONAR ITEM À MESA (AGRUPADO) =====
async function adicionarItemMesa(id, botao) {
    if (!mesaAtualParaPedido) {
        alert('Erro: Mesa não selecionada!');
        return;
    }

    const item = cardapioData.find(food => food.id === id);
    if (!item) {
        alert('Item não encontrado!');
        return;
    }

    // Verifica se o item já existe nos pedidos da mesa
    const pedidoExistente = mesaAtualParaPedido.pedidos.find(p => p.id === item.id);

    const mesaId = parseInt(mesaAtualParaPedido.dataset.id);
    if (!mesaId || isNaN(mesaId)) {
        alert('Erro: Mesa não tem ID válido!');
        return;
    }

    try {
        let response;
        let data;

        if (pedidoExistente && pedidoExistente.pedido_id) {
            // ===== ITEM JÁ EXISTE: ATUALIZA A QUANTIDADE =====
            const novaQuantidade = pedidoExistente.quantidade + 1;
            
            response = await fetch(`http://localhost:8080/pedidos/${pedidoExistente.pedido_id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    quantidade: novaQuantidade 
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Erro ao atualizar pedido');
            }

            data = await response.json();
            console.log('Pedido atualizado:', data);

            // Atualiza localmente
            pedidoExistente.quantidade = novaQuantidade;

        } else {
            // ===== ITEM NOVO: CRIA UM NOVO PEDIDO =====
            response = await fetch('http://localhost:8080/pedidos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    mesa_id: mesaId,
                    comida_id: item.id,
                    quantidade: 1,
                    preco_unitario: parseFloat(item.preco),
                    observacao: ''
                })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Erro ao salvar pedido');
            }

            data = await response.json();
            console.log('Pedido salvo:', data);

            // Adiciona localmente
            mesaAtualParaPedido.pedidos.push({ 
                ...item, 
                quantidade: 1,
                pedido_id: data.id
            });
        }

        // ATUALIZA STATUS DA MESA PARA OCUPADA
        await fetch(`http://localhost:8080/mesas/${mesaId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'ocupada' })
        });

        // Efeito visual no botão
        if (botao) {
            const textoOriginal = botao.textContent;
            botao.textContent = '✅ Adicionado!';
            botao.classList.add('adicionado');
            setTimeout(() => {
                botao.textContent = textoOriginal;
                botao.classList.remove('adicionado');
            }, 800);
        }

        renderizarCardapio(filtroAtual);
        abrirMesa(mesaAtualParaPedido);

    } catch (error) {
        console.error('Erro ao adicionar pedido:', error);
        alert('Erro ao adicionar pedido: ' + error.message);
        
        // Fallback: salva apenas localmente
        if (pedidoExistente) {
            pedidoExistente.quantidade++;
        } else {
            mesaAtualParaPedido.pedidos.push({ ...item, quantidade: 1 });
        }
        renderizarCardapio(filtroAtual);
        abrirMesa(mesaAtualParaPedido);
    }
}

// ===== FECHAR CARDÁPIO =====
function fecharCardapio() {
    document.getElementById('cardapioContainer').style.display = 'none';
    document.getElementById('mesasContainer').style.display = 'block';
    mesaAtualParaPedido = null;
}

// ===== REMOVER ITEM (DELETA/ATUALIZA E ATUALIZA STATUS) =====
// ===== FUNÇÃO PARA REMOVER ITEM =====
async function removerItemDireto(id) {
    if (!mesaSelecionada) return;

    const index = mesaSelecionada.pedidos.findIndex(p => p.id === id);
    if (index === -1) return;

    const pedido = mesaSelecionada.pedidos[index];
    const novaQuantidade = pedido.quantidade - 1;

    try {
        if (pedido.pedido_id) {
            if (novaQuantidade > 0) {
                // Atualiza quantidade
                const response = await fetch(`http://localhost:8080/pedidos/${pedido.pedido_id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ quantidade: novaQuantidade })
                });
                
                if (!response.ok) throw new Error('Erro ao atualizar pedido');
                pedido.quantidade = novaQuantidade;
            } else {
                // Deleta o pedido
                const response = await fetch(`http://localhost:8080/pedidos/${pedido.pedido_id}`, {
                    method: 'DELETE'
                });
                
                if (!response.ok) throw new Error('Erro ao remover pedido');
                mesaSelecionada.pedidos.splice(index, 1);
            }
        } else {
            // Fallback local
            if (novaQuantidade > 0) {
                pedido.quantidade = novaQuantidade;
            } else {
                mesaSelecionada.pedidos.splice(index, 1);
            }
        }

        // Se não tiver mais pedidos, volta para livre
        if (mesaSelecionada.pedidos.length === 0) {
            const mesaId = parseInt(mesaSelecionada.dataset.id);
            if (mesaId && !isNaN(mesaId)) {
                await fetch(`http://localhost:8080/mesas/${mesaId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 'livre' })
                });
            }
        }

        abrirMesa(mesaSelecionada);

    } catch (error) {
        alert('Erro ao remover pedido: ' + error.message);
        // Fallback local
        if (novaQuantidade > 0) {
            pedido.quantidade = novaQuantidade;
        } else {
            mesaSelecionada.pedidos.splice(index, 1);
        }
        abrirMesa(mesaSelecionada);
    }
}

// ===== FECHAR CONTA (SALVA HISTÓRICO E ZERA MESA) =====
async function fecharConta() {
    if (!mesaSelecionada) return;
    if (mesaSelecionada.pedidos && mesaSelecionada.pedidos.length > 0) {
        if (!confirm(`Tem certeza que deseja fechar a conta da ${mesaSelecionada.querySelector('h2').textContent}?`)) {
            return;
        }
    }
    const mesaId = parseInt(mesaSelecionada.dataset.id);
    if (!mesaId || isNaN(mesaId)) {
        alert('Erro: Mesa não tem ID válido!');
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/pedidos/fechar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mesa_id: mesaId,
                forma_pagamento: 'dinheiro',
                desconto: 0
            })
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Erro ao fechar conta');
        }
        console.log('Conta fechada:', data);
        mesaSelecionada.remove();
        fecharPainel();
        alert(`Conta fechada com sucesso! Total: R$ ${data.total.toFixed(2)}`);
    } catch (error) {
        console.error('Erro ao fechar conta:', error);
        alert('Erro ao fechar conta: ' + error.message);
    }
}

// ===== FECHAR PAINEL =====
function fecharPainel() {
    const painel = document.getElementById('painel');
    painel.innerHTML = `
        <div class="painel-vazio">
            <span class="icone-vazio">🪑</span>
            <h3>Nenhuma mesa selecionada</h3>
            <p>Clique em uma mesa para visualizar os pedidos</p>
        </div>
    `;
    mesaSelecionada = null;
}

// ===== IMPRIMIR CONTA (MANTIDO COMO ESTAVA) =====
function imprimirConta() {
    if (!mesaSelecionada || !mesaSelecionada.pedidos || mesaSelecionada.pedidos.length === 0) {
        alert('Nenhum pedido para imprimir!');
        return;
    }

    let total = 0;
    let pedidosHTML = '';
    const dataHora = new Date();
    const dataFormatada = dataHora.toLocaleDateString('pt-BR');
    const horaFormatada = dataHora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const numeroComanda = Math.floor(Math.random() * 1000).toString().padStart(4, '0');

    for (const pedido of mesaSelecionada.pedidos) {
        const subtotal = pedido.preco * pedido.quantidade;
        total += subtotal;
        const nomeItem = pedido.nome.length > 28 ? pedido.nome.substring(0, 25) + '...' : pedido.nome;
        pedidosHTML += `
            <div class="item-linha">
                <span class="item-nome">${nomeItem}</span>
                <span class="item-qtd">${pedido.quantidade}x</span>
                <span class="item-preco">${subtotal.toFixed(2)}</span>
            </div>
        `;
    }

    const mesaNome = mesaSelecionada.querySelector('h2').textContent;
    const numeroMesa = mesaNome.replace(/\D/g, '');

    const janela = window.open('', '_blank', 'width=400,height=600,menubar=no,toolbar=no,location=no,status=no');

    janela.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>NOTA FISCAL - ${mesaNome}</title>
            <style>
                @page { size: 80mm auto; margin: 0; padding: 0; }
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body {
                    width: 80mm;
                    min-height: 100vh;
                    margin: 0 auto;
                    padding: 5px 4px 10px 4px;
                    font-family: 'Courier New', 'Consolas', monospace;
                    font-size: 11px;
                    background: #fff;
                    color: #000;
                    line-height: 1.4;
                }
                .nota { max-width: 80mm; margin: 0 auto; padding: 0; }
                .header { text-align: center; padding: 4px 0 6px 0; border-bottom: 1px dashed #000; margin-bottom: 4px; }
                .header .nome-restaurante { font-size: 16px; font-weight: bold; letter-spacing: 3px; text-transform: uppercase; }
                .header .endereco { font-size: 9px; color: #444; margin-top: 2px; }
                .header .telefone { font-size: 9px; color: #444; }
                .header .cnpj { font-size: 8px; color: #666; margin-top: 1px; }
                .header .divisoria { border-top: 1px dotted #999; margin: 3px 0; }
                .info-nota { display: flex; justify-content: space-between; font-size: 10px; padding: 2px 0; border-bottom: 1px dotted #ccc; margin-bottom: 3px; }
                .info-nota .label { color: #666; }
                .info-nota .valor { font-weight: bold; }
                .itens-header { display: flex; justify-content: space-between; font-weight: bold; font-size: 10px; padding: 3px 0; border-bottom: 1px solid #000; margin-bottom: 3px; text-transform: uppercase; letter-spacing: 0.5px; }
                .itens-header span:first-child { flex: 1; text-align: left; }
                .itens-header span:nth-child(2) { width: 30px; text-align: center; }
                .itens-header span:last-child { width: 45px; text-align: right; }
                .item-linha { display: flex; justify-content: space-between; padding: 2px 0; border-bottom: 1px dotted #eee; font-size: 10px; }
                .item-linha .item-nome { flex: 1; text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
                .item-linha .item-qtd { width: 30px; text-align: center; font-weight: bold; }
                .item-linha .item-preco { width: 45px; text-align: right; font-weight: bold; }
                .totais { margin-top: 4px; padding-top: 4px; border-top: 1px dashed #000; }
                .linha-total { display: flex; justify-content: space-between; padding: 2px 0; font-size: 11px; }
                .linha-total.total-geral { font-size: 15px; font-weight: bold; border-top: 2px solid #000; padding-top: 4px; margin-top: 3px; }
                .linha-total .label { color: #444; }
                .linha-total .valor { font-weight: bold; }
                .linha-total.total-geral .valor { font-size: 16px; color: #000; }
                .pagamento { margin-top: 4px; padding: 4px 0; border-top: 1px dashed #000; border-bottom: 1px dashed #000; font-size: 10px; }
                .pagamento .linha-pag { display: flex; justify-content: space-between; padding: 1px 0; }
                .footer { text-align: center; padding-top: 4px; margin-top: 4px; border-top: 1px dashed #000; font-size: 9px; color: #555; }
                .footer .agradecimento { font-size: 11px; font-weight: bold; color: #000; margin-bottom: 2px; }
                .footer .obs { font-size: 8px; color: #888; margin-top: 2px; }
                .codigo-barras { text-align: center; font-size: 18px; letter-spacing: 3px; font-family: 'Courier New', monospace; margin: 4px 0; color: #333; }
                .codigo-barras .numero { font-size: 10px; letter-spacing: 2px; display: block; margin-top: -3px; }
                .corte { text-align: center; font-size: 8px; color: #aaa; margin-top: 6px; padding-top: 4px; border-top: 2px dashed #ccc; letter-spacing: 2px; }
                .no-print { display: block !important; text-align: center; padding: 15px 0; margin-top: 10px; border-top: 1px solid #ddd; }
                @media print {
                    body { width: 80mm; margin: 0; padding: 3px 2px; background: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .no-print { display: none !important; }
                    .item-linha { break-inside: avoid; }
                    .header, .footer, .totais, .pagamento { break-inside: avoid; }
                }
                @media print and (max-width: 80mm) { body { width: 100%; padding: 2px; } }
            </style>
        </head>
        <body>
            <div class="nota" id="notaFiscal">
                <div class="header">
                    <div class="nome-restaurante">🏖️ RESTAURANTE PRAIA</div>
                    <div class="endereco">Av. Beira Mar, 123 - Centro</div>
                    <div class="telefone">Tel: (11) 99999-9999</div>
                    <div class="cnpj">CNPJ: 00.000.000/0001-00</div>
                    <div class="divisoria"></div>
                    <div style="font-size:9px;color:#666;letter-spacing:1px;">CUPOM NÃO FISCAL</div>
                </div>
                <div class="info-nota">
                    <span><span class="label">Mesa:</span> ${numeroMesa}</span>
                    <span><span class="label">Comanda:</span> ${numeroComanda}</span>
                </div>
                <div class="info-nota">
                    <span><span class="label">Data:</span> ${dataFormatada}</span>
                    <span><span class="label">Hora:</span> ${horaFormatada}</span>
                </div>
                <div class="info-nota">
                    <span><span class="label">Atendente:</span> Admin</span>
                    <span><span class="label">N°:</span> ${new Date().getTime().toString().slice(-6)}</span>
                </div>
                <div class="itens-header">
                    <span>ITEM</span>
                    <span>QTD</span>
                    <span>R$</span>
                </div>
                ${pedidosHTML}
                <div class="totais">
                    <div class="linha-total">
                        <span class="label">Subtotal</span>
                        <span class="valor">R$ ${total.toFixed(2)}</span>
                    </div>
                    <div class="linha-total">
                        <span class="label">Desconto</span>
                        <span class="valor">R$ 0,00</span>
                    </div>
                    <div class="linha-total total-geral">
                        <span class="label">TOTAL</span>
                        <span class="valor">R$ ${total.toFixed(2)}</span>
                    </div>
                </div>
                <div class="pagamento">
                    <div class="linha-pag" style="font-weight:bold;border-bottom:1px dotted #ccc;padding-bottom:2px;margin-bottom:2px;">
                        <span>Forma de Pagamento</span>
                        <span>Valor</span>
                    </div>
                    <div class="linha-pag" style="font-weight:bold;">
                        <span>Dinheiro</span>
                        <span>R$ ${total.toFixed(2)}</span>
                    </div>
                    <div class="linha-pag" style="font-size:9px;color:#888;border-top:1px dotted #ccc;padding-top:2px;margin-top:2px;">
                        <span>Troco</span>
                        <span>R$ 0,00</span>
                    </div>
                </div>
                <div class="codigo-barras">
                    ||||||||||||||||||||||||||||||||||||||||
                    <span class="numero">${new Date().getTime().toString().slice(-8)}</span>
                </div>
                <div class="footer">
                    <div class="agradecimento">🙏 OBRIGADO!</div>
                    <div>Volte sempre!</div>
                    <div class="obs">* Produtos sujeitos a disponibilidade</div>
                    <div class="obs">** Cupom não fiscal</div>
                    <div style="margin-top:2px;font-size:8px;color:#aaa;">
                        ${dataFormatada} ${horaFormatada} - #${numeroComanda}
                    </div>
                </div>
                <div class="corte">
                    - - - - - - - - - - - - - - - - - - - - - - - -
                    <br>CORTE AQUI
                </div>
            </div>
            <div class="no-print">
                <button onclick="window.print()" style="padding:12px 40px;background:#00b894;color:#fff;border:none;border-radius:8px;font-size:16px;font-weight:bold;cursor:pointer;margin:5px;">
                    🖨️ IMPRIMIR
                </button>
                <br>
                <button onclick="window.close()" style="padding:10px 30px;background:#e74c3c;color:#fff;border:none;border-radius:8px;font-size:14px;cursor:pointer;margin:5px;">
                    Fechar
                </button>
            </div>
            <script>
                window.onload = function() {
                    setTimeout(function() {
                        window.print();
                    }, 800);
                };
            </script>
        </body>
        </html>
    `);

    janela.document.close();
}