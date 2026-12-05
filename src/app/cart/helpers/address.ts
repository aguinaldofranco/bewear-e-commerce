export const formatAddress = (address: {
  recipientName: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string | null;
}) => {
  const parts = [
    `${address.street}, ${address.number}`,
    address.complement,
    address.neighborhood,
    `${address.city} - ${address.state}`,
  ].filter(Boolean);

  const base = `${address.recipientName} • ${parts.join(", ")}`;

  return address.zipCode ? `${base} • Código postal: ${address.zipCode}` : base;
};