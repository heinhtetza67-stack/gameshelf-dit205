# GameShelf — Next.js + MySQL (Windows)

ဒီ ZIP က local computer မှာ run လုပ်မယ့် project အပြည့်အစုံပါ။ ယခင် online private website နဲ့ database မတူပါ။ Online account/data ကို export မလုပ်ထားပါ။

## 1. လိုအပ်တာများ

- Node.js 22 LTS (သို့မဟုတ် Node.js 24 LTS)
- VS Code
- XAMPP (MySQL/MariaDB + phpMyAdmin)
- npm install လုပ်ချိန် internet လိုပါတယ်။

## 2. ZIP ဖြည်ပြီး VS Code မှာဖွင့်ပါ

ZIP ကို Right click → Extract All လုပ်ပါ။ VS Code → File → Open Folder → GameShelf_NextJS_MySQL ကိုရွေးပါ။ package.json တွေ့ရတဲ့ folder ဖြစ်ရပါမယ်။

Terminal → New Terminal ဖွင့်ပြီး:

```powershell
npm install
npm run setup
```

PowerShell မှာ npm.ps1 error ဖြစ်ရင် Terminal dropdown → Command Prompt ရွေးပါ။ Security policy ပြောင်းဖို့ မလိုပါ။

## 3. MySQL ဖွင့်ပါ

XAMPP Control Panel → MySQL → Start နှိပ်ပါ။ phpMyAdmin ကြည့်ချင်ရင် Apache ကိုလည်း Start လုပ်ပါ။

Project ထဲက `.env.local` ကိုဖွင့်ပါ:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=gameshelf
COOKIE_SECURE=false
```

XAMPP default root password မရှိရင် DB_PASSWORD ကိုအလွတ်ထားပါ။ Password ရှိရင် ကိုယ့် password ထည့်ပါ။ Port 3307 သုံးထားရင် DB_PORT=3307 ပြောင်းပါ။

## 4. Database နဲ့ sample data ထည့်ပါ

```powershell
npm run db:setup
```

ဒီ command က `gameshelf` database၊ tables၊ demo accounts ၃ ခု၊ games ၆ ခု၊ demo reviews ၇ ခု ဖန်တီးပေးပါတယ်။ SQL ကိုလက်နဲ့ import ထပ်လုပ်စရာမလိုပါ။ `database/schema.sql` က table structure လေ့လာဖို့ပါ။ Setup ကိုပြန် run လုပ်လည်း ရှိပြီးသား user/password/game data ကို reset မလုပ်ပါ။

## 5. Website run ပါ

```powershell
npm run dev
```

Browser: http://localhost:3000
Login: http://localhost:3000/login
Terminal ကိုမပိတ်ပါနဲ့။ ရပ်ချင်ရင် Ctrl+C နှိပ်ပါ။ Port 3000 အလုပ်များနေရင် terminal ပြတဲ့ URL ကိုသုံးပါ။

## 6. Role ၃ မျိုး စမ်းပါ

| Name | Role | Email | Password |
|---|---|---|---|
| Hein Htet | Admin | admin@gameshelf.local | Demo123! |
| Tony | Editor | editor@gameshelf.local | Demo123! |
| Jame | Gamer | gamer@gameshelf.local | Demo123! |

Role တစ်ခုပြောင်းစမ်းတိုင်း Sign out → နောက် account နဲ့ Sign in လုပ်ပါ။ Browser သီးခြား profile တွေသုံးရင် တစ်ပြိုင်တည်းစမ်းနိုင်ပါတယ်။ Register အသစ်လုပ်ရင် Gamer အဖြစ်သာစတင်ပါတယ်။

| Feature | Gamer | Editor | Admin |
|---|---|---|---|
| Search / Filter / View games | Yes | Yes | Yes |
| Own wishlist | Yes | Yes | Yes |
| Create/edit/delete own review | Yes | Yes | Yes |
| Add/edit games | No | Yes | Yes |
| Delete games | No | No | Yes |
| Delete others' reviews | No | No | Yes |
| Change another member's role | No | No | Yes |

Admin → Members → Tony/Jame row ရဲ့ dropdown မှာ role ပြောင်းပါ။ ကိုယ့် Admin role ကို ကိုယ်ပြန်ချလို့မရအောင် ကာကွယ်ထားပါတယ်။ Role တစ်ခုချင်းကို API server က စစ်ပါတယ်။ JWT ထဲက role အဟောင်းကို မသုံးဘဲ database က လက်ရှိ role ကို request တိုင်း ပြန်ယူပါတယ်။

## 7. phpMyAdmin စစ်ပါ

XAMPP Apache + MySQL Start → http://localhost/phpmyadmin → `gameshelf` → `games`, `members`, `reviews`, `wishes` → Browse.

`games` မှာ columns ၈ ခု ပါပါတယ်။ Password ကို plain text မသိမ်းဘဲ salted scrypt hash သိမ်းပါတယ်။ Sessions ကို server-side database မှာသိမ်းပြီး browser cookie က HttpOnly ဖြစ်ပါတယ်။

## 8. Assignment screenshot အကြံပြုချက်

1. Homepage: game cards + search/filter
2. Login/Register
3. Gamer: wishlist + ကိုယ့် review
4. Editor: Add/Edit game
5. Admin: Members role dropdown + Delete game
6. phpMyAdmin: games data/table columns

Game အသစ်တစ်ခု Add → Edit → Delete စမ်းပါ။ Delete game က အဲဒီ game ရဲ့ reviews/wishlist records ကိုပါဖျက်ပါတယ်။ Demo review က fictional sample ဖြစ်ကြောင်း label ပါပါတယ်။

## 9. Common errors

- `ECONNREFUSED 127.0.0.1:3306`: XAMPP MySQL မဖွင့်ထားခြင်း/port မတူခြင်း။ MySQL Start နဲ့ DB_PORT စစ်ပါ။
- `Access denied`: DB_USER / DB_PASSWORD မှားနေပါသည်။
- `Unknown database` သို့ `Table doesn't exist`: `npm run db:setup` အရင်လုပ်ပါ။
- `.env.local` ပြင်ပြီးရင် dev server ကို Ctrl+C → `npm run dev` ပြန်လုပ်ပါ။
- `Too many attempts`: တူညီတဲ့ email အတွက် 15 မိနစ်အတွင်း fail 10 ကြိမ်ဖြစ်ရင် 15 မိနစ်စောင့်ပါ။
- Demo login မရလျှင် `npm run db:setup` output error ရှိမရှိ စစ်ပါ။

