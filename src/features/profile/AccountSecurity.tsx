"use client";

import { useState } from "react";
import {
  Mail,
  LockKeyhole,
  ShieldCheck,
  Eye,
  EyeOff
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

export function AccountSecurity({
  currentEmail
}: {
  currentEmail: string;
}) {
  const [newEmail, setNewEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [emailStage, setEmailStage] = useState<"current" | "new">("current");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const sendEmailCode = async () => {
    setError("");
    setMessage("");

    const normalizedEmail = newEmail.trim().toLowerCase();

    if (!normalizedEmail || normalizedEmail === currentEmail.toLowerCase()) {
      setError("Введите новый адрес электронной почты");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.emailOtp.requestEmailChange({
        newEmail: normalizedEmail
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      setEmailStage("new");
      setEmailSent(true);
      setMessage("Код подтверждения отправлен на новую почту");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось отправить код"
      );
    } finally {
      setLoading(false);
    }
  };

  const verifyEmailCode = async () => {
    setError("");
    setMessage("");

    const otp = emailOtp.trim();

    if (otp.length !== 6) {
      setError("Введите шестизначный код");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.emailOtp.changeEmail({
        newEmail: newEmail.trim().toLowerCase(),
        otp
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      setMessage("Почта успешно изменена");

      setNewEmail("");
      setEmailOtp("");
      setEmailSent(false);
      setEmailStage("current");

      window.location.reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось подтвердить почту"
      );
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async () => {
    setError("");
    setMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Заполните все поля пароля");
      return;
    }

    if (newPassword.length < 12) {
      setError("Новый пароль должен содержать минимум 12 символов");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Новые пароли не совпадают");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage("Пароль успешно изменён");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось изменить пароль"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-400";

  return (
    <section className="surface-card space-y-7 p-6">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <ShieldCheck className="text-violet-600" size={20} />
          <h2 className="text-xl font-bold text-gray-900">
            Безопасность аккаунта
          </h2>
        </div>
        <p className="text-sm text-gray-500">
          Управление почтой и паролем для входа в IdeaForge
        </p>
      </div>

      {message && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Mail className="text-violet-600" size={19} />
          <h3 className="font-bold text-gray-900">Электронная почта</h3>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-gray-500">
            Текущая почта
          </label>
          <input
            value={currentEmail}
            readOnly
            className={`${inputClass} bg-gray-50 text-gray-500`}
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-gray-500">
            Новый адрес
          </label>
          <input
            type="email"
            value={newEmail}
            onChange={(event) => setNewEmail(event.target.value)}
            placeholder="new@example.com"
            disabled={emailSent || loading}
            className={inputClass}
          />
        </div>

        {!emailSent ? (
          <button
            type="button"
            onClick={sendEmailCode}
            disabled={loading}
            className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
          >
            {loading ? "Отправка..." : "Отправить код"}
          </button>
        ) : (
          <div className="space-y-3">
            <input
              value={emailOtp}
              onChange={(event) =>
                setEmailOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder={
                emailStage === "current"
                  ? "Код из текущей почты"
                  : "Код из новой почты"
              }
              inputMode="numeric"
              maxLength={6}
              className={inputClass}
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={verifyEmailCode}
                disabled={loading || emailOtp.length !== 6}
                className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
              >
                {loading
                  ? "Проверка..."
                  : emailStage === "current"
                    ? "Подтвердить старую почту"
                    : "Подтвердить новую почту"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEmailSent(false);
                  setEmailOtp("");
                  setEmailStage("current");
                  setError("");
                  setMessage("");
                }}
                disabled={loading}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Изменить адрес
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-100 pt-6">
        <div className="mb-4 flex items-center gap-2">
          <LockKeyhole className="text-violet-600" size={19} />
          <h3 className="font-bold text-gray-900">Изменение пароля</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-500">
              Текущий пароль
            </label>
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className={`${inputClass} pr-12`}
                placeholder="Текущий пароль"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-500">
              Новый пароль
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className={`${inputClass} pr-12`}
                placeholder="Минимум 12 символов"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-gray-500">
              Повтор нового пароля
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={inputClass}
              placeholder="Повторите новый пароль"
            />
          </div>

          <button
            type="button"
            onClick={changePassword}
            disabled={loading}
            className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
          >
            {loading ? "Сохранение..." : "Изменить пароль"}
          </button>
        </div>
      </div>
    </section>
  );
}