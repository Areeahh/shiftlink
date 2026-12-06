# ShiftLink: Frontend (Step 1 of your project)

A light, modern, mobile-friendly website for ShiftLink. It runs **without any backend** for now,
using sample data, so you can see and show the whole idea working today.

---

## PART 1: Run it on your computer (like a toddler guide)

### Step 1. Install Node.js (one time only)
1. Go to https://nodejs.org
2. Download the button that says **LTS** and install it (click Next, Next, Finish).
3. To check, open **Command Prompt** (Windows) or **Terminal** (Mac) and type: `node -v`
   You should see a number like `v20.11.0`.

### Step 2. Install a code editor (one time only)
Download **VS Code** from https://code.visualstudio.com and install it.

### Step 3. Open the project
1. Unzip `shiftlink.zip` somewhere easy, like your Desktop.
2. Open VS Code, click **File → Open Folder**, and choose the `shiftlink` folder.
3. Open the terminal inside VS Code: **Terminal → New Terminal**.

### Step 4. Install the project's packages (one time only)
In the terminal, type this and press Enter:

    npm install

Wait about a minute. It downloads everything the project needs.

### Step 5. Start the website

    npm run dev

Now open your browser and go to **http://localhost:3000**. That's your website!
To stop it, click the terminal and press `Ctrl + C`.

---

## PART 2: Try everything (2-minute tour)

1. **Home page**: scroll down and watch things slide in.
2. Click **Log In → Demo business**. You are now a business.
3. Click **Post a new shift**, fill the form (see the live preview on the right), click **Publish shift**.
4. On the dashboard click **Applicants (3)** and press **Accept** or **Decline**.
5. Click the logout icon (top right). Then **Log In → Demo worker**.
6. Go to **Find Shifts**. Click **Use my location** or pick an area. Try the filters.
7. Open a shift and click **Book instantly** or **Apply**.
8. Open your **Dashboard** to see the booking.

> Everything you do is saved in your browser only (localStorage). Clearing browser data resets it.

---

## PART 3: Where is everything? (The map of your project)

    app/
      page.js                  -> Home page
      shifts/page.js           -> Find shifts (near me, filters)
      shifts/[id]/page.js      -> One shift + Book button
      login/page.js            -> Log in
      signup/page.js           -> Sign up (worker or business)
      worker/dashboard/        -> Worker dashboard
      business/dashboard/      -> Business dashboard
      business/post-shift/     -> Post a shift form
      globals.css              -> Global styles and button styles
    components/                -> Reusable pieces (Navbar, ShiftCard, Footer...)
    lib/
      data.js                  -> SAMPLE DATA (fake shifts, categories, areas)
      store.js                 -> Fake database (saves in your browser)
      utils.js                 -> Helpers (distance, time, money formats)
    tailwind.config.js         -> Colors and animations

### Change the colors
Open `tailwind.config.js` and `app/globals.css`. The main color is **indigo** with **violet/pink**
accents. Search for `indigo` and replace it with another Tailwind color such as `teal`, `sky` or `emerald`.

---

## PART 4: What comes NEXT (the roadmap)

Do these in order. Don't skip ahead.

| Step | What | Replace this file/part |
|------|------|------------------------|
| 1 | **Frontend** (done, you are here) | |
| 2 | Create a free **Supabase** project, run `shiftlink_schema.sql` in its SQL Editor | |
| 3 | Install Supabase: `npm install @supabase/supabase-js` and add a `.env.local` file with your keys | |
| 4 | **Auth**: connect Login/Signup to Supabase Auth | `components/AuthProvider.js`, login & signup pages |
| 5 | **Shifts**: read from DB with `supabase.rpc('nearby_shifts', {...})` | `lib/data.js` usage in `shifts/page.js` |
| 6 | **Post shift**: insert into the `shifts` table | `business/post-shift/page.js` |
| 7 | **Bookings**: insert/update the `bookings` table | `shifts/[id]/page.js`, both dashboards |
| 8 | **Reviews & payments**: after a shift is completed | new pages |
| 9 | Deploy free on **Vercel** | |

The sample data in `lib/data.js` uses the same field names as your database schema on purpose,
so the switch in steps 4-7 is mostly swapping "read from data.js" for "read from Supabase".

Good luck! Ask me for any step and I will build it with you.