## 10. Production build

```powershell
npm run typecheck
npm test
npm run build
npm start
```

အခု package ကို local class/demo အတွက်ပြင်ထားပါတယ်။ Public deploy မလုပ်မီ demo accounts ကိုပယ်ဖျက်ခြင်း/စကားဝှက်ပြောင်းခြင်း၊ DB user permission ကန့်သတ်ခြင်း၊ HTTPS နဲ့ COOKIE_SECURE=true သတ်မှတ်ခြင်း လိုပါတယ်။ `.env.local` ကို GitHub မတင်ပါနှင့်။ Production အတွက် distributed rate limiting၊ password reset နဲ့ email verification မပါသေးပါ။

## စစ်ဆေးပြီးသည့်အရာများ

- Next.js production build နှင့် TypeScript check အောင်မြင်သည်။
- Mocked database tests: role permission, review ownership, role revocation, input checks, password hashing.
- ဒီဖန်တီးထားတဲ့ environment မှာ MySQL server မရှိသဖြင့် MySQL connection/CRUD ကို actual server နဲ့ end-to-end မစမ်းရသေးပါ။ သင့် XAMPP ပေါ်မှာ Step 4–8 ကိုစမ်းပါ။

## Source references

- https://nextjs.org/docs/app/api-reference/functions/cookies
- https://nextjs.org/docs/app/getting-started/route-handlers
- https://sidorares.github.io/node-mysql2/docs/examples/connections/create-pool

## ဒီ update မှာ နာမည်ပြောင်းထားတာ

Hein Htet = Admin, Tony = Editor, Jame = Gamer ပါ။ Login email/password မပြောင်းပါ။ Screenshot ထဲက Staff/Student က ယခင် campus project အတွက်ဖြစ်ပြီး GameShelf မှာ Editor/Gamer ကိုသုံးပါသည်။

အရင် version ကို run ထားပြီးသားဆိုရင် `.env.local` ကိုသိမ်းထားပါ။ Updated folder ထဲကို ထည့်ပြီး `npm install` → `npm run db:setup` → `npm run dev` လုပ်ပါ။ ရှိပြီးသား original demo names ကိုသာပြောင်းပြီး ကိုယ်တိုင်ပြင်ထားတဲ့ name, role, password နဲ့ game/review data ကို မ reset လုပ်ပါ။ Browser ကို refresh လုပ်ပါ။
