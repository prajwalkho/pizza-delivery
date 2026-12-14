import nodemailer from 'nodemailer';
let transporter;
if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) transporter = nodemailer.createTransport({ host: process.env.EMAIL_HOST, port: Number(process.env.EMAIL_PORT || 587), secure: Number(process.env.EMAIL_PORT) === 465, auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD } });
export async function sendEmail(to, subject, html) { if (!transporter) return false; await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, html }); return true; }
