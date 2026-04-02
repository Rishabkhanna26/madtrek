// app/api/razorpay/route.js

import Razorpay from 'razorpay';

export async function POST(req) {
  const body = await req.json();
  const instance = new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  const options = {
    amount: Math.round(body.amount * 100),
    currency: "INR",
    receipt: `receipt_${Math.floor(Math.random() * 10000)}`,
  };

  try {
    const order = await instance.orders.create(options);
    return new Response(JSON.stringify(order), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
