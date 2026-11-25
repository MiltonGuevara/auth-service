import { Module } from '@nestjs/common';
import { MailService } from './mail.service.js';


@Module({
  providers: [MailService],
  exports: [MailService], // Muy importante exportarlo para usarlo en otros módulos
})
export class MailModule {}