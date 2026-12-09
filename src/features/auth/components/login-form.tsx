"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { BookUser, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeControls } from "@/components/layout/theme-controls";
import { loginAction } from "../actions/auth.actions";
import { loginSchema, type LoginFormValues } from "../schemas/login.schema";

export function LoginForm() {
  const router = useRouter();
  const t = useTranslations("auth");
  const tApp = useTranslations("app");
  const tRoot = useTranslations();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    const result = await loginAction(values);

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, messageKey] of Object.entries(result.fieldErrors)) {
          setError(field as keyof LoginFormValues, {
            type: "server",
            message: messageKey,
          });
        }
      }
      toast.error(tRoot(result.error));
      return;
    }

    toast.success(t("loginSuccess"));
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex h-15 items-center justify-end gap-1.5 px-4 lg:px-8">
        <LanguageSwitcher />
        <ThemeControls />
      </header>

      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-3 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <BookUser className="size-6" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-xl">{tApp("name")}</CardTitle>
              <CardDescription>{t("subtitle")}</CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="login-email">{t("email")}</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 start-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-email"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    placeholder="admin@personal-crm.local"
                    aria-invalid={Boolean(errors.email)}
                    disabled={isSubmitting}
                    className="ps-8"
                    {...register("email")}
                  />
                </div>
                {errors.email?.message ? (
                  <p className="text-xs text-destructive">{tRoot(errors.email.message)}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-password">{t("password")}</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 start-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-password"
                    type="password"
                    dir="ltr"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    aria-invalid={Boolean(errors.password)}
                    disabled={isSubmitting}
                    className="ps-8"
                    {...register("password")}
                  />
                </div>
                {errors.password?.message ? (
                  <p className="text-xs text-destructive">
                    {tRoot(errors.password.message)}
                  </p>
                ) : null}
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
                {isSubmitting ? t("signingIn") : t("signIn")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
