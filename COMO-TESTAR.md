# ConveniênciaApp — como testar no Bolt

Fase 1: só Bolt. Sem Supabase, sem GitHub, sem Cloudflare.
Os dados ficam salvos no navegador (localStorage).

## 1. Subir no Bolt
1. Faça upload deste zip no Bolt.new (ou arraste a pasta do projeto).
2. Aguarde o Bolt instalar as dependências e abrir o preview.

## 2. Primeiro acesso — Administrador
1. Na tela inicial, toque em **Cadastrar**.
2. Escolha **Administrador**.
3. Preencha nome da loja, CNPJ ou CPF, e-mail, telefone, senha e endereço completo.
4. Opcional: ative **Digital** e **Rosto / Face ID** (usa o sensor do aparelho).
5. Toque em **Criar minha conta** e depois entre como Administrador.

## 3. Gerar o código do cliente
1. No painel do Admin, vá em **Usuários**.
2. Toque em **Gerar código para cliente** e copie o código (ex: A7K9P2).
3. Cada código só pode ser usado uma vez.

## 4. Cadastrar o cliente
1. Saia da conta do Admin.
2. Toque em **Cadastrar > Usuário / Cliente**.
3. Preencha CPF, dados completos e cole o código do Administrador.
4. Entre como Cliente: você cai na loja com delivery.

## 5. Testar o Admin
- **Visão geral:** vendas de hoje, ticket médio, mais vendidos, estoque baixo.
- **PDV Balcão:** bipe/digite o código de barras (ex: 78910001001) e Enter, ou toque num produto. Escolha Dinheiro (com troco), Cartão ou Pix e finalize. O estoque baixa sozinho.
- **Produtos:** Novo produto com foto (enviar arquivo ou colar URL), preço, custo, estoque, estoque mínimo, validade e código de barras.
- **Vendas:** histórico de balcão e delivery.
- **Caixa:** abra o caixa com o troco inicial, registre sangria/suprimento e faça o fechamento diário informando o dinheiro contado (mostra sobra/falta).
- **Usuários:** em **Permissões**, marque/desmarque por cliente o que ele pode ver: delivery, preços, ofertas, avaliações, histórico e categorias.
- **Ajustes:** nome da loja, frete grátis, taxa de entrega e ocultar a entrada de Administrador na tela inicial.

## 6. Testar o cliente
- Compre pelo delivery, escolha Dinheiro, Cartão ou Pix, confirme o pedido (o bug do checkout antigo foi corrigido: agora abre a revisão e depois a confirmação).
- Veja **Pedidos** para o histórico.
- Se o Admin desativar o delivery ou ocultar preços/ofertas para esse cliente, a loja dele muda na hora.

## Observação sobre biometria
No navegador, a digital e o rosto usam o sensor do aparelho quando disponível. Nesta fase Bolt, o cadastro biométrico é registrado na conta e o login por digital/rosto dispensa a senha depois de digitar o e-mail ou CPF/CNPJ.

## Novidades desta versão
- **PDV Balcão:** botão **Resetar venda (teste)** — limpa a venda atual (itens, pagamento e troco) para testar de novo. Não apaga vendas já finalizadas.
- **Cadastros com limite de caracteres e máscara:** CPF 000.000.000-00 (11 números), CNPJ 00.000.000/0001-00 (14 números), telefone (00) 00000-0000, CEP 00000-000 (8 números), UF 2 letras, código do Administrador 6 caracteres. O campo não deixa digitar além do certo.
- **Editar / Excluir só o Administrador:** em Usuários, o Admin tem Editar (nome, CPF/CNPJ, telefone, endereço) e Excluir. O cliente não tem botão de editar nem excluir em nenhum cadastro. Em Produtos, editar/excluir também já era só do Admin.

## PDV — layout da foto aprovada
- Tela cheia azul escura, sem rolagem da página.
- Esquerda: o último produto bipado em destaque (foto, nome, quantidade, preço unitário e total do item) e, embaixo, o campo de código de barras com Pesquisar.
- Direita: LISTA DE VENDA em tabela (produto, qtde com +/-, valor unitário, valor total, lixeira).
- Embaixo: ITENS e VALOR TOTAL VENDA bem grandes, e os botões Dinheiro, Cartão, Pix, Finalizar Venda e Resetar.
- Bipar o código já joga o produto direto para a venda, sem clicar em nada. Se o leitor falhar, digite o nome ou o código no mesmo campo e escolha na lista de sugestões.

## Retirada no local (sem delivery por enquanto)
- O cliente compra pelo app e retira na loja. Sem taxa de entrega.
- Admin > Ajustes > Recebimento: cadastre a chave Pix + nome de quem recebe e o link de pagamento com cartão.
- Cliente no checkout:
  - Dinheiro: paga na hora de retirar, sem comprovante.
  - Pix: mostra a chave Pix do dono + copia e cola; depois de pagar, anexa a foto do comprovante.
  - Cartão: abre o link de pagamento cadastrado pelo dono; depois de pagar, anexa a foto do comprovante.
- O pedido fica "Aguardando confirmação" até o Admin confirmar. Admin > Vendas: vê o comprovante e toca em Confirmar pagamento > Marcar pronto para retirada > Marcar como retirado.
- O cliente também pode enviar o comprovante depois, em Meus pedidos.
