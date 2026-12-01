# 🌊 Vitrine do Mar – E-commerce

Loja virtual da Vitrine do Mar (moda praia), feita com React + Vite.
A API fica no repositório [vitrinedomar-backend](https://github.com/joaognx/vitrinedomar-backend).

## ✨ Funcionalidades

**Para o cliente**
- Página inicial com carrossel, categorias populares e novidades
- Páginas de categoria com filtro por **tamanho**, **faixa de preço** e ordenação
- Busca por nome, categoria ou descrição (ignora acentos)
- Página de produto com **galeria de fotos**, zoom, escolha de **tamanho** e quantidade. O link funciona direto (pode compartilhar).
- Sacola lateral, salva no navegador, com contador no ícone. Confere preço e estoque ao abrir e avisa o que mudou
- Produtos esgotados vão para o fim das listas; categorias sem produtos ficam escondidas
- "Você também pode gostar" e guia de tamanhos (quando a loja preenche)
- Voltar de um produto para a lista retorna ao mesmo ponto da página
- "Esgotado" por tamanho, aviso de últimas unidades e "Avise-me pelo WhatsApp"
- **Checkout** com retirada na loja ou entrega (CEP preenche o endereço automaticamente)
  - **Pix**: QR Code e "copia e cola" na hora (chave da loja ou Mercado Pago), em uma página do pedido que pode ser reaberta pelo link do e-mail
  - **Cartão de crédito**: Mercado Pago ou InfinitePay, conforme o painel
  - **Pedido pelo WhatsApp**: o pedido fica salvo e abre uma mensagem pronta para a loja
  - **Pagamento online (Mercado Pago)**: Pix, cartão e boleto, aparece quando a API tem o token configurado
- **Conta de cliente**: cadastro com **código de confirmação por e-mail**, regras de senha forte, "esqueci minha senha", histórico de pedidos com status, edição de dados e troca de senha
- Formulário de contato que abre o WhatsApp com a mensagem pronta
- Página 404, layout responsivo e skeleton loading

**Para a loja (`/admin`)** (a aba aberta fica no endereço, ex.: `/admin?aba=produtos`, e os dados são recarregados a cada troca de aba)
- **Pedidos**: lista com dados do cliente, endereço, itens e tamanhos; mudança de status; atalho para chamar o cliente no WhatsApp
- **Produtos**: cadastrar, editar e excluir, com várias fotos (ordem ajustável) e tamanhos
- **Categorias**: cadastrar, editar e excluir (com proteção para categorias que ainda têm produtos)
- **Página inicial**: Novidades escolhidas e em ordem, além do carrossel. **Categorias**: ordem do menu e de Populares
- **Carrossel**: slides da página inicial com imagem para computador e celular, link para produto, categoria ou qualquer site, ordem e "ocultar"
- **Admins**: tornar admin uma conta já cadastrada (pelo e-mail) e remover acessos
- **Resumo**: faturamento, lucro bruto, ticket médio, gráfico de vendas por dia, site × loja, formas de pagamento, mais vendidos, entradas e saídas de peças, valor do estoque, alertas de estoque baixo e exportação para Excel
- **Vender na loja**: venda de balcão em poucos toques (busca, tamanho com saldo, Pix/dinheiro/cartão, desconto). Dá baixa no estoque
- **Estoque**: quantidade por tamanho, custo médio, aviso de estoque baixo, ajuste de inventário e histórico de cada peça
- **Compras**: entrada de mercadoria por fornecedor, com custo, atualizando o estoque e o custo médio
- **Clientes**: contas cadastradas, com quantidade e valor dos pedidos
- **Dados da loja**: nome, razão social, CNPJ, endereço, horário e contatos usados em todo o site
- **Textos**: edição de Sobre nós, Trocas e devoluções e Política de privacidade, com barra de formatação, campos automáticos (telefone, CNPJ…), prévia ao vivo e "restaurar texto original"
- **Produtos**: envio de fotos direto do celular ou do computador (reduzidas automaticamente), estoque inicial e opção de ocultar do site

## 🎨 Design
- `src/design.css` concentra as medidas (espaçamentos, larguras, altura do topo), foco visível de teclado, link "Pular para o conteúdo" e o respeito a "reduzir movimento". As cores e a identidade (azul-marinho, bege e branco) não mudam.
- Layout testado em 390px, 768px e 1440px, sem rolagem lateral.

## 🚀 Tecnologias
React 19, React Router 7, Vite, Lucide Icons, CSS puro.

## 💻 Rodando localmente

```bash
npm install
npm run dev
```

Por padrão o site usa a API publicada no Render. Para usar uma API local, crie um arquivo `.env.local`:

```
VITE_API_URL=http://localhost:3000
```

## ☁️ Deploy (Vercel)
- O `vercel.json` já redireciona todas as rotas para o React (SPA).
- Opcional: defina a variável `VITE_API_URL` no projeto da Vercel, se a API mudar de endereço.
- Publique **primeiro o backend** novo: o site depende das rotas novas da API.

## 🗂️ Estrutura
```
src/
  components/   Topo, Rodapé, Carrinho, CardProduto, Filtros, Layout...
  contexts/     Login (AuthProvider) e sacola (CarrinhoProvider)
  lib/          Cliente da API, filtros, mensagem do WhatsApp
  pages/        Uma pasta por página (admin, checkout, conta, login, pedido...)
  config.js     URL da API, WhatsApp da loja, tamanhos, formatação de preço
```
