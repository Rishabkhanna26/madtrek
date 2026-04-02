This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://local:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
<<<<<<< HEAD

## Email (contact form)

This project uses Nodemailer to send contact form messages from `POST /api/send-contact-email`.

- In production, set the following environment variables (e.g. in Vercel or your env file):

```
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_gmail_app_password_or_smtp_pass
```

- For local development, if `EMAIL_USER`/`EMAIL_PASS` are not set, the API will create an Ethereal test account and return a `previewUrl` in the response so you can view the message in the Ethereal web UI.

Remember to restart the dev server after setting env vars.
=======
>>>>>>> b8e2c8dc38d7bee1514fc28e4409c87732b60a9f
