"use client";

import Image from "next/image";
import Link from "next/link";
import { Dialog as DialogPrimitive } from "radix-ui";

import Footer from "@/components/common/footer";
import { Header } from "@/components/common/header";
import { Button } from "@/components/ui/button";

const CheckoutErrorPage = () => {
  return (
    <>
      <Header />
      <DialogPrimitive.Root open={true}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
          <DialogPrimitive.Content className="bg-background fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 text-center shadow-lg outline-none sm:max-w-lg">
            <Image
              src="/illustration-error.svg"
              alt="Erro no pedido"
              width={300}
              height={300}
              className="mx-auto"
            />
            <div className="flex flex-col gap-2">
              <DialogPrimitive.Title className="mt-4 text-2xl leading-none font-semibold">
                Ocorreu um erro
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-muted-foreground text-sm font-medium">
                Não foi possível concluir o seu pedido. Verifique os dados do
                pagamento e tente novamente.
              </DialogPrimitive.Description>
            </div>
            <div className="flex flex-col gap-2">
              <Button className="rounded-full" size="lg" asChild>
                <Link href="/cart/identification">Tentar novamente</Link>
              </Button>
              <Button
                className="rounded-full"
                variant="outline"
                size="lg"
                asChild
              >
                <Link href="/">Voltar para a loja</Link>
              </Button>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
      <Footer />
    </>
  );
};

export default CheckoutErrorPage;
