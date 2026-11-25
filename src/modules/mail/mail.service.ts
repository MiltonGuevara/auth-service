import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT),
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASSWORD,
    },
  });

  async sendVerificationEmail(email: string, token: string) {
    const verificationUrl = `http://localhost:3001/auth/verify-email?token=${token}`;

    await this.transporter.sendMail({
      from: '"Auth Service" <no-reply@authservice.com>',
      to: email,
      subject: 'Confirma tu cuenta y organización',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>¡Bienvenido a la plataforma!</h2>
          <p>Has sido registrado con éxito. Por favor, haz clic en el siguiente botón para verificar tu correo electrónico y activar tu cuenta:</p>
          <a href="${verificationUrl}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">Verificar Correo</a>
          <p>O si lo prefieres, puedes copiar y pegar el siguiente enlace en tu navegador:</p>
          <p><a href="${verificationUrl}">${verificationUrl}</a></p>
          <p>Si tú no solicitaste este registro, puedes ignorar este mensaje.</p>
        </div>
      `,
    });
  }
}