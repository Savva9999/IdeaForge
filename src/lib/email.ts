import nodemailer from "nodemailer";

interface SendOtpEmailParams {
  to: string;
  otp: string;
  type: string;
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});


export async function sendOtpEmail({
  to,
  otp,
  type
}: SendOtpEmailParams) {
  const descriptions: Record<string, string> = {
    "change-email": "изменения адреса электронной почты",
    "email-verification": "подтверждения электронной почты",
    "forget-password": "сброса пароля",
    "sign-in": "входа в аккаунт"
  };

  const purpose = descriptions[type] ?? "подтверждения аккаунта";
  const isEmailChange = type === "change-email";

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: isEmailChange
      ? "Подтверждение смены почты — IdeaForge"
      : "Код подтверждения IdeaForge",

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 480px;
        margin: 0 auto;
        padding: 24px;
        color: #222034;
      ">
        <h1 style="color: #7655E8;">IdeaForge</h1>

        ${
          isEmailChange
            ? `
              <h2>Подтверждение смены почты</h2>
              <p>
                Ты запросил изменение адреса электронной почты
                в своём аккаунте IdeaForge.
              </p>
              <p>Введи этот код, чтобы подтвердить новый адрес:</p>
            `
            : `
              <p>Используй этот код для ${purpose}:</p>
            `
        }

        <div style="
          font-size: 32px;
          font-weight: bold;
          letter-spacing: 8px;
          padding: 20px;
          background: #f3f4f6;
          text-align: center;
          border-radius: 12px;
        ">
          ${otp}
        </div>

        <p>Код действителен в течение 5 минут.</p>

        ${
          isEmailChange
            ? `
              <p style="color: #b45309;">
                Если ты не запрашивал смену почты,
                не вводи этот код. Твой текущий адрес
                останется без изменений.
              </p>
            `
            : `
              <p style="color: #777;">
                Если ты не запрашивал этот код,
                просто проигнорируй письмо.
              </p>
            `
        }
      </div>
    `
  });

  console.log("Письмо успешно отправлено:", to);
}


interface SendVerificationEmailParams {
  to: string;
  url: string;
}

export async function sendVerificationEmail({
  to,
  url
}: SendVerificationEmailParams) {
  console.log("Вызвана отправка письма подтверждения:", to);
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: "Подтверждение регистрации — IdeaForge",

    text: `
      Добро пожаловать в IdeaForge!

      Для подтверждения электронной почты перейди по ссылке:
      ${url}

      Если ты не регистрировался на IdeaForge, проигнорируй это письмо.
    `,

    html: `
      <div style="
        font-family: Arial, sans-serif;
        max-width: 480px;
        margin: 0 auto;
        padding: 24px;
        color: #222034;
      ">
        <h1 style="color: #7655E8;">IdeaForge</h1>

        <h2>Добро пожаловать!</h2>

        <p style="line-height: 1.6;">
          Спасибо за регистрацию. Остался последний шаг —
          подтверди свой адрес электронной почты.
        </p>

        <div style="text-align: center; margin: 32px 0;">
          <a
            href="${url}"
            style="
              display: inline-block;
              padding: 14px 28px;
              background: #7655E8;
              color: #ffffff;
              text-decoration: none;
              border-radius: 10px;
              font-weight: bold;
            "
          >
            Подтвердить email
          </a>
        </div>

        <p style="font-size: 13px; color: #777;">
          Если ты не регистрировался на IdeaForge,
          просто проигнорируй это письмо.
        </p>
      </div>
    `
  });

  console.log("Письмо подтверждения отправлено:", to);
}