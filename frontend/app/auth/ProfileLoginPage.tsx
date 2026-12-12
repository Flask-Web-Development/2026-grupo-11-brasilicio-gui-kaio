"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import AuthButton from "@/components/auth/AuthButton";
import AuthError from "@/components/auth/AuthError";
import AuthField from "@/components/auth/AuthField";
import AuthLayout from "@/components/auth/AuthLayout";
import PasswordField from "@/components/auth/PasswordField";

import { useLoginForm } from "@/hooks/useLoginForm";

import { loginTraditional } from "@/lib/api/endpoints/auth";

const SUAP_ERROR =
  "Não foi possível entrar pelo SUAP agora. Tente novamente em alguns instantes.";

export default function ProfileLoginPage({
  suapError = false,
}: {
  suapError?: boolean;
}) {
  const router = useRouter();
  const form = useLoginForm(
    loginTraditional,
    "Não foi possível entrar. Verifique sua matrícula e senha.",
    suapError ? SUAP_ERROR : "",
  );

  // tira o ?erro=suap da barra de endereço (o aviso já está na tela)
  useEffect(() => {
    if (suapError) window.history.replaceState(null, "", "/auth");
  }, [suapError]);

  return (
    <AuthLayout
      hero={
        <>
          <h1 className="font-serif text-4xl font-bold text-white">
            Login de Usuário
          </h1>
          <div className="h-1 w-70 bg-[#E0A53C]" />
          <p className="mt-4 text-base leading-relaxed text-[#cfe3da]">
            Faça login para acompanhar suas solicitações na Ouvidoria <br /> e
            se manter conectado com o campus do IFPAR.
          </p>
        </>
      }
      title="Login de Usuário"
      description="Use as credenciais matrícula e senha, ou faça login diretamente via SUAP."
      contentClassName="py-3"
    >
      <form onSubmit={form.submit} className="mt-4 flex flex-col gap-5">
        <AuthField
          id="username"
          label="Matrícula"
          placeholder="Digite sua matrícula"
          autoComplete="username"
          value={form.username}
          onChange={form.setUsername}
        />
        <PasswordField value={form.password} onChange={form.setPassword} />
        {form.error && <AuthError message={form.error} />}
        <AuthButton type="submit" loading={form.loading}>
          Entrar
        </AuthButton>
        <AuthButton
          variant="secondary"
          disabled={form.loading}
          onClick={() => router.push("/auth/suap")}
        >
          Entrar via SUAP
        </AuthButton>
      </form>
    </AuthLayout>
  );
}
