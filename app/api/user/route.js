import db from '../../../lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    let userId = searchParams.get('id');
    // If not provided, try to get from cookie (session)
    if (!userId) {
        const cookieHeader = request.headers.get('cookie') || '';
        const match = cookieHeader.match(/user_id=([^;]+)/);
        if (match && match[1]) {
            userId = match[1];
        }
    }
    if (!userId) {
        return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }
    try {
        const prefix = process.env.WP_TABLE_PREFIX || 'wp_';
        // WordPress user columns: user_login, user_nicename, user_email, display_name
        const user = await db.query(
            `SELECT user_login, user_nicename, display_name, user_email FROM \`${prefix}users\` WHERE ID = ? LIMIT 1`,
            [userId]
        );
        if (!user || user.length === 0) {
            console.error('User not found for id:', userId);
            return NextResponse.json({ error: 'User not found', userId }, { status: 404 });
        }
        const userObj = user[0];

        // Try to also fetch common billing-related usermeta (if any) so the frontend can
        // fall back to user-saved billing details when order-level billing is missing.
        try {
            const metaKeys = [
                'billing_first_name',
                'billing_last_name',
                'billing_email',
                'billing_phone',
                'billing_address_1',
                'billing_address_2',
                'billing_city',
                'billing_postcode',
                'billing_country',
                'billing_state'
            ];

            const placeholders = metaKeys.map(() => '?').join(',');
            const metaRows = await db.query(
                `SELECT meta_key, meta_value FROM \`${prefix}usermeta\` WHERE user_id = ? AND meta_key IN (${placeholders})`,
                [userId, ...metaKeys]
            );

            if (metaRows && metaRows.length) {
                userObj.meta = {};
                for (const row of metaRows) {
                    userObj.meta[row.meta_key] = row.meta_value;
                    // also expose common keys at top-level for backwards compatibility
                    userObj[row.meta_key] = row.meta_value;
                }
            }
        } catch (metaErr) {
            // Non-fatal: if meta fetch fails, still return user basic info
            console.error('Failed to fetch user meta for user:', userId, metaErr?.message || metaErr);
        }

        return NextResponse.json(userObj);
    } catch (err) {
        console.error('DB ERROR:', err);
        return NextResponse.json({ error: 'Database error', details: err.message, stack: err.stack }, { status: 500 });
    }
}

export async function PUT(request) {
    try {
        const body = await request.json();
        let { id, user_login, display_name, user_nicename, user_email } = body;
        // If no id, try to get from cookie (session)
        if (!id) {
            const cookieHeader = request.headers.get('cookie') || '';
            const match = cookieHeader.match(/user_id=([^;]+)/);
            if (match && match[1]) {
                id = match[1];
            }
        }
        if (!id || !user_login || !display_name || !user_nicename || !user_email) {
            return NextResponse.json({ error: 'All fields required' }, { status: 400 });
        }
        const prefix = process.env.WP_TABLE_PREFIX || 'wp_';
        // Update user details in WordPress users table
        const result = await db.query(
            `UPDATE \`${prefix}users\` SET user_login = ?, display_name = ?, user_nicename = ?, user_email = ? WHERE ID = ?`,
            [user_login, display_name, user_nicename, user_email, id]
        );
        if (result.affectedRows === 0) {
            return NextResponse.json({ error: 'User not found or not updated' }, { status: 404 });
        }
        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('PUT /api/user error:', err);
        return NextResponse.json({ error: 'Database error', details: err.message }, { status: 500 });
    }
}

// export async function POST(request) {
//     // For password change
//     const body = await request.json();
//     let { id, currentPassword, newPassword, confirmPassword } = body;
//     // If no id, try to get from cookie (session)
//     if (!id) {
//         const cookieHeader = request.headers.get('cookie') || '';
//         const match = cookieHeader.match(/user_id=([^;]+)/);
//         if (match && match[1]) {
//             id = match[1];
//         }
//     }
//     if (!id || !currentPassword || !newPassword || !confirmPassword) {
//         return NextResponse.json({ error: 'All fields required' }, { status: 400 });
//     }
//     if (newPassword !== confirmPassword) {
//         return NextResponse.json({ error: 'New passwords do not match' }, { status: 400 });
//     }
//     try {
//         const prefix = process.env.WP_TABLE_PREFIX || 'wp_';
//         // Get user hash from WordPress user_pass column
//         const user = await db.query(
//             `SELECT user_pass FROM \`${prefix}users\` WHERE ID = ? LIMIT 1`,
//             [id]
//         );
//         if (!user || user.length === 0) {
//             console.error('User not found for id:', id);
//             return NextResponse.json({ error: 'User not found', id }, { status: 404 });
//         }
//         const bcrypt = require('bcryptjs');
//         const valid = await bcrypt.compare(currentPassword, user[0].user_pass);
//         if (!valid) {
//             console.error('Current password incorrect for id:', id);
//             return NextResponse.json({ error: 'Current password incorrect', id }, { status: 401 });
//         }
//         const newHash = await bcrypt.hash(newPassword, 10);
//         await db.query(
//             `UPDATE \`${prefix}users\` SET user_pass = ? WHERE ID = ?`,
//             [newHash, id]
//         );
//         return NextResponse.json({ success: true });
//     } catch (err) {
//         console.error('DB ERROR:', err);
//         return NextResponse.json({ error: 'Database error', details: err.message, stack: err.stack }, { status: 500 });
//     }
// }


export async function POST(request) {
    const body = await request.json();
    const { id, currentPassword, newPassword, confirmPassword } = body;
    try {

        const wpResponse = await fetch(`${process.env.API_URL}/madtrek/v1/change-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': 'dfhsh_8435*+-jflfo',
            },
            body: JSON.stringify({
                id,
                current_password: currentPassword,
                new_password: newPassword,
                confirm_password: confirmPassword,
            }),
        });

        const data = await wpResponse.json();

        if (!wpResponse.ok) {
            return NextResponse.json({ error: data.message || data.code }, { status: wpResponse.status });
        }

        return NextResponse.json({ success: true, message: data.message });
    } catch (err) {
        console.error('Fetch failed:', err);
        return NextResponse.json({ error: 'Fetch failed', details: err.message }, { status: 500 });
    }
}

