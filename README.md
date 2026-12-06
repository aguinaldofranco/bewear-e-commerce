# Bewear E-commerce

🇦🇴 [Leia em português](./README.pt.md)

An online store built with Next.js, featuring a shopping cart, delivery address management and order checkout. It is designed for customers in Angola: prices in **Kwanza (AOA)**, phone numbers in the **Angolan format**, addresses organised by **province**, and payments through an **Angolan payment gateway**, [AppyPay](https://app.appypay.co.ao/).

## What it does

The customer goes through the following flow:

1. **Browses categories**, opens a product variant page and adds it to the cart.
2. **Signs in** to save the cart and addresses.
3. **Identifies themselves and chooses a delivery address**: creates a new address or selects a saved one. The form validates name, email, phone number, postal code, street address, number, neighbourhood, city and province.
4. **Reviews the order summary** with amounts in Kwanza.
5. **Pays for the order** through the Angolan gateway AppyPay, using the local payment methods the platform provides.
6. **Receives a confirmation**, and the order is saved in the database with the chosen address and the payment status.

## Technical highlights

- **Server Actions organised by feature.** Each action lives in `src/actions/<name>/` with an `index.ts` (logic) and a `schema.ts` (validation), keeping business rules separate from the UI.
- **Two-level validation with Zod.** The same schema validates the form on the client (React Hook Form) and the Server Action on the server, so no data reaches the database unchecked.
- **Addresses adapted to Angola.** The address schema uses an Angolan phone number, postal code and province, with no fields that do not apply.
- **Cart and address data with TanStack Query.** Hooks are split into `queries` (reads) and `mutations` (writes), and the UI reflects changes without reloading the page.
- **Typed database with Drizzle ORM.** Tables, relations and queries are typed end to end with TypeScript.
- **Local payments with AppyPay.** Payment goes through an Angolan gateway that works with payment methods used in the country, such as Multicaixa Express, payment by reference and direct debit.
- **Authentication with Better Auth.**
- **Centralised currency and phone formatting** in `src/helpers`, so the same format appears throughout the project.

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 15, React 19, TypeScript |
| Database | Drizzle ORM, PostgreSQL |
| Authentication | Better Auth |
| Forms and validation | React Hook Form, Zod |
| Server state | TanStack Query |
| Payments | AppyPay (Angolan gateway) |

## Project structure

```
src/
├── actions/              Server Actions (index.ts + schema.ts per action)
├── app/
│   ├── authentication/   Sign in and sign up
│   ├── cart/             Cart, identification and delivery address
│   ├── category/         Products organised by category
│   └── product-variant/  Page for each product variant
├── components/           Reusable UI components
├── db/                   Schema and database connection (Drizzle)
├── helpers/              Currency (Kwanza), phone number and other utilities
├── hooks/
│   ├── queries/          Data reads (TanStack Query)
│   └── mutations/        Data writes (TanStack Query)
├── lib/                  Library configuration and shared utilities
└── providers/            App-wide providers
```

## Getting started

### Prerequisites

- Node.js 20 or later
- A PostgreSQL database

### Steps

1. Clone the repository:

   ```bash
   git clone https://github.com/your-username/bewear-e-commerce.git
   cd bewear-e-commerce
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Create the environment file and fill in the values:

   ```bash
   cp .env.example .env
   ```

4. Create the database tables:

   ```bash
   npx drizzle-kit push
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

## Environment variables

See [`.env.example`](./.env.example) for the full list.

## Credits

This project builds on [bewear](https://github.com/fullstackclubeducacao/bewear) by Full Stack Club.

## License

Distributed under the MIT License. See [LICENSE](./LICENSE).