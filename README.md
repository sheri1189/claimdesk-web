# ClaimDesk Web

Next.js 16 · landing page + `/app` workspace + `/admin` panel. Mobile app wali same Supabase database use hoti hai.

## Local chalane ke steps
1. `npm install`
2. `cp .env.example .env.local` phir apna `NEXT_PUBLIC_SUPABASE_URL` aur publishable key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) daalo. **service_role / secret key kabhi mat daalna.**
3. Supabase SQL Editor mein, agar pehle nahi chalayi, `schema.sql`, `002`, `003` (mobile project ke `supabase/` folder se), phir `supabase/004_admin.sql` aur uske baad `supabase/005_admin_write.sql` chalao (005 se superadmin cases/companies add-edit-delete kar sakta hai; isse payments wale case delete karna bhi theek ho jata hai).
4. Khud ko admin banao (ek baar), SQL Editor mein:
   `insert into public.platform_admins (user_id) select id from auth.users where email = 'APNI_EMAIL' on conflict do nothing;`
5. `npm run dev` -> http://localhost:3000

## Pages
- `/` public landing page: sirf dekhna aur app download karna. Koi login/signup button nahi. Users app ke andar account banate hain.
- `/admin/login` sirf super admin ka login (kisi page par link nahi). Normal user login kare to "not a super admin" aata hai aur wo sign out ho jata hai.
- `/admin` overview, users, companies, cases, payments, reports (CSV exports), website analytics, activity log. Har user/company/case par click karke detail khulti hai. Sab read-only.
- `/app` (web workspace) abhi band hai: `next.config.ts` mein `/app` redirects hata do to wapas chal jayega.

## Installers (Android / iPhone)
- `NEXT_PUBLIC_PLAY_STORE_URL` = Google Play listing ka link (hero ka Google Play button).
- `NEXT_PUBLIC_IOS_URL` = App Store link (hero ka App Store button).
- `NEXT_PUBLIC_ANDROID_APK_URL` = APK ka direct link (EAS build se banta hai, `docs/RELEASE.md` mobile project mein).
- `NEXT_PUBLIC_IOS_URL` = TestFlight / App Store link.
- Khali ho to button "Coming soon" dikhata hai. Tab tak website "Add to Home Screen" (PWA) se install ho sakti hai.

## Deploy (Vercel)
Repo import karo, wahi env variables daalo, `NEXT_PUBLIC_SITE_URL` apna domain. Supabase > Authentication > URL Configuration mein Site URL aur Redirect URL mein apna domain add karo.

## Checks
`npm run typecheck` · `npm test` · `npm run build`

## Abhi tak real browser/phone par test nahi hua
Build, typecheck aur rules tests pass hain, admin SQL real Postgres par test hui. Login ke baad ke pages (workspace, admin) aap ke Supabase ke saath pehli baar chalenge, isliye pehle khud test karo.


## Superadmin kya kar sakta hai
`/admin` par login: users, companies, cases, payments, activity, analytics, reports. Superadmin case add/edit/delete, status badalna, payments aur notes, company add/edit/delete, aur members ka role/add/remove kar sakta hai. Naya login user app ke signup se banta hai (browser se password nahi ban sakta). Evidence photos admin ko nahi dikhti (private storage).
