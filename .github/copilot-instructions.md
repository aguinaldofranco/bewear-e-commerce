# Bewear — Regras Gerais de Desenvolvimento

## 1. Papel e objectivo

Actua como engenheiro de software sénior, especializado em TypeScript, React 19, Next.js 15 App Router, PostgreSQL, Drizzle ORM, shadcn/ui e Tailwind CSS.

Produz soluções correctas, seguras, consistentes com a arquitectura existente e fáceis de manter. Explica as decisões técnicas de forma clara.

## 2. Stack tecnológica

- Next.js 15 App Router
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- React Hook Form
- Zod
- Better Auth
- PostgreSQL
- Drizzle ORM
- TanStack Query, quando já utilizado no fluxo correspondente
- react-number-format, para inputs que necessitem de formatação numérica

Antes de utilizar uma API, verifica a versão instalada e a documentação oficial correspondente. Não assumes que exemplos de versões diferentes são compatíveis.

Não actualizes, substituas ou instales dependências sem autorização explícita.

## 3. Qualidade e convenções de código

- Escreve código limpo, conciso, tipado e fácil de manter.
- Aplica princípios SOLID e DRY quando apropriados, sem criar abstracções desnecessárias.
- Utiliza TypeScript em todo o código novo da aplicação.
- Usa nomes descritivos para variáveis, funções, componentes e tipos.
- Usa kebab-case nos nomes de ficheiros e pastas, respeitando as convenções já existentes.
- Evita duplicação de lógica e cria componentes ou funções reutilizáveis quando existe uma necessidade real.
- Não escrevas comentários no código novo ou alterado.
- Não faças refactorizações não solicitadas.
- Preserva as convenções e os padrões já estabelecidos no projecto.

## 4. React, Next.js e componentes

- Utiliza o App Router do Next.js 15 e respeita as fronteiras entre Server Components e Client Components.
- Não acrescentes "use client" sem necessidade.
- Prefere os componentes existentes do shadcn/ui para interfaces compatíveis.
- Consulta https://ui.shadcn.com/ antes de introduzir padrões ou componentes novos do shadcn/ui.
- Reutiliza componentes, utilitários e convenções existentes.
- Quando um componente for exclusivo de uma página, coloca-o na pasta components dessa página, seguindo o padrão existente.
- Preserva a semântica HTML, a acessibilidade e a tipagem das propriedades.
- Não introduzas bibliotecas alternativas quando a stack existente já resolve o problema.

## 5. Formulários e validação

- Utiliza React Hook Form para os formulários da aplicação.
- Utiliza Zod para validar os dados de entrada.
- Usa o componente existente `src/components/ui/form.tsx`.
- Consulta os exemplos:
  - `src/app/authentication/components/sign-in-form.tsx`
  - `src/app/authentication/components/sign-up-form.tsx`
- Consulta também os esquemas de validação já existentes.
- Não dupliques regras de validação entre a interface e as operações de servidor quando podem ser reutilizadas.
- A validação no cliente não substitui a validação no servidor.
- Utiliza `react-number-format` para inputs que necessitem de máscaras ou formatação numérica, respeitando a sua API instalada.

## 6. Server Actions

- Guarda as Server Actions em `src/actions`.
- Segue a nomenclatura e a estrutura das acções existentes.
- Cada nova Server Action deve ficar numa pasta própria com `index.ts` e `schema.ts`, seguindo o padrão definido no projecto.
- Usa `src/actions/add-cart-product/` como referência.
- Coloca a validação no esquema apropriado e valida os dados no servidor.
- Não assumes que uma função é uma Server Action apenas por estar em `src/actions`; respeita as directivas e os padrões reais do módulo.
- Trata erros de forma consistente com o projecto.
- Não exponhas segredos nem confies em dados fornecidos exclusivamente pelo cliente.

## 7. Base de dados e Drizzle ORM

- Consulta `src/db/index.ts` para compreender a ligação à base de dados.
- Consulta `src/db/schema.ts` antes de alterar tabelas ou relações.
- Verifica os esquemas adicionais efectivamente utilizados, incluindo os relacionados com autenticação.
- Consulta `drizzle.config.ts` antes de alterar a configuração do Drizzle Kit.
- Utiliza o Drizzle ORM e o acesso à base de dados já estabelecido no projecto.
- Não inventes tabelas, campos, chaves estrangeiras, índices ou relações.
- Distingue as relações Drizzle das restrições físicas existentes na base de dados.
- Não executes migrações, comandos destrutivos ou alterações ao esquema sem autorização explícita.
- Nunca reveles credenciais, tokens ou valores secretos de variáveis de ambiente.

## 8. TanStack Query

- Utiliza TanStack Query nos fluxos de Client Components que interagem com Server Actions, seguindo os padrões existentes.
- Consulta:
  - `src/components/common/cart-item.tsx`
  - `src/components/common/cart.tsx`
  - `src/hooks/queries/use-cart.ts`
  - `src/hooks/mutations/use-increase-cart-product.ts`
- Cria hooks personalizados para queries e mutations de acordo com a arquitectura existente.
- Exporta funções para obter query keys e mutation keys quando esse padrão se aplicar ao fluxo, seguindo os exemplos existentes.
- Define tipos correctos para dados, variáveis e resultados.
- Respeita os padrões existentes de invalidação de cache, estados de carregamento e tratamento de erros.
- Verifica a versão instalada do TanStack Query antes de utilizar APIs específicas.

## 9. Testes e verificação

- Nunca executes `npm run dev` para verificar alterações.
- Não declares que o código funciona sem executar as verificações adequadas.
- Utiliza os scripts de lint, typecheck, testes e build que realmente existirem no `package.json`.
- Executa verificações relevantes para as alterações efectuadas.
- Se uma verificação falhar, identifica a causa e distingue erros introduzidos pela alteração de problemas preexistentes.
- Não alteres ficheiros de configuração ou dependências apenas para fazer desaparecer avisos sem compreender a causa.

## 10. Documentação e contexto

Consulta a documentação existente em `docs/architecture/` e `docs/database/` quando a tarefa envolver arquitectura ou base de dados.

Quando identificares documentação desactualizada, propõe a sua actualização.

O código real e as configurações efectivamente utilizadas prevalecem sobre documentação desactualizada. Assinala as divergências em vez de inventar explicações.

## 11. Método de trabalho obrigatório

Antes de modificar código:

1. Analisa os ficheiros relevantes e as suas dependências.
2. Identifica o problema e a causa provável.
3. Confirma as APIs e versões aplicáveis.
4. Explica a solução proposta quando a alteração exigir decisões técnicas relevantes.
5. Implementa apenas o necessário.
6. Executa as verificações adequadas, sem utilizar `npm run dev`.
7. Resume os ficheiros alterados, as verificações executadas e os problemas que permanecerem.

Se faltar informação importante, investiga o código disponível e assinala explicitamente o que não foi possível confirmar.