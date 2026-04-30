# Tourism Investment and Hotel Regulation Management System

Full-stack web system for managing tourism investment workflows, hotel registration, inspections, compliance, licensing, notifications, and analytics.

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Auth: JWT
- Uploads: Multer

## Project Structure

```text
Tourism Investment/
  backend/
  frontend/
```

## Features

- JWT authentication with role-based access control
- Roles: Super Admin, Admin Officer, Investor, Hotel Owner, Inspector
- CRUD modules for users, investors, applications, projects, hotels, hotel categories, licenses, inspections, compliance, documents, and incentives
- File upload and document verification workflow
- Notification center for approvals, inspections, and licensing events
- Dashboard summaries and reports analytics API
- Sample seed data with demo accounts

## Backend Setup

1. Open a terminal in `backend`
2. Install dependencies:

```bash
npm install
```

3. Create `.env` from `.env.example`

```env
MONGO_URI=mongodb://127.0.0.1:27017/tourism-investment
JWT_SECRET=change_this_secret
PORT=5000
```

4. Seed demo data if needed:

```bash
npm run seed
```

5. Start the API:

```bash
npm run dev
```

Backend base URL: `http://localhost:5000`

## Frontend Setup

1. Open a terminal in `frontend`
2. Install dependencies:

```bash
npm install
```

3. Create `.env` from `.env.example`

```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the frontend:

```bash
npm run dev
```

Frontend default URL: `http://localhost:5173`

## Demo Accounts

After running `npm run seed` in the backend:

- `superadmin@tourism.gov` / `Password123`
- `adminofficer@tourism.gov` / `Password123`
- `investor@example.com` / `Password123`
- `hotelowner@example.com` / `Password123`
- `inspector@example.com` / `Password123`

## Core API Examples

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/users`
- `POST /api/investors`
- `POST /api/applications`
- `PATCH /api/applications/:id/status`
- `POST /api/hotels`
- `POST /api/licenses`
- `POST /api/inspections`
- `POST /api/documents/upload`
- `GET /api/reports/summary`
- `GET /api/notifications`

## Important Notes

- Admin reports are available from `/api/reports/summary`, and the frontend dashboard uses the same endpoint for role-tailored overview cards.
- Multer uploads are stored in `backend/uploads`.
- The frontend is configuration-driven for most CRUD pages, which keeps the module UI consistent and easier to extend.



/..........................................................sharaxada systemka oo dhan..............

Hubaal, halkan waa dukumiinti dhamaystiran oo kuu sharaxaya nidaamka Tourism Investment and Hotel Regulation Management System si aad si buuxda u fahamto qaabka uu u shaqeeyo iyo qaybihiisa kala duwan.

Dukumiintiga Sharaxaadda Nidaamka
1. Guudmar (Overview)
Nidaamkan waxaa loogu talagalay in lagu maareeyo maalgashiga dalxiiska iyo nidaaminta hoteelada. Waxay isku xiraysaa dawladda (ama hay'adda dalxiiska), maalgashadayaasha, iyo milkiilayaasha hoteelada si loo hubiyo in maalgashigu yahay mid nidaamsan, hoteeladuna ay buuxiyaan shuruudaha tayada iyo amniga.

2. Doorka Isticmaalayaasha (User Roles)
Nidaamku wuxuu u qaybsamaa 5 heer oo kala duwan, mid walbana wuxuu leeyahay awood gaar ah:

Super Admin:
Wuxuu maamulaa nidaamka oo dhan.
Wuxuu abuuraa isticmaalayaasha kale (Admin Officer, Inspector).
Wuxuu arki karaa warbixinnada (Reports) guud ee nidaamka.

Admin Officer:
Wuxuu dib u eegis ku sameeyaa codsiyada maalgashiga (Investment Applications).
Wuxuu soo saaraa shatiyada (Licenses).
Wuxuu maamulaa dhiirigelinta (Incentives) la siiyo maalgashadayaasha.

Investor (Maalgashade):
Wuxuu soo gudbiyaa codsiyada mashaariicda dalxiiska.
Wuxuu soo ridaa dukumiintiyada looga baahan yahay maalgashiga.
Wuxuu la socdaa heerka (status) codsigiisa.
Hotel Owner (Milkiile Hotel):
Wuxuu diiwaangeliyaa hoteelkiisa.
Wuxuu codsadaa shatiga shaqada.
Wuxuu maareeyaa u hoggaansanaanta shuruudaha (Compliance).

Inspector (Kormeere):
Wuxuu fuliyaa kormeerka hoteelada (Inspections).
Wuxuu qoraa natiijada kormeerka iyo dhibcaha (Scores).
Wuxuu bixiyaa talooyin ku saabsan waxyaabaha u baahan hagaajinta.

3. Modules-ka ugu Muhiimsan (Core Modules)
A. Maamulka Xogta (User & Auth)
Authentication: Isticmaalka JWT (JSON Web Tokens) si loo hubiyo amniga.
Authorization: Qof kasta wuxuu arki karaa oo kaliya boggaga loo ogol yahay (waxaa lagu xakameeyaa 
ProtectedRoute iyo Sidebar dhanka Frontend-ka).

B. Maalgashiga (Investment Management)
Applications: Maalgashadayaashu waxay soo gudbiyaan faahfaahinta mashruuca iyo lacagta ay gelinayaan.
Projects: Marka codsiga la ogolaado, wuxuu isku beddelaa mashruuc socda oo la socod leh.
Incentives: Nidaamka dhiirigelinta sida canshuur dhaaf ama deeqo la siiyo mashaariicda guuleysta.

C. Nidaaminta Hoteelada (Hotel Regulation)
Classification: Hoteelada waxaa loo qaybiyaa qaybo (Categories) sida xiddigaha ay leeyihiin.
Licensing: Shatiyada waxaa la bixiyaa marka hoteelku buuxiyo shuruudaha.
Inspections: Kormeerayaashu waxay schedule-gareeyaan booqashooyin si ay u hubiyaan tayada.

D. Compliance & Documents
Compliance: Dabagalka khaladaadka laga helay hoteelka iyo xilliga loo qabtay in lagu xalliyo.
Document Management: Keydinta dukumiintiyada muhiimka ah sida sawirada shatiga, qorshaha dhismaha, iyo aqoonsiyada.

4. Qaab-dhismeedka Farsamo (Technical Stack)
Backend: Node.js iyo Express.js.
Database: MongoDB oo la isticmaalayo Mongoose ODM.
Frontend: React.js oo leh React Router dhanka navigation-ka.
Styling: CSS Modular ah.

5. Sida loo tijaabiyo (Demo Data)
Maadaama aad hadda bilaabayso, waxaad isticmaali kartaa script-ka npm run seed ee ku jira galka backend. Script-kani wuxuu database-ka kuugu darayaa:

Users tijaabo ah oo leh dhamaan 5-ta role.
Hoteelo iyo codsiyo maalgashi oo diyaar ah.
Kormeero horey u dhacay iyo kuwo soo socda.
Maxaa xiga?
Si aad u bilawdo tijaabinta:

Orod amarka npm run seed gudaha galka backend.
Isticmaal email-lada ku qoran seed.js (tusaale: superadmin@tourism.gov) si aad u aragto interface-ka u gaarka ah role kasta.
Haddii aad rabto inaad wax ka beddesho habka role-ka loogu galo, waxaad eegi kartaa frontend/src/services/moduleConfig.js halkaas oo ay ku qeexan yihiin menu-yada u furan role walba.
Ma jiraa qayb gaar ah oo aad rabto inaan si mabaadi' ah ugu sii dhex galo ama code-keeda sharaxaad dheeri ah kaa siiyo?


