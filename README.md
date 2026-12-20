# GoldOMR — متتبع أسعار الذهب في عُمان

- **الموقع المنشور:** https://oman-gold-tracker.vercel.app
- **الكود:** https://github.com/nooneinz/oman-gold-tracker

![الواجهة الرئيسية](docs/screenshots/hero.jpg)

مشروع من جزأين يعملان معًا:

| الجزء | التقنية | المجلد | المنفذ |
| --- | --- | --- | --- |
| **Gold Price API** | ASP.NET Core Web API (.NET 10) + Swagger | [`GoldPriceApi/`](GoldPriceApi) | `http://localhost:5000` |
| **واجهة المستخدم** | Angular 16 + Tailwind CSS | [`src/`](src) | `http://localhost:4200` |
| **الـ API على Vercel** | Vercel Serverless Functions (Node.js) | [`api/`](api) | `https://oman-gold-tracker.vercel.app/api/goldprices` |

> محليًا تعمل الواجهة مع ASP.NET Core API. في النسخة المنشورة على Vercel لا يوجد خادم .NET، لذلك أعدنا كتابة نفس المسارات ونفس منطق التحويل في دوال Vercel داخل مجلد `api/`، والواجهة تطلب `/api/goldprices` من نفس النطاق.

كل الأسعار المعروضة في الواجهة تأتي من الـ API عبر `HttpClient`، ولا توجد أي أرقام أسعار ثابتة داخل كود Angular. يجلب الخادم سعر أونصة الذهب بالدولار من `https://api.gold-api.com/price/XAU`، ويحوّله إلى الريال العُماني للجرام، مع تخزين النتيجة مؤقتًا لخمس دقائق وأسعار احتياطية عند تعذّر الاتصال بالمزوّد.

---

## ✨ ميزات المشروع · Project features

مشروع طلابي لمسابقة «مجان للمبرمجين»، يغطي محاور المسابقة (UX/UI، جودة الكود، إمكانية الوصول) والنقاط الإضافية الاختيارية.

### تجربة المستخدم والتصميم · UX/UI
- هوية «أسود + ذهبي» فاخرة مع عملة ذهبية في الواجهة الرئيسية وشعار GoldOMR.
- عربي (RTL) وإنجليزي (LTR) كاملان، وتبديل اللغة من «الإعدادات».
- ثيم داكن / فاتح / تلقائي (حسب الجهاز).
- متجاوب بالكامل: قائمة جوال بملء الشاشة، وقائمة صغيرة على الحاسوب.
- حركات هادئة تحترم «تقليل الحركة» (دخول عناصر القائمة، انزلاق صفحات الإعدادات، تمييز النص المقروء).
- رابط معاينة (Open Graph) بصورة خاصة عند مشاركة الموقع.

### وظائف الموقع · Site features
- أسعار الذهب الحية بالريال العُماني لعيار 24 و22 و21 و18 من API حقيقي (لا أرقام ثابتة في الكود).
- حاسبة ذهب، ورسم لحركة الأسعار، وجدول سجل الأسعار.

### إمكانية الوصول · Accessibility (من الإعدادات ← إمكانية الوصول)
1. **القراءة الصوتية (Voice-over)**: «وضع القارئ» تفعّله مرة، ثم تضغط أي كلمة أو فقرة فيقرأها فقط. لا يقرأ شيئاً من نفسه. يدعم تحديد النص (زر «اقرأ»)، وكليك يمين («اقرأ هذا / من هنا / إيقاف»)، وقراءة الصفحة كاملة بطلبك، وإيقاف مؤقت، ومؤقّت إيقاف تلقائي (5–60 دقيقة)، واختيار الصوت العربي والإنجليزي والسرعة.
2. **حجم النص**: من 100% إلى 200% مع بقاء التصميم ثابتاً، وتباعد الحروف والأسطر، وخط مخصص لعسر القراءة، وخط عريض، وتمييز الروابط، ومسطرة قراءة.
3. **عمى الألوان**: فلاتر بروتانوبيا وديوتيرانوبيا وترايتانوبيا وأحادي اللون، مع تباين عالٍ وعكس الألوان.
4. **أوضاع عرض متعددة (Multiple view modes)**: داكن / فاتح / تلقائي، تباين عالٍ، عكس، فلاتر الألوان، وضع آمن للصرع (بلا حركة)، ووضع التركيز.
5. **دعم قارئات الشاشة**: HTML دلالي (`main` وعناصر تنقل)، رابط «تخطَّ إلى المحتوى»، `aria` للمفاتيح والقوائم، ومنطقة حالة تُعلن الرسائل، وحلقة تركيز واضحة.
6. **اختصارات لوحة المفاتيح وأجهزة اللمس**: `Alt+A` الإعدادات، `Alt+R` القارئ، `Alt+P` قراءة الصفحة، `Alt+S` إيقاف، `Alt+C` التباين، `Alt +/-` الحجم، `Alt+0` إعادة ضبط، `Esc` رجوع. على الجوال: ضغطة مطوّلة على العملة تشغّل القارئ.

