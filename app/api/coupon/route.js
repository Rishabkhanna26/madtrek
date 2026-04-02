import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { coupon_code } = await req.json();

    if (!coupon_code) {
      return NextResponse.json(
        { success: false, message: "Coupon code is required" },
        { status: 400 }
      );
    }

    const wpUrl = `${process.env.API_URL}/madtrek/v1/apply-coupon`;

    // Send POST JSON data to WordPress
    const response = await fetch(wpUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ coupon_code }),
    });

    const coupons = await response.json();
    return NextResponse.json(coupons, { status: response.status });
    
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}