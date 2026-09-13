
# 🏖️ Gerenciador de Mesas - Restaurante

## 📋 Sobre o Projeto

Este **Gerenciador de Mesas** foi desenvolvido como projeto para a disciplina de **Web 2**, com o objetivo de criar um sistema completo para gerenciamento de pedidos em restaurantes.

O sistema permite que atendentes controlem mesas, adicionem pedidos, visualizem o cardápio por categorias e imprimam contas em formato de nota fiscal térmica.


![alt text](public/assets/images/logo.png)


---

## 🚀 Funcionalidades

### ✅ **Gerenciamento de Mesas**
- Criar novas mesas (salvas automaticamente no banco de dados)
- Visualizar status das mesas (Livre / Ocupada)
- Listar todas as mesas disponíveis

### 📝 **Gerenciamento de Pedidos**
- Adicionar itens do cardápio à mesa
- Agrupar itens repetidos (aumenta a quantidade)
- Remover itens individualmente
- Atualizar status da mesa para "Ocupada" automaticamente

### 📋 **Cardápio Interativo**
- Exibição do cardápio organizado por categorias
- Filtro por categoria (Petiscos, Refeições, Frutos do Mar, Bebidas, Sobremesas, Porções, Extras)
- Visualização de descrição e preço dos itens
- Badge com quantidade de itens adicionados

### 🖨️ **Impressão de Conta**
- Formato de nota fiscal térmica (80mm)
- Layout profissional com cabeçalho, itens, totais e rodapé
- Código de barras simulado
- Linha de corte para impressão
- Auto-impressão ao abrir a janela

### 💰 **Fechamento de Conta**
- Salva pedidos no histórico
- Registra forma de pagamento
- Aplica descontos
- Limpa a mesa automaticamente

---

## 🛠️ Tecnologias Utilizadas

### **Frontend**
- **HTML5** - Estrutura do site
- **CSS3** - Estilização e responsividade
- **JavaScript (ES6+)** - Lógica do sistema, consumo de API

### **Backend**
- **Node.js** - Ambiente de execução
- **Express.js** - Framework para API REST
- **PostgreSQL** - Banco de dados relacional
- **Pg** - Driver para conexão com PostgreSQL
- **CORS** - Permite requisições entre frontend e backend
- **Dotenv** - Gerenciamento de variáveis de ambiente

---

## 📊 Estrutura do Banco de Dados

### **Tabelas**

| Tabela | Descrição |
|--------|-----------|
| `categorias` | Categorias dos produtos (ex: Petiscos, Refeições) |
| `comidas` | Produtos do cardápio |
| `acompanhamentos` | Itens extras/opcionais |
| `mesas` | Mesas do restaurante |
| `pedidos` | Pedidos ativos por mesa |
| `pedidos_acompanhamentos` | Relação pedido x acompanhamento |
| `historico_pedidos` | Pedidos finalizados |
| `historico_itens` | Itens do histórico |

---

## 📁 Estrutura do Projeto

```
📂 gerenciador-de-mesas/
├── 📁 src/
│   ├── 📁 config/
│   │   ├── 📄 env.js           # Carregamento de variáveis de ambiente
│   │   └── 📄 database.js      # Conexão PostgreSQL
│   ├── 📁 controllers/
│   │   └── 📄 controller.js    # Controladores das rotas
│   ├── 📁 repositories/
│   │   └── 📄 repository.js    # Acesso ao banco de dados
│   ├── 📁 routes/
│   │   └── 📄 restaurantRoutes.js # Rotas da API
│   └── 📄 server.js            # Inicialização do servidor
├── 📁 public/
│   ├── 📁 assets/
│   │   └── 📁 images/
│   │       └── 🖼️ logos e screenshots
│   ├── 📁 css/
│   │   └── 📄 styles.css       # Estilos CSS
│   ├── 📁 js/
│   │   └── 📄 script.js        # Lógica do frontend
│   └── 📄 index.html           # Página principal
├── 📁 database/
│   └── 📄 Restaurante_gerenciadorDeMesas.sql
├── 📄 .env                     # Variáveis de ambiente
├── 📄 .env.example             # Exemplo de configuração
├── 📄 package.json             # Dependências do projeto
├── 📄 index.js                 # Entry point
├── 📄 README.md                # Documentação
└── 📄 .gitignore              # Arquivos ignorados
```

