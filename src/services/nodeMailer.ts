import nodemailer from 'nodemailer';
import hbs from 'nodemailer-express-handlebars';
import { NodemailerExpressHandlebarsOptions } from 'nodemailer-express-handlebars';
import { AttachmentLike } from 'nodemailer/lib/mailer';
import { Readable } from 'nodemailer/lib/xoauth2';
import { Types } from 'mongoose';
import { Options } from 'nodemailer/lib/mailer';
import config from '../config/config';

type ExtendedOptions = Options & {
  template: string | Buffer | Readable | AttachmentLike | undefined;
  context: {
    name?: string | undefined;
    link?: string;
    otp?: string;
    orderId?: Types.ObjectId;
    price?: number;
    user?: string;
  };
};

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: config.NODE_MAILER_EMAIL,
    pass: config.NODE_MAILER_PASSWORD,
  },
});
const hbsOptions: NodemailerExpressHandlebarsOptions = {
  viewEngine: {
    defaultLayout: false,
  },
  viewPath: 'src/emailTemplates',
};

transporter.use('compile', hbs(hbsOptions));

export function sendEmail({
  email,
  subject,
  template,
  context,
  attachments,
}: {
  email: string;
  subject: string;
  template: string | Buffer | Readable | AttachmentLike | undefined;
  context: {
    name?: string | undefined;
    link?: string;
    otp?: string;
    orderId?: Types.ObjectId;
    price?: number;
    user?: string;
  };
  attachments?: [{ filename?: string; content?: Buffer }];
}) {
  const options: ExtendedOptions = {
    from: '"Medizen Team" <kkeshavkumar1209@gmail.com>',
    to: email,
    subject,
    template,
    context,
    attachments,
  };
  transporter.sendMail(options);
}
