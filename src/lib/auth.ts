import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { emailOTP } from "better-auth/plugins";

import { prisma } from "@/lib/prisma";
import {
  sendOtpEmail,
  sendVerificationEmail as sendVerificationEmailMessage
} from "@/lib/email";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql"
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    requireEmailVerification: true
  },

  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,

    async sendVerificationEmail({ user, url }) {
      await sendVerificationEmailMessage({
        to: user.email,
        url
      });
    }
  },

  rateLimit: {
    enabled: true,
    storage: "database",
    modelName: "rateLimit",
    window: 60,
    max: 60,

    customRules: {
      "/sign-in/email": {
        window: 60,
        max: 5
      },

      "/sign-up/email": {
        window: 60,
        max: 3
      },

      "/email-otp/send-verification-otp": {
        window: 60,
        max: 3
      },

      "/email-otp/check-verification-otp": {
        window: 60,
        max: 10
      },

      "/email-otp/verify-email": {
        window: 60,
        max: 5
      },

      "/email-otp/request-password-reset": {
        window: 60,
        max: 3
      },

      "/email-otp/request-email-change": {
        window: 60,
        max: 3
      },

      "/email-otp/change-email": {
        window: 60,
        max: 5
      }
    }
  },


  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 5,
      disableSignUp: true,
      storeOTP: "hashed",

      changeEmail: {
        enabled: true,
        verifyCurrentEmail: false
      },

      async sendVerificationOTP({ email, otp, type }) {
        await sendOtpEmail({
          to: email,
          otp,
          type
        });
      }
    })
  ]
});