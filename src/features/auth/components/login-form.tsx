"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import {
  Activity,
  BookUser,
  CheckSquare,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeControls } from "@/components/layout/theme-controls";
import { loginAction } from "../actions/auth.actions";
import { loginSchema, type LoginFormValues } from "../schemas/login.schema";

export function LoginForm() {
  const router = useRouter();
  const t = useTranslations("auth");
  const tApp = useTranslations("app");
  const tRoot = useTranslations();
  const [showPassword, setShowPassword] = React.useState(false);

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

  const highlights = [
    {
      icon: Users,
      title: t("highlights.contactsTitle"),
      description: t("highlights.contactsDescription"),
    },
    {
      icon: Activity,
      title: t("highlights.activitiesTitle"),
      description: t("highlights.activitiesDescription"),
    },
    {
      icon: CheckSquare,
      title: t("highlights.tasksTitle"),
      description: t("highlights.tasksDescription"),
    },
  ];

  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      {/* Brand Showcase Panel (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-e border-border bg-sidebar p-10 text-foreground lg:flex xl:p-14">
        {/* Subtle monochrome dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(currentColor 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <BookUser className="size-5" />
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight">{tApp("name")}</p>
            <p className="text-xs text-muted-foreground">{tApp("tagline")}</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-8">
          <div className="space-y-3">
            <h1 className="text-3xl font-semibold leading-tight tracking-tight text-foreground">
              {t("heroTitle")}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("heroDescription")}
            </p>
          </div>

          <div className="space-y-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground shadow-2xs">
                    <Icon className="size-4" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">{item.title}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0" />
          <span>{t("securityNote")}</span>
        </div>
      </aside>

      {/* Form Panel */}
      <div className="flex flex-col">
        <header className="flex h-16 items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-2.5 lg:invisible">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookUser className="size-4" />
            </div>
            <span className="text-sm font-semibold">{tApp("name")}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <LanguageSwitcher />
            <ThemeControls />
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-sm space-y-7">
            <div className="space-y-2 text-start">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                {t("welcomeTitle")}
              </h2>
              <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="login-email">{t("email")}</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-email"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    autoFocus
                    placeholder="name@example.com"
                    aria-invalid={Boolean(errors.email)}
                    disabled={isSubmitting}
                    className="h-10 ps-9"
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
                  <Lock className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    dir="ltr"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    aria-invalid={Boolean(errors.password)}
                    disabled={isSubmitting}
                    className="h-10 ps-9 pe-10"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    disabled={isSubmitting}
                    aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 end-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                {errors.password?.message ? (
                  <p className="text-xs text-destructive">
                    {tRoot(errors.password.message)}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-2 h-10 w-full font-medium"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
                {isSubmitting ? t("signingIn") : t("signIn")}
              </Button>
            </form>

            <div className="space-y-4 pt-2 lg:hidden">
              <Separator />
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-3.5 shrink-0" />
                <span>{t("securityNote")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