### إضافة المتصفح · Browser extension
مجلد [`browser-extension/`](browser-extension) (Chrome / Edge، Manifest V3): الأسعار الحية، شارة بسعر عيار 24 على الأيقونة، قراءة صوتية، حجم النص، وعربي/إنجليزي، والاختصار `Alt+Shift+G`.

### جودة الكود · Code quality
- معمارية مقسّمة: وحدة `AccessibilityModule` بخدمات ذات مسؤولية واحدة (الحالة، الصوت، القارئ، الاختصارات، التنقل).
- **مكوّنات قابلة لإعادة الاستخدام**: switch وstepper وchoice وslider وselect وnav وgroup وicon.
- كل النصوص في ملف ترجمة واحد، وإعدادات جديدة تُضاف بخطوات قليلة (موثّقة أدناه).
- اختبارات وحدة تعمل بـ `ng test`.

### نظرة على ما يغطيه المشروع من النقاط الإضافية
| النقطة | الحالة |
| --- | --- |
| Browser Extension | ✅ `browser-extension/` |
| Reusable Code | ✅ مكوّنات `features/accessibility/ui/` |
| Screen Readers | ✅ دعم دلالي وaria (لم يُختبر على قارئ شاشة حقيقي) |
| Keyboard Shortcuts | ✅ |
| Multiple View Modes | ✅ |

---

## 1. المتطلبات

