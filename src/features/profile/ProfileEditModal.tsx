"use client";

import { useRef, useState } from "react";
import {
  Camera,
  Save,
  UserRound,
  X,
  Mail,
  LockKeyhole,
  ShieldCheck,
  Eye,
  EyeOff
} from "lucide-react";

import type { UserProfile } from "@/types/user";
import { updateUserProfile } from "@/features/profile/profile-storage";
import { authClient } from "@/lib/auth-client";

interface ProfileEditModalProps {
  profile: UserProfile;
  userId: string;
  currentEmail: string;
  onClose: () => void;
}

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

export function ProfileEditModal({
  profile,
  userId,
  currentEmail,
  onClose
}: ProfileEditModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(profile.fullName);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [newEmail, setNewEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [emailSent, setEmailSent] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [error, setError] = useState("");
  const [securityMessage, setSecurityMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [securityLoading, setSecurityLoading] = useState(false);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Выбери изображение JPG, PNG или WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_AVATAR_SIZE) {
      setError("Размер изображения не должен превышать 2 МБ.");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setAvatar(URL.createObjectURL(file));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSaving) return;

    const trimmedName = fullName.trim();

    if (!trimmedName) {
      setError("Укажи своё имя.");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      let updatedAvatar = avatar;

      if (selectedFile) {
        const formData = new FormData();
        formData.append("avatar", selectedFile);

        const response = await fetch("/api/profile/avatar", {
          method: "POST",
          body: formData
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Не удалось загрузить аватар");
        }

        updatedAvatar = result.image;
      }

      const { error: updateError } = await authClient.updateUser({
        name: trimmedName,
        ...(selectedFile ? { image: updatedAvatar } : {})
      });

      if (updateError) {
        throw new Error(updateError.message || "Не удалось обновить аккаунт");
      }

      updateUserProfile(userId, {
        fullName: trimmedName,
        avatar: updatedAvatar
      });

      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Произошла ошибка при сохранении"
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function sendEmailCode() {
    setError("");
    setSecurityMessage("");

    const trimmedEmail = newEmail.trim();

    if (!trimmedEmail || trimmedEmail === currentEmail) {
      setError("Введите новый адрес электронной почты");
      return;
    }

    setSecurityLoading(true);

    try {
      const result = await authClient.emailOtp.requestEmailChange({
        newEmail: trimmedEmail
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      setNewEmail(trimmedEmail);
      setEmailSent(true);
      setSecurityMessage("Код подтверждения отправлен на новую почту");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось отправить код");
    } finally {
      setSecurityLoading(false);
    }
  }

  async function verifyEmailCode() {
    setError("");
    setSecurityMessage("");

    if (emailOtp.length !== 6) {
      setError("Введите шестизначный код из письма");
      return;
    }

    setSecurityLoading(true);

    try {
      const result = await authClient.emailOtp.changeEmail({
        newEmail,
        otp: emailOtp
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      setSecurityMessage("Почта успешно изменена");
      setNewEmail("");
      setEmailOtp("");
      setEmailSent(false);

      window.location.reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось подтвердить почту"
      );
    } finally {
      setSecurityLoading(false);
    }
  }

  async function changePassword() {
    setError("");
    setSecurityMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Заполните все поля пароля");
      return;
    }

    if (newPassword.length < 8) {
      setError("Новый пароль должен содержать минимум 8 символов");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Новые пароли не совпадают");
      return;
    }

    setSecurityLoading(true);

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

      setSecurityMessage("Пароль успешно изменён");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось изменить пароль"
      );
    } finally {
      setSecurityLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-100";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-gray-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSaving &&
          !securityLoading
        ) {
          onClose();
        }
      }}
    >
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Редактирование профиля
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Измени фотографию, имя и настройки безопасности
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving || securityLoading}
            className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
            aria-label="Закрыть"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[75vh] space-y-7 overflow-y-auto p-6">
            <section className="space-y-6">
              <div>
                <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Camera size={16} />
                  Фотография профиля
                </label>

                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-100">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="Предпросмотр аватара"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound size={30} className="text-violet-500" />
                    )}
                  </div>

                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                    >
                      Выбрать фотографию
                    </button>

                    <p className="mt-2 text-xs text-gray-400">
                      JPG, PNG или WebP. Максимум 2 МБ.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <UserRound size={16} />
                  Имя и фамилия
                </label>

                <input
                  type="text"
                  required
                  maxLength={60}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Твоё имя"
                  className={inputClass}
                />
              </div>
            </section>

            <div className="border-t border-gray-100 pt-6">
              <div className="mb-5">
                <div className="mb-2 flex items-center gap-2">
                  <ShieldCheck className="text-violet-600" size={20} />
                  <h3 className="font-bold text-gray-900">
                    Безопасность аккаунта
                  </h3>
                </div>
                <p className="text-sm text-gray-500">
                  Управление почтой и паролем для входа
                </p>
              </div>

              {securityMessage && (
                <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {securityMessage}
                </p>
              )}

              {error && (
                <p className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </p>
              )}

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Mail className="text-violet-600" size={18} />
                  <h4 className="font-semibold text-gray-900">
                    Электронная почта
                  </h4>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-gray-500">
                    Текущая почта
                  </label>
                  <input
                    value={currentEmail}
                    readOnly
                    className={`${inputClass} bg-gray-100 text-gray-500`}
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
                    disabled={emailSent || securityLoading}
                    className={inputClass}
                  />
                </div>

                {!emailSent ? (
                  <button
                    type="button"
                    onClick={sendEmailCode}
                    disabled={securityLoading}
                    className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                  >
                    {securityLoading ? "Отправка..." : "Отправить код"}
                  </button>
                ) : (
                  <div className="space-y-3">
                    <input
                      value={emailOtp}
                      onChange={(event) =>
                        setEmailOtp(
                          event.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      placeholder="Введите 6-значный код"
                      inputMode="numeric"
                      maxLength={6}
                      className={inputClass}
                    />

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={verifyEmailCode}
                        disabled={securityLoading || emailOtp.length !== 6}
                        className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                      >
                        {securityLoading ? "Проверка..." : "Подтвердить почту"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEmailSent(false);
                          setEmailOtp("");
                          setError("");
                          setSecurityMessage("");
                        }}
                        disabled={securityLoading}
                        className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                      >
                        Изменить адрес
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-7 space-y-4 border-t border-gray-100 pt-6">
                <div className="flex items-center gap-2">
                  <LockKeyhole className="text-violet-600" size={18} />
                  <h4 className="font-semibold text-gray-900">
                    Изменение пароля
                  </h4>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-gray-500">
                    Текущий пароль
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={currentPassword}
                      onChange={(event) =>
                        setCurrentPassword(event.target.value)
                      }
                      className={`${inputClass} pr-12`}
                      placeholder="Текущий пароль"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showCurrentPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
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
                      placeholder="Минимум 8 символов"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showNewPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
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
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    className={inputClass}
                    placeholder="Повторите новый пароль"
                  />
                </div>

                <button
                  type="button"
                  onClick={changePassword}
                  disabled={securityLoading}
                  className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                >
                  {securityLoading ? "Сохранение..." : "Изменить пароль"}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50/70 px-6 py-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving || securityLoading}
              className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
            >
              Отмена
            </button>

            <button
              type="submit"
              disabled={isSaving || securityLoading}
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {isSaving ? "Сохранение..." : "Сохранить изменения"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}