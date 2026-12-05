import { z } from "zod";

export const createShippingAddressSchema = z.object({
  email: z.email("E-mail inválido"),
  fullName: z.string().min(1, "Nome completo é obrigatório"),
  phone: z
    .string()
    .regex(/^9\d{2} \d{3} \d{3}$/, "Telemóvel inválido (ex.: 923 456 789)"),
  zipCode: z.string().optional(),
  address: z.string().min(1, "Endereço é obrigatório"),
  number: z.string().min(1, "Número é obrigatório"),
  complement: z.string().optional(),
  neighborhood: z.string().min(1, "Bairro é obrigatório"),
  city: z.string().min(1, "Município/Cidade é obrigatório"),
  state: z.string().min(1, "Província é obrigatória"),
});

export type CreateShippingAddressSchema = z.infer<
  typeof createShippingAddressSchema
>;