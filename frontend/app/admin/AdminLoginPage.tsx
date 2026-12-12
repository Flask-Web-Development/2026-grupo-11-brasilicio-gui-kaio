"use client";

import AuthButton from "@/components/auth/AuthButton";
import AuthError from "@/components/auth/AuthError";
import AuthField from "@/components/auth/AuthField";
import AuthLayout from "@/components/auth/AuthLayout";
import PasswordField from "@/components/auth/PasswordField";

import { useLoginForm } from "@/hooks/useLoginForm";

import { loginAdminMaster } from "@/lib/api/endpoints/auth";

export default function AdminLogin() {
  const form = useLoginForm(
    loginAdminMaster,
    "Não foi possível entrar. Verifique seu nome de usuário e senha.",
  );

  return (
    <AuthLayout
      hero={
        <>
          <hr className="mb-5 w-[80%] place-self-center" />
          <p className="mb-4 inline-flex w-max items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-[#cfe3da]">
            Acesso restrito à equipe do campus
          </p>
          <h1 className="font-serif text-4xl font-bold text-white">
            Painel administrativo do blog
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#cfe3da]">
            Publique posts, gerencie o mural de projetos e mantenha a comunidade
            do campus Parnamirim atualizada.
          </p>
          <hr className="mt-5 w-[80%] place-self-center" />
        </>
      }
      eyebrow="Acesso restrito para administradores"
      title="Entrar no painel"
      description="Use as credenciais fornecidas pela coordenação do campus."
    >
      <form onSubmit={form.submit} className="mt-8 flex flex-col gap-5">
        <AuthField
          id="username"
          label="Usuário"
          placeholder="Digite seu usuário"
          autoComplete="username"
          value={form.username}
          onChange={form.setUsername}
        />
        <PasswordField value={form.password} onChange={form.setPassword} />
        {form.error && <AuthError message={form.error} />}
        <AuthButton type="submit" loading={form.loading}>
          Entrar
        </AuthButton>
      </form>
    </AuthLayout>
  );
}