- [.NET SDK 10](https://dotnet.microsoft.com/download)
- [Node.js](https://nodejs.org) (نسخة LTS) مع npm
- متصفح حديث (ويُفضَّل Chrome لتشغيل الاختبارات)

## 2. طريقة التشغيل

افتح **نافذتين** للطرفية من مجلد المشروع.

### النافذة الأولى — الـ API

```powershell
dotnet run --project .\GoldPriceApi\GoldPriceApi.csproj --urls http://localhost:5000
```

- الـ API: `http://localhost:5000/api/goldprices`
- Swagger: `http://localhost:5000/swagger`

### النافذة الثانية — Angular

```powershell
npm install
npm start
```

ثم افتح `http://localhost:4200`.

> الواجهة تتصل بالعنوان `http://localhost:5000/api/goldprices` (معرَّف في [`gold-data.service.ts`](src/app/services/gold-data.service.ts))، وإعداد CORS في الـ API يسمح بالطلبات من `http://localhost:4200` فقط. شغّل الـ API أولًا؛ إن لم يكن يعمل ستظهر في الواجهة رسالة «تعذر تحميل الأسعار».

---

## 3. مسارات الـ API (Endpoints)

الأسعار بالريال العُماني (OMR) لكل جرام. كل الردود بصيغة JSON.

| Method | المسار | الوصف | الحالات |
| --- | --- | --- | --- |
| `GET` | `/api/goldprices` | أسعار جميع العيارات (24 و22 و21 و18) | `200 OK` |
| `GET` | `/api/goldprices/{karat}` | سعر عيار محدد، مثل `/api/goldprices/22` | `200 OK` / `404 Not Found` |
| `GET` | `/api/goldprices?karat=22` | نفس النتيجة عبر Query Parameter (يعيد مصفوفة بعنصر واحد) | `200 OK` / `404 Not Found` |
| `GET` | `/api/goldprices/history` | سجل تجريبي لآخر 30 يومًا لكل العيارات | `200 OK` |

أي Method غير `GET` يعيد `405 Method Not Allowed`.

### أمثلة

```http
GET /api/goldprices
```
```json
[
  { "karat": 24, "pricePerGram": 43.752, "currency": "OMR" },
  { "karat": 22, "pricePerGram": 40.106, "currency": "OMR" },
  { "karat": 21, "pricePerGram": 38.283, "currency": "OMR" },
  { "karat": 18, "pricePerGram": 32.814, "currency": "OMR" }
]
```
> الأرقام أعلاه مثال توضيحي؛ السعر الفعلي يتغير حسب المزوّد ووقت الطلب.

```http
GET /api/goldprices/22
```
```json
{ "karat": 22, "pricePerGram": 49.310, "currency": "OMR" }
```

```http
GET /api/goldprices/99        → 404 Not Found
GET /api/goldprices?karat=5   → 404 Not Found
```

```http
GET /api/goldprices/history
```
```json
[
  { "date": "2026-09-20", "k18": 40.380, "k21": 47.100, "k22": 49.310, "k24": 53.840 }
]
```

### تجربة الـ API عبر curl

```bash
curl http://localhost:5000/api/goldprices
curl http://localhost:5000/api/goldprices/24
curl "http://localhost:5000/api/goldprices?karat=21"
curl -i http://localhost:5000/api/goldprices/99     # 404
```

### تجربة الـ API عبر Swagger

1. شغّل الـ API وافتح `http://localhost:5000/swagger`.
2. افتح المسار المطلوب واضغط **Try it out**.
3. أدخل قيمة `karat` (مثل `22`) واضغط **Execute** لترى الرد ورمز الحالة.

### تجربة النسخة المنشورة

```bash
curl https://oman-gold-tracker.vercel.app/api/goldprices
curl https://oman-gold-tracker.vercel.app/api/goldprices/22
curl https://oman-gold-tracker.vercel.app/api/goldprices/history
```

---

## 4. هيكل المشروع

```
oman-gold-tracker/
├── GoldPriceApi/                    ← ASP.NET Core Web API
│   ├── Controllers/
│   │   └── GoldPricesController.cs  ← الـ Endpoints وأكواد الحالة (200 / 404)
│   ├── Models/
│   │   └── GoldPrice.cs             ← GoldPrice و HistoricalGoldPrice
│   ├── Services/
│   │   ├── GoldPriceService.cs      ← تحويل السعر والتخزين المؤقت والأسعار الاحتياطية
│   │   ├── IGoldPriceProvider.cs    ← واجهة مصدر الأسعار
│   │   └── GoldApiPriceProvider.cs  ← جلب سعر أونصة الذهب من Gold API
│   ├── Program.cs                   ← الإعداد: Controllers, Swagger, CORS, DI
│   └── GoldPriceApi.csproj
├── api/                             ← دوال Vercel (نفس الـ Endpoints في النسخة المنشورة)
│   ├── _lib/gold.js                 ← جلب السعر والتحويل والأسعار الاحتياطية
│   └── goldprices/                  ← index.js و [karat].js و history.js
├── src/                             ← مشروع Angular
│   ├── app/
│   │   ├── services/gold-data.service.ts   ← الاتصال بالـ API عبر HttpClient
│   │   ├── components/
│   │   │   ├── header/ hero/ price-cards/ price-card/
│   │   │   ├── calculator/ chart/ history-table/
│   │   │   └── footer/ logo/
│   │   └── core/theme.service.ts           ← الوضع الفاتح/الداكن
│   ├── assets/images/               ← الصور المحلية (ذهب سائل + سبائك الذهب)
│   ├── assets/brand/                ← شعار المثقال وأيقونات المتصفح
│   └── styles.css                   ← متغيرات الألوان والخطوط
├── docs/screenshots/                ← لقطات الشاشة المستخدمة في هذا الملف
├── docs/redesign/                   ← مقترح الهوية واتجاهات الشعار
├── vercel.json                      ← إعداد البناء والنشر على Vercel
├── tailwind.config.js
└── README.md
```

### كيف يعمل الـ API (باختصار)

- **`GoldPrice`** (نموذج): `Karat` و`PricePerGram` و`Currency`.
- **`GoldApiPriceProvider`**: يجلب سعر أونصة الذهب بالدولار من Gold API، بينما تعزل واجهة `IGoldPriceProvider` الخدمة عن مصدر البيانات.
- **`GoldPriceService`**: يحوّل سعر الأونصة إلى سعر الجرام بالريال العُماني لكل عيار، ويخزّن النتيجة خمس دقائق. عند فشل المزوّد يسجّل تحذيرًا ويستخدم الأسعار الاحتياطية القديمة. مسجَّل كـ `Singleton` ويُحقن في الـ Controller.
- **`GoldPricesController`**: يستقبل الطلبات ويُرجع `Ok(...)` عند وجود البيانات و`NotFound()` عند عدم وجود العيار.
- **`GetHistory()`**: يولّد 30 يومًا تجريبيًا بتقلب بسيط حول السعر الأساسي (دالة جيب) — بيانات للعرض فقط.

---

## 5. أقسام الواجهة (Angular) — ماذا يفعل كل قسم؟

تصميم عربي RTL بهوية أسود وذهبي فاخرة، بوضعين: **داكن** (الافتراضي) و**فاتح**. الصفحة واحدة (Single Page) تتكون من الأقسام التالية من الأعلى إلى الأسفل، وكل قسم مكوّن (Component) مستقل داخل `src/app/components/`.

| # | القسم | المكوّن | يطلب من الـ API |
| --- | --- | --- | --- |
| 1 | الهيدر | `header/` | — |
| 2 | الهيرو (الواجهة الرئيسية) | `hero/` | — |
| 3 | أسعار الذهب اليوم | `price-cards/` + `price-card/` | `GET /api/goldprices` و`/history` |
| 4 | حاسبة الذهب | `calculator/` | `GET /api/goldprices` |
| 5 | حركة أسعار الذهب (الرسم البياني) | `chart/` | `GET /api/goldprices/history` |
| 6 | سجل الأسعار (الجدول) | `history-table/` | `GET /api/goldprices/history` |
| 7 | الفوتر | `footer/` | — |
| 8 | قائمة الشعار (الأقسام + اللغة + إمكانية الوصول) | `header/` | — |

### 5.1 الهيدر — `header/`
شريط علوي شفاف يظهر فوق الهيرو.
- **الشعار** (`logo/`): عملة «المثقال» الذهبية الصغيرة، نفس العملة الظاهرة في الهيرو (حافة ذهبية، حلقة منقطة، ونجمة من مربعين في الوسط). مكوّن SVG مستخدم في الهيدر والفوتر.
- **الضغط على الشعار يفتح القائمة**: على الجوال تظهر صفحة كاملة، وعلى الكمبيوتر بطاقة منسدلة. فيها:
  - أقسام الموقع: الرئيسية، أسعار الذهب، حاسبة الذهب، حركة الأسعار، سجل الأسعار.
  - **اللغة**: العربية أو English. تتغيّر كل نصوص الموقع واتجاهه (RTL/LTR) وتنسيق التواريخ، ويُحفظ الاختيار في المتصفح (`localStorage`، المفتاح `gold-lang`). المنطق في `core/i18n.service.ts` والترجمات في `core/translations.ts`.
  - **إمكانية الوصول**: تفتح أدوات القارئ الصوتي وحجم النص والتباين وغيرها (`assets/a11y/`)، أو بالاختصار Alt+A.
- على الكمبيوتر تظهر روابط الأقسام أيضًا في وسط الهيدر.

### 5.2 الهيرو — `hero/`

![الواجهة الرئيسية على الجوال](docs/screenshots/mobile.jpg)

أول ما يراه الزائر:
- خلفية زجاجية بتدرجات الذهب.
- كلمة «حاسبة الذهب» كبيرة في الخلف، وأمامها عملة ذهبية متحركة: تسقط عند الفتح، ثم تطفو وتدور ببطء، وتميل مع حركة الماوس.
- أسعار عيار 24 و22 و21 و18 حول العملة، من الـ API مباشرة. أثناء التحميل يظهر مكانها هيكل رمادي بلمعة متحركة (Skeleton + Shimmer).
- زر **احسب الآن** ينقل إلى الحاسبة.

### 5.3 أسعار الذهب اليوم — `price-cards/` و`price-card/`

![أسعار الذهب اليوم والحاسبة](docs/screenshots/prices-calculator.jpg)
أربع بطاقات، واحدة لكل عيار (18 و21 و22 و24) بترتيب تصاعدي.
- تعرض **سعر الجرام بالريال العُماني** المأخوذ من `GET /api/goldprices`.
- تعرض **نسبة التغير اليومي**: تُحسب بمقارنة السعر الحالي بسعر اليوم السابق من `GET /api/goldprices/history`. سهم أخضر للأعلى وأحمر للأدنى.
- أيقونة سبيكة ذهبية لكل بطاقة. زر «البلد: سلطنة عُمان» للعرض فقط.
- على الجوال تصبح البطاقات شريطًا أفقيًا تتحرك فيه بالسحب.
- إن فشل الاتصال بالـ API تظهر رسالة «تعذر تحميل الأسعار».

### 5.4 حاسبة الذهب — `calculator/`

يتكون من بطاقتين: بطاقة ترويجية «احسب قيمة ذهبك» (زرها **ابدأ الحساب** ينقل المؤشر إلى حقل الإدخال)، وبطاقة الحاسبة نفسها.
- **عيار الذهب**: 18 / 21 / 22 / 24، ويُستخدم سعر العيار المختار من الـ API.
- **نوع الحساب**: «وزن ← قيمة» (تُدخل الوزن فتحصل على القيمة بالريال)، أو «مبلغ ← وزن» (تُدخل المبلغ فتحصل على الوزن).
- **الوحدة**: جرام أو أونصة (الأونصة = 31.1034768 جرام).
- النتيجة **تُحسب فورًا أثناء الكتابة** بدون زر. القيمة الابتدائية 10 جرام حتى لا تظهر النتيجة فارغة.

### 5.5 حركة أسعار الذهب — `chart/`

![حركة أسعار الذهب](docs/screenshots/chart.jpg)
رسم بياني مساحي (SVG مرسوم يدويًا بدون مكتبات) لحركة سعر عيار واحد.
- **الفترة الزمنية**: آخر 7 أو 14 أو 30 يومًا.
- **العيار**: يمكن تغييره من القائمة.
- محور رأسي بالأسعار ومحور أفقي بالتواريخ. عند تمرير الفأرة على الرسم يظهر **خط ونقطة ونافذة** بالتاريخ والسعر لتلك النقطة.
- **البطاقة الجانبية**: أعلى سعر خلال الفترة المختارة، والتغير اليومي بالنسبة المئوية.

### 5.6 سجل الأسعار — `history-table/`

![سجل الأسعار](docs/screenshots/history.jpg)
جدول يعرض الأسعار اليومية السابقة.
- أعمدة: **التاريخ** والعيار وسعر الجرام والتغير اليومي (ملوّن بالأخضر أو الأحمر).
- **فلترة** بالعيار والفترة (7 / 14 / 30 يومًا).
- النقر على عنوان «التاريخ» **يعكس الترتيب** (الأحدث أولًا أو الأقدم أولًا).
- **ترقيم صفحات** بأربعة صفوف في كل صفحة، مع أزرار السابق/التالي.
- بجوار الجدول بطاقة اقتباس زخرفية («الذهب ليس مجرد معدن...»)، وتُخفى على الجوال.

### 5.7 الفوتر — `footer/`
الشعار، واسم المشروع وسنة 2026.

### 5.8 الحركة والتحميل
- **حركة دخول** لكل نص وأيقونة وبطاقة عند ظهورها أثناء التمرير (`core/reveal.service.ts`).
- **هياكل تحميل بلمعة متحركة** (Skeleton + Shimmer) مكان بطاقات الأسعار والرسم البياني والجدول إلى أن تصل البيانات، فلا تقفز عناصر الصفحة.
- كل الحركات تتوقف تلقائيًا لمن فعّل «تقليل الحركة» في جهازه (`prefers-reduced-motion`).

### 5.9 الخدمات المشتركة
| الملف | وظيفته |
| --- | --- |
| `services/gold-data.service.ts` | الوحيد الذي يتصل بالـ API (`getCurrentPrices` و`getPriceByKarat` و`get30DayHistory`) |
| `core/theme.service.ts` | تبديل الوضع الفاتح/الداكن وحفظه |
| `styles.css` | متغيرات الألوان للوضعين، والخطوط (Alexandria للعربي وManrope للإنجليزي وCormorant Garamond للشعار)، وتكبير الحجم تلقائيًا على شاشات اللابتوب |

> يوجد في المشروع مكوّنات قديمة (التنبيهات، الإعدادات، القائمة الجانبية) غير مستخدمة في الصفحة الحالية.

---

## 6. البناء والاختبارات

```powershell
dotnet build .\GoldPriceApi\GoldPriceApi.csproj     # بناء الـ API
npm run build                                       # بناء Angular (الناتج في dist/)
npm test -- --watch=false --browsers=ChromeHeadless # اختبارات Angular (20 اختبارًا)
```

### النشر على Vercel

```powershell
npm i -g vercel
vercel deploy --prod
```

يقرأ Vercel الملف `vercel.json`: يبني Angular بالأمر `npm run build`، وينشر مجلد `dist/oman-gold-tracker`، ويشغّل ملفات `api/` كدوال Serverless.

## 7. قائمة التحقق من متطلبات التسليم

- [x] ASP.NET Core Web API باستخدام **Controllers**
- [x] عرض أسعار **جميع العيارات** — `GET /api/goldprices`
- [x] عرض سعر **عيار محدد** — `GET /api/goldprices/{karat}` أو `?karat=`
- [x] الأسعار في **قائمة داخل التطبيق** بدون قاعدة بيانات
- [x] **HTTP Methods** مناسبة (`GET`) و**Status Codes** (`200` و`404`)
- [x] **Swagger** على `/swagger`
- [x] كود منظَّم في مجلدات (Controllers / Models / Services) وبرمجة كائنية (OOP)
- [x] **ربط Angular بالـ API** — كل الأسعار تُجلب من الـ API
- [x] README يشرح التشغيل والـ Endpoints
- [x] نشر الموقع على Vercel مع API يعمل: https://oman-gold-tracker.vercel.app

---

> ملاحظة: الأسعار الحية مصدرها Gold API وقد تتأخر أو تتعذر؛ عندها يعيد الخادم أسعارًا احتياطية تجريبية. الأسعار للعرض فقط وليست مرجعًا للشراء أو البيع.

## 8. مصادر الصور

كل الصور محفوظة محليًا في `src/assets/images/` ولا تُحمَّل من الإنترنت أثناء التشغيل. مصدرها مواقع الصور المجانية (Unsplash وPexels) وتُستخدم وفق رخصها المجانية:
- `gold-swirl.jpg` و`gold-molten.jpg`: Unsplash (ذهب سائل ومصهور)
- `gold-ripples.jpg` و`gold-bars.jpg`: Pexels (تموجات ذهبية وسبائك ذهب)
- شعار المثقال وأيقونات `assets/brand/` وصورة معاينة الرابط `og-image.jpg`: من تصميم المشروع

## إمكانية الوصول · Accessibility

من قائمة العملة ← «الإعدادات» ← «إمكانية الوصول» (أو `Alt + A`): صفحة إعدادات كاملة بنمط الإعدادات العالمية.

- **وضع القارئ**: تفعّله مرة، ثم تضغط أي كلمة أو فقرة فيقرأها فقط؛ لا يقرأ شيئاً من نفسه. تحديد نص يظهر معه زر «اقرأ»، وكليك يمين يعطي «اقرأ هذا / من هنا / إيقاف»، ومؤقّت إيقاف تلقائي.
- **حجم النص** 100–200% مع تباعد الحروف والأسطر وخط لعسر القراءة، والتصميم يبقى ثابتاً.
- **الألوان**: ثيم فاتح/داكن، تباين عالٍ/معكوس، وفلاتر عمى الألوان (بروتانوبيا، ديوتيرانوبيا، ترايتانوبيا، أحادي اللون).
- **اختصارات**: `Alt+A` الإعدادات، `Alt+R` القارئ، `Alt+P` قراءة الصفحة، `Alt+S` إيقاف، `Alt+C` التباين، `Alt +/-` الحجم، `Alt+0` إعادة ضبط. على الجوال: ضغطة مطوّلة على العملة تشغّل القارئ.
- رابط «تخطَّ إلى المحتوى» وعلامات دلالية لقارئات الشاشة.

الكود: `src/app/features/accessibility/` (خدمات الحالة والصوت والقارئ والاختصارات، ومكوّنات صفحة الإعدادات القابلة لإعادة الاستخدام).

Settings → Accessibility (or `Alt + A`) is a full-page settings area: tap-to-read reader mode (never reads on its own, with selection, right-click and an auto-stop timer), text size 100–200%, spacing and dyslexia font, contrast modes, colour-blindness filters, keyboard and touch shortcuts. Code: `src/app/features/accessibility/`.

### إضافة المتصفح · Browser extension

المجلد `browser-extension/` (Chrome / Edge، Manifest V3): أسعار الذهب الحية من نفس الـAPI، شارة بسعر عيار 24 على الأيقونة، قارئ صوتي، حجم النص، وعربي/إنجليزي. الاختصار `Alt+Shift+G`. التثبيت: `chrome://extensions` ← وضع المطوّر ← «تحميل غير مضغوط» ← اختيار المجلد. التفاصيل في `browser-extension/README.md`.

### بنية الكود · Code structure (maintainability)

```
src/app/
  core/                 خدمات عامة: اللغة، الثيم، الترجمة، الأسعار
  shared/               SharedModule (TranslatePipe)
  components/           أقسام الصفحة (header, hero, price-cards, calculator, chart, history-table, footer)
  features/accessibility/
    a11y.models.ts      الأنواع والقيم الافتراضية والاختصارات (مصدر واحد)
    a11y-state.service  كل التفضيلات + تطبيقها على الصفحة + الحفظ
    a11y-speech.service النطق فقط (الأصوات، التقسيم، الإيقاف)
    a11y-reader.service وضع القارئ (نقر، تحديد، كليك يمين، مؤقّت)
    a11y-shortcuts.service  اختصارات لوحة المفاتيح
    a11y-ui.service     تنقل صفحات الإعدادات + رسائل الحالة
    ui/                 مكوّنات صغيرة قابلة لإعادة الاستخدام (switch, stepper, choice, slider, select, nav, group, icon)
    settings-page/      صفحة الإعدادات (تربط الخدمات بالمكوّنات فقط)
    shell/              شريط القارئ، زر «اقرأ»، قائمة كليك يمين، الإرشادات
```

- مسؤولية واحدة لكل خدمة؛ المكوّنات لا تحتوي منطقاً، والنصوص كلها في `core/translations.ts` (عربي/إنجليزي).
- إضافة إعداد جديد: حقل في `A11yState`، ثم صف من مكوّنات `ui/` في صفحة الإعدادات، ثم مفاتيح الترجمة.
- الاختبارات: `ng test` (خدمات الحالة والثيم والتنقل وصفحة الإعدادات وشريط القارئ).

## Security

Applied to the ASP.NET Core API (`GoldPriceApi`) and the Angular client:

| Area | Implementation |
|---|---|
| HTTPS | `UseHttpsRedirection()` + `UseHsts()` outside Development |
| Input validation | FluentValidation (`KaratRequest` + `KaratRequestValidator`); invalid input returns 400 ProblemDetails |
| Injection / XSS | No database or raw SQL; Angular templates use interpolation only (no `innerHTML`); CSP meta tag in `index.html`, strict CSP header on the API |
| CORS | Allow-list from `Cors:AllowedOrigins` (GET only), never `AllowAnyOrigin` |
| Rate limiting | `[EnableRateLimiting("api")]` 30 req/min per IP plus a global limiter; the next request returns 429 |
| Logging / errors | 401/403/429 logged without bodies or tokens; `UseExceptionHandler` returns a generic body with `traceId` |
| Secrets | Provider key read from `GoldApi:ApiKey` via `dotnet user-secrets` (dev) or `GoldApi__ApiKey` env var (server); none in Git |
| Dependencies | `dotnet list package --vulnerable` reports none; run periodically |

Not applicable: the app is a public, read-only price API with no user accounts or database, so password hashing (BCrypt), JWT, role/ownership checks, cookies and CSRF do not apply. If accounts are added later, use BCrypt.Net, short-lived JWTs and `[Authorize(Roles = "Admin")]`.

Set a key in development: `dotnet user-secrets set "GoldApi:ApiKey" "<key>" --project GoldPriceApi`