---

## 🔧 Como Executar o Projeto

### **1. Pré-requisitos**
- Node.js instalado
- PostgreSQL instalado e rodando
- NPM ou Yarn

### **2. Clonar o repositório**
```bash
git clone https://github.com/seu-usuario/gerenciador-mesas.git
cd gerenciador-mesas
```

### **3. Instalar dependências**
```bash
npm install
```

### **4. Configurar o banco de dados**
Crie um banco no PostgreSQL:
```sql
CREATE DATABASE restaurante;
```

### **5. Configurar variáveis de ambiente**
Crie um arquivo `.env` na raiz do projeto:
```env
DB_USER=postgres
DB_PASSWORD=sua_senha
DB_HOST=localhost
DB_PORT=5432
DB_NAME=restaurante
PORT=8080
```

### **6. Executar as migrations**
Execute os scripts SQL para criar as tabelas (disponíveis na documentação).

### **7. Iniciar o servidor**
```bash
node index.js
```

### **8. Acessar o sistema**
Abra o navegador e acesse: `http://localhost:8080`

---

## 🌐 Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/food` | Lista todas as comidas |
| GET | `/food/:id` | Busca comida por ID |
| GET | `/categorias` | Lista todas as categorias |
| POST | `/mesas` | Cria uma nova mesa |
| GET | `/mesas` | Lista todas as mesas |
| PUT | `/mesas/:id` | Atualiza status da mesa |
| DELETE | `/mesas/:id` | Remove uma mesa |
| POST | `/pedidos` | Cria um novo pedido |
| GET | `/pedidos/:mesaId` | Lista pedidos de uma mesa |
| PUT | `/pedidos/:id` | Atualiza quantidade do pedido |
| DELETE | `/pedidos/:id` | Remove um pedido |
| POST | `/pedidos/fechar` | Fecha a conta da mesa |

---

## 🎯 Funcionalidades em Destaque

### **Cardápio por Categorias**
O cardápio é organizado em categorias para facilitar a navegação:
- 🍤 Petiscos
- 🍽️ Refeições
- 🦐 Frutos do Mar
- 🥤 Bebidas
- 🍰 Sobremesas
- 🍟 Porções
- ➕ Extras

### **Painel de Controle**
Ao selecionar uma mesa, o painel lateral exibe:
- Status da mesa (Livre/Ocupada)
- Lista completa de pedidos com quantidades
- Total da conta
- Botões para adicionar itens, imprimir e fechar conta

### **Impressão de Nota Fiscal**
A impressão é otimizada para papel térmico de 80mm com:
- Cabeçalho personalizado do restaurante
- Listagem de itens com quantidades e preços
- Cálculo de subtotal e total
- Forma de pagamento e troco
- Código de barras simulado
- Mensagem de agradecimento
- Linha de corte automática

---

## 📸 Capturas de Tela

### **Tela Principal**
![Tela Principal](public/assets/images/image-3.png)

### **Cardápio com Categorias**
![Cardápio](public/assets/images/image-5.png)

### **Painel de Pedidos**
![Painel](public/assets/images/image-4.png)

### **Impressão de Nota**
![Nota Fiscal](public/assets/images/image-6.png)


---

## 👨‍💻 Autores

- **Alcindo Rebouças** - Desenvolvedor - [GitHub](https://github.com/AlcindoReboucas)

---


## 🙏 Agradecimentos

- Professores e colegas da disciplina de Web 2
- Comunidade open-source pelas ferramentas utilizadas

---

## 📞 Contato

Para dúvidas ou sugestões, entre em contato:
- Email: Alcindo189@email.com
- GitHub: [Alcindo_Rebouças](https://github.com/AlcindoReboucas)

---

**Desenvolvido para a disciplina de Web 2**
