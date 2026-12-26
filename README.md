# NEXO: Plataforma de E-commerce

O NEXO foi desenvolvido para aplicar conhecimentos de desenvolvimento Front-end na construção de uma plataforma de e-commerce, explorando autenticação, integração com serviços externos, gerenciamento da experiência de compra e fluxo de pagamentos.

O projeto demonstra a construção de uma aplicação que conecta diferentes funcionalidades em uma jornada de compra integrada, além de proporcionar experiência prática com Angular, TypeScript e serviços utilizados em aplicações web modernas.

## Tecnologias utilizadas

| Tecnologia | Aplicação no projeto |
|---|---|
| **Angular** | Construção da interface e organização da aplicação em componentes. |
| **TypeScript** | Implementação da lógica da aplicação com tipagem estática. |
| **Clerk** | Autenticação e gerenciamento de usuários. |
| **Stripe** | Integração com o fluxo de pagamentos. |

## Demonstração da aplicação

### Página inicial sem autenticação

Permite que visitantes conheçam a loja e explorem a experiência de compra antes de entrar na plataforma.

![Página inicial sem login](https://i.imgur.com/wlkx9Ok.png)

### Autenticação de usuários

Tela de login integrada ao Clerk para autenticação dos usuários.

![Login Clerk](https://i.imgur.com/WyI1QuR.png)

### Página inicial autenticada

Experiência da loja após a autenticação do usuário.

![Página inicial com login](https://i.imgur.com/pVeth02.png)

### Carrinho de compras

Acesso rápido aos produtos adicionados por meio de uma aba lateral.

![Aba lateral do carrinho](https://i.imgur.com/s05TTtn.png)

Visualização dedicada para conferir os itens do carrinho antes de finalizar a compra.

![Carrinho](https://i.imgur.com/iQdDzsX.png)

### Histórico de pedidos

Área destinada à consulta dos pedidos realizados pelo usuário.

![Meus pedidos](https://i.imgur.com/4z16D9i.png)

### Pagamento

Fluxo de pagamento integrado ao Stripe.

![Pagamento Stripe](https://i.imgur.com/kaHIrom.png)

### Confirmação de compra

Página exibida após o retorno de sucesso do processo de pagamento.

![Sucesso no pagamento](https://i.imgur.com/4jpFC0G.png)

### Página não encontrada

Tratamento visual para rotas inexistentes, mantendo a navegação consistente.

![Página não encontrada](https://i.imgur.com/uIR5bV0.png)

## Como executar o projeto

### Pré-requisitos

- Node.js e npm instalados.
- Angular CLI instalado.

### Instalação

Clone o repositório:

```bash
git clone https://github.com/ThgCastro/frontnexo
```

Acesse a pasta do projeto:

```bash
cd frontnexo
```

Instale as dependências:

```bash
npm install
```

### Executar em ambiente de desenvolvimento

```bash
ng serve
```

Após iniciar o servidor, acesse [http://localhost:4200/](http://localhost:4200/).

### Gerar build de produção

```bash
ng build
```

Os arquivos de build serão gerados no diretório `dist/`.

## Página inicial sem login

![](https://i.imgur.com/wlkx9Ok.png)

## Login Clerk
![](https://i.imgur.com/WyI1QuR.png)

## Página inicial com login

![](https://i.imgur.com/pVeth02.png)

## Aba lateral do carrinho
![](https://i.imgur.com/s05TTtn.png)

## Carrinho
![](https://i.imgur.com/iQdDzsX.png)

## Meus pedidos
![](https://i.imgur.com/4z16D9i.png)

## Pagamento Stripe
![](https://i.imgur.com/kaHIrom.png)

## Sucesso pagamento
![](https://i.imgur.com/4jpFC0G.png)

## Página não encontrada
![](https://i.imgur.com/uIR5bV0.png)
