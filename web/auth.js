/**
 * Supabase Auth Guard
 * Include this script on any page that requires admin login.
 * Redirects to index.html (which has the login form) if not authenticated.
 * Adds a logout button to the navigation.
 */

const SUPABASE_URL = 'https://xqakwpuecrbzpvskiafd.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhxYWt3cHVlY3JienB2c2tpYWZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyMTg4MjEsImV4cCI6MjA4Njc5NDgyMX0.kaLcRdUHwgpteKfiUr7PD3h9f7yn2xAF9d2xMKck3q8';

let _supabaseClient = null;

function getSupabase() {
    if (!_supabaseClient) {
        _supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    }
    return _supabaseClient;
}

// Check if email is in the admins table
async function checkAdminEmail(email) {
    try {
        const sb = getSupabase();
        const { data, error } = await sb
            .from('admins')
            .select('email')
            .eq('email', email)
            .limit(1);
        if (error) { console.error('Admin check error:', error); return false; }
        return data && data.length > 0;
    } catch (e) {
        console.error('Admin check failed:', e);
        return false;
    }
}

// Auth check — runs immediately
(async function authGuard() {
    const sb = getSupabase();
    const { data: { session } } = await sb.auth.getSession();

    if (!session) {
        // Not logged in — redirect to index.html (which has the login form)
        window.location.href = 'index.html';
        return;
    }

    // Verify admin status
    const isAdmin = await checkAdminEmail(session.user.email);
    if (!isAdmin) {
        await sb.auth.signOut();
        window.location.href = 'index.html';
        return;
    }

    // User is logged in and is admin — show the page
    document.body.style.visibility = 'visible';
    addLogoutButton(session.user.email);
})();

// Hide page until auth check completes (prevent flash of content)
document.body.style.visibility = 'hidden';

function addLogoutButton(email) {
    const nav = document.querySelector('nav, .top-nav');
    if (!nav) return;
    if (document.getElementById('logoutBtn')) return;

    const userSection = document.createElement('div');
    userSection.style.cssText = 'display:flex;align-items:center;gap:10px;';
    userSection.innerHTML = `
        <span style="color:#6a7b95;font-size:0.8rem;">👤 ${email}</span>
        <button id="logoutBtn" style="
            background: rgba(255,68,102,0.15);
            border: 1px solid rgba(255,68,102,0.3);
            color: #ff4466;
            padding: 6px 14px;
            border-radius: 8px;
            font-size: 0.8rem;
            font-weight: 600;
            cursor: pointer;
            font-family: inherit;
            transition: all 0.3s;
        ">Logout</button>
    `;

    nav.appendChild(userSection);

    document.getElementById('logoutBtn').addEventListener('click', async () => {
        await getSupabase().auth.signOut();
        window.location.href = 'index.html';
    });
}
