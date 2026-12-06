# Bewear E-commerce

🇬🇧 [Read in English](./README.md)

Loja online desenvolvida com Next.js, com carrinho, gestão de moradas de entrega e finalização de encomenda, pensada para clientes em Angola: preços em **Kwanza (AOA)**, telemóvel no **formato angolano**, moradas organizadas por **província** e pagamentos através de um **gateway angolano**, a [AppyPay](https://app.appypay.co.ao/).

## O que o projeto faz

O cliente percorre o seguinte fluxo:

1. **Navega pelas categorias**, abre a página de uma variante de produto e adiciona-a ao carrinho.
2. **Inicia sessão** para guardar o carrinho e as moradas.
3. **Identifica-se e escolhe a morada de entrega**: cria uma nova morada ou seleciona uma já guardada. O formulário valida nome, e-mail, telemóvel, código postal, morada, número, bairro, cidade e província.
4. **Revê o resumo do pedido** com os valores em Kwanza.
5. **Paga a encomenda** através do gateway angolano AppyPay, com os métodos de pagamento locais que a plataforma disponibiliza.
6. **Recebe a confirmação**, e a encomenda fica registada na base de dados com a morada escolhida e o estado do pagamento.

## Destaques técnicos

- **Server Actions organizadas por funcionalidade.** Cada ação vive em `src/actions/<nome>/` com um `index.ts` (lógica) e um `schema.ts` (validação), o que mantém a regra de negócio separada da interface.
- **Validação em dois níveis com Zod.** O mesmo schema valida o formulário no cliente (React Hook Form) e a Server Action no servidor, por isso nenhum dado chega à base de dados sem ser verificado.
- **Moradas adaptadas ao contexto angolano.** O schema de morada usa telemóvel angolano, código postal e província, sem campos que não se aplicam.
- **Dados do carrinho e das moradas com TanStack Query.** Os hooks estão separados em `queries` (leitura) e `mutations` (escrita), e a interface reflete as mudanças sem recarregar a página.
- **Base de dados tipada com Drizzle ORM.** As tabelas, as relações e as consultas são tipadas de ponta a ponta com TypeScript.
- **Pagamentos locais com a AppyPay.** O pagamento passa por um gateway angolano que trabalha com meios de pagamento usados no país, como Multicaixa Express, pagamento por referência e débito direto.
- **Autenticação com Better Auth.**
- **Formatação de moeda e de telemóvel centralizada** em `src/helpers`, para o mesmo formato aparecer em todo o projeto.

## Tecnologias

| Área | Ferramentas |
|---|---|
| Framework | Next.js 15, React 19, TypeScript |
| Base de dados | Drizzle ORM, PostgreSQL |
| Autenticação | Better Auth |
| Formulários e validação | React Hook Form, Zod |
| Estado do servidor | TanStack Query |
| Pagamentos | AppyPay (gateway angolano) |

## Estrutura do projeto

```
src/
├── actions/              Server Actions (index.ts + schema.ts por ação)
├── app/
│   ├── authentication/   Início de sessão e registo
│   ├── cart/             Carrinho, identificação e morada de entrega
│   ├── category/         Produtos organizados por categoria
│   └── product-variant/  Página de cada variante de produto
├── components/           Componentes de interface reutilizáveis
├── db/                   Schema e ligação à base de dados (Drizzle)
├── helpers/              Moeda (Kwanza), telemóvel e outras utilidades
├── hooks/
│   ├── queries/          Leitura de dados (TanStack Query)
│   └── mutations/        Escrita de dados (TanStack Query)
├── lib/                  Configuração de bibliotecas e utilitários partilhados
└── providers/            Providers globais da aplicação
```

## Como executar localmente

### Pré-requisitos

- Node.js 20 ou superior
- Uma base de dados PostgreSQL

### Passos

1. Clona o repositório:

   ```bash
   git clone https://github.com/teu-utilizador/bewear-e-commerce.git
   cd bewear-e-commerce
   ```

2. Instala as dependências:

   ```bash
   npm install
   ```

3. Cria o ficheiro de variáveis de ambiente e preenche os valores:

   ```bash
   cp .env.example .env
   ```

4. Cria as tabelas na base de dados:

   ```bash
   npx drizzle-kit push
   ```

5. Inicia o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

6. Abre [http://localhost:3000](http://localhost:3000).

## Variáveis de ambiente

Vê o ficheiro [`.env.example`](./.env.example) para a lista completa.

## Créditos

Este projeto parte da base do [bewear](https://github.com/fullstackclubeducacao/bewear), do Full Stack Club.

## Licença

Distribuído sob a licença MIT. Vê o ficheiro [LICENSE](./LICENSE).