"use client";

import React from 'react'

export default function LogoutButton() {
  function handleLogout() {
    // Remove user_id cookie by setting expiry in the past
    document.cookie = 'user_id=; Path=/; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    // notify navbar and other components
    window.dispatchEvent(new Event('authChanged'));
    // redirect without useRouter
    window.location.href = '/log-in';
  }

  return (
    <button onClick={handleLogout} className="auth-logout-btn">
      Logout
    </button>
  )
}
