"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  saveShippingAddress,
} from "@/actions/save-shipping-address";
import {
  type SaveShippingAddressData,
  saveShippingAddressSchema,
} from "@/actions/save-shipping-address/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type AddressFormValues = SaveShippingAddressData;

const addressFields: {
  name: keyof AddressFormValues;
  label: string;
  type?: string;
}[] = [
  { name: "email", label: "Email", type: "email" },
  { name: "recipientName", label: "Nome completo" },
  { name: "phone", label: "Telemóvel", type: "tel" },
  { name: "street", label: "Endereço" },
  { name: "numberStreet", label: "Número da rua", type: "number" },
  { name: "zipCode", label: "Número postal" },
  { name: "neighbordhood", label: "Bairro" },
  { name: "city", label: "Cidade" },
  { name: "state", label: "Província" },
  { name: "country", label: "País" },
  { name: "complement", label: "Complemento" },
];

const Addresses = () => {
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(saveShippingAddressSchema),
    defaultValues: {
      email: "",
      recipientName: "",
      phone: "",
      street: "",
      zipCode: "",
      neighbordhood: "",
      city: "",
      state: "",
      country: "",
      complement: "",
    },
  });

  const onSubmit = async (values: AddressFormValues) => {
    try {
      await saveShippingAddress(values);
      toast.success("Endereço salvo com sucesso.");
    } catch {
      toast.error("Não foi possível salvar o endereço. Tente novamente.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Identificação</CardTitle>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={selectedAddress ?? undefined}
          onValueChange={setSelectedAddress}
          className="w-fit"
        >
          <Card>
            <CardContent>
              <div className="flex items-center gap-3">
                <RadioGroupItem value="add_new" id="add_new" />
                <Label htmlFor="add_new">Adicionar novo endereço</Label>
              </div>
            </CardContent>
          </Card>
        </RadioGroup>

        {selectedAddress === "add_new" && (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-6 grid gap-4 sm:grid-cols-2"
            >
              {addressFields.map(({ name, label, type }) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type={type ?? "text"}
                          placeholder={label}
                          value={
                            type === "number" ? (field.value ?? "") : field.value
                          }
                          onChange={(event) =>
                            field.onChange(
                              type === "number"
                                ? event.target.value === ""
                                  ? undefined
                                  : event.target.valueAsNumber
                                : event.target.value,
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="sm:col-span-2"
              >
                {form.formState.isSubmitting ? "Salvando..." : "Salvar endereço"}
              </Button>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
};

export default Addresses;

