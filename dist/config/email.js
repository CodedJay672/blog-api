import nodemailer from "nodemailer";
import { config } from "./index.js";
const transporter = nodemailer.createTransport({
    host: "smtp.zoho.com",
    port: 587,
    secure: false,
    auth: {
        user: config.smtpUser,
        pass: config.smtpPassword,
    },
});
export { transporter };
