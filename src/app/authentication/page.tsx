import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Authentication = () => {
  return (
      <div className="flex w-full flex-col gap-6 p-5">
        <Tabs defaultValue="sign-in">
          <TabsList>
            <TabsTrigger value="sign-in">Entrar</TabsTrigger>
            <TabsTrigger value="sign-up">Criar conta</TabsTrigger>
          </TabsList>
          <TabsContent value="sign-in" className="w-full">

              <Card>
                <CardHeader>
                  <CardTitle>Entrar</CardTitle>
                  <CardDescription>
                    Faça login para continuar.
                  </CardDescription>
                </CardHeader>

          <CardContent className="grid gap-6"> 
            <div className="grid gap-6">
              <Label htmlFor="email">email</Label>
              <Input id="email" type="email" placeholder="digite seu email" />
            </div>
            <div className="grid gap-6">
              <Label htmlFor="password">senha</Label>
              <Input id="password" type="password" placeholder="digite sua senha" />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit">Entrar</Button>
          </CardFooter>
        </Card>
      </TabsContent>
       <TabsContent value="sign-up" className="w-full">
        <Card>
          <CardHeader>
            <CardTitle>Criar conta</CardTitle>
            <CardDescription>
              Crie uma conta para continuar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6">
              <Label htmlFor="name">name</Label>
              <Input id="name" type="text" placeholder="Seu nome" required />
            </div>
            <div className="grid gap-6">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="digite o seu email" required />
            </div>
            <div className="grid gap-6">
              <Label htmlFor="password">senha</Label>
              <Input id="password" type="password" placeholder="digite sua senha" required />
            </div>
            <div className="grid gap-6">
              <Label htmlFor="confirm-password">Confirmar senha</Label>
              <Input id="confirm-password" type="password" placeholder="digite sua senha novamente" required />
            </div>    
          </CardContent>
          <CardContent>
            <CardFooter>
              <Button type="submit">Criar conta</Button>
            </CardFooter>
          </CardContent>
        </Card>
        </TabsContent>
        </Tabs>
      </div>
  );
};

export default Authentication;