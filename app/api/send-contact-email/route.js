import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    const body = await req.json();

    // Build email HTML body
    const html = `
      <h2>New Contact Form Submission</h2>
      <p><strong>Name:</strong> ${body.name}</p>
      <p><strong>Email:</strong> ${body.email}</p>
      <p><strong>Trek:</strong> ${body.trek}</p>
      <p><strong>Type:</strong> ${body.type}</p>
      <p><strong>Phone:</strong> ${body.phone}</p>
      <p><strong>Date:</strong> ${body.date}</p>
      <p><strong>Message:</strong><br>${body.message}</p>
    `;

    let transporter;
    let previewUrl = null;

    // If real credentials are provided, use Gmail SMTP (or configured SMTP)
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    } else {
      // Fallback for development/testing: create a test account (Ethereal)
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER ? `MadTrek Contact Form <${process.env.EMAIL_USER}>` : `MadTrek Contact Form <${"no-reply@madtrek.local"}>`,
      to: process.env.EMAIL_USER || (process.env.DEV_MAIL_TO || "devnull@localhost"),
      subject: "New Contact Form Submission",
      html,
    });

    // If using Ethereal, get the preview URL
    try {
      previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) console.info("Ethereal preview URL:", previewUrl);
    } catch (e) {
      // ignore
    }

    return Response.json({ success: true, previewUrl });
  } catch (error) {
    console.error("Email error:", error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
