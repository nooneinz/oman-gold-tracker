# دليل تعليمي: اختبار الـ API باستخدام Postman وربطه بـ Angular

## أهداف الدرس

- اختبار الـ API مباشرة باستخدام Postman قبل تشغيل الواجهة.
- التحقق من البيانات التي يعيدها الـ API ورموز حالة HTTP.
- تتبع طريقة اتصال Angular بالـ API.
- فهم ما يحدث عند تعذّر الاتصال بالـ API.

> **ملاحظة عن المشروع:** تُجلب أسعار الذهب من مزوّد خارجي وتُخزَّن مؤقتًا لمدة خمس دقائق. إذا تعذّر الاتصال بالمزوّد، تستخدم الخدمة أسعارًا احتياطية تجريبية. سجل آخر 30 يومًا تجريبي ومولَّد حول السعر الحالي، وليس تاريخًا حيًا من المزوّد.

## المتطلبات

- تثبيت .NET SDK 10 وNode.js وnpm وPostman.
- فتح مجلد المشروع الداخلي في VS Code:
  `C:\Users\saraa\Downloads\oman-gold-tracker-master\oman-gold-tracker-master`
- توفر اتصال بالإنترنت عند اختبار جلب الأسعار الحية.
- استخدام نافذتي Terminal: واحدة لتشغيل الـ API، والثانية لتشغيل Angular.

## ١) تشغيل الـ API

قبل اختبار الواجهة، شغّل الـ API للتأكد من أنه يستقبل الطلبات ويعيد الردود الصحيحة.

في نافذة Terminal الأولى، نفّذ:

```powershell
cd "C:\Users\saraa\Downloads\oman-gold-tracker-master\oman-gold-tracker-master"
dotnet run --project .\GoldPriceApi\GoldPriceApi.csproj --urls http://localhost:5000
```

اترك النافذة مفتوحة وتأكد من ظهور:

```text
Now listening on: http://localhost:5000
```

إذا ظهرت رسالة تفيد بأن العنوان مستخدم، أوقف النسخة التي تعمل حاليًا باستخدام `Ctrl+C` ثم أعد تشغيل الأمر.

## ٢) تنظيم الكود

لكل ملف أو مجلد في المشروع مسؤولية محددة:

| الملف أو المجلد | وظيفته |
|---|---|
| `GoldPriceApi/Controllers/GoldPricesController.cs` | يستقبل طلبات HTTP ويرجع البيانات ورمز الحالة |
| `GoldPriceApi/Models/GoldPrice.cs` | يحدد شكل السعر: العيار والسعر والعملة |
| `GoldPriceApi/Services/GoldPriceService.cs` | يحوّل السعر، ويخزّنه مؤقتًا، ويستخدم الأسعار الاحتياطية عند الحاجة |
| `GoldPriceApi/Services/IGoldPriceProvider.cs` | يعرّف طريقة موحدة للحصول على سعر الأونصة |
| `GoldPriceApi/Services/GoldApiPriceProvider.cs` | يتصل بمزوّد أسعار الذهب الخارجي |
| `GoldPriceApi/Program.cs` | يسجل الخدمات وSwagger وCORS ويشغّل المسارات |
| `src/app/services/gold-data.service.ts` | يتصل بالـ API من Angular |

يستقبل الـ Controller الطلب، وينفّذ الـ Service منطق الأسعار، بينما يجلب الـ Provider السعر من مصدره. هذا التقسيم يجعل لكل جزء مسؤولية واضحة.

## ٣) اختبار الـ API باستخدام Postman

أرسل طلبات GET إلى الـ API وتحقق من الرد ورمز الحالة قبل تشغيل Angular:

1. اختر `GET` من القائمة بجانب خانة العنوان.
2. أدخل رابط الطلب.
3. اضغط **Send**.
4. اقرأ رمز الحالة ومحتوى الرد في قسم **Response**.

نفّذ الطلبات التالية:

| الطلب | النتيجة المتوقعة |
|---|---|
| `GET http://localhost:5000/api/goldprices` | `200 OK` ومصفوفة فيها العيارات 24 و22 و21 و18 |
| `GET http://localhost:5000/api/goldprices/24` | `200 OK` وسعر عيار 24 |
| `GET http://localhost:5000/api/goldprices?karat=21` | `200 OK` ومصفوفة فيها سعر عيار 21 |
| `GET http://localhost:5000/api/goldprices/99` | `404 Not Found` |
| `GET http://localhost:5000/api/goldprices/history` | `200 OK` وسجل 30 يومًا |

لاستخدام Query Parameter لطلب سعر عيار محدد، أدخل `http://localhost:5000/api/goldprices` ثم افتح **Params** وأضف:

| Key | Value |
|---|---|
| `karat` | `21` |

لا تضف Body أو Authorization لهذه الطلبات.

تفسير النتائج:

- `200 OK`: نجح الطلب وأعاد الـ API البيانات.
- `404 Not Found`: العيار المطلوب غير موجود.
- يحتوي **Response body** على بيانات بصيغة JSON.
- قد تتغير أسعار الطلبات الحية؛ ركّز على شكل البيانات ورمز الحالة، لا على حفظ رقم معيّن.

## ٤) مسار البيانات بين الـ API وAngular

بعد التأكد من أن الـ API يستجيب وحده، شغّل Angular للتحقق من أنها تطلب الأسعار من الـ API.

مسار البيانات في المشروع:

```
مزود الأسعار → GoldPriceService → GoldPricesController
             → طلب HTTP → gold-data.service.ts → مكونات Angular → الشاشة
```

## ٥) تشغيل Angular والتحقق من الاتصال

في نافذة Terminal الثانية، شغّل Angular:

```powershell
cd "C:\Users\saraa\Downloads\oman-gold-tracker-master\oman-gold-tracker-master"
npm install
npm start
```

نفّذ `npm install` عند تجهيز المشروع لأول مرة أو عند غياب الحزم؛ بعد ذلك يكفي `npm start`.

افتح `http://localhost:4200`، ثم:

1. قارن الأسعار الظاهرة في الشاشة مع رد `GET /api/goldprices` في Postman.
2. لاحظ أن الملف `src/app/services/gold-data.service.ts` هو الذي يتصل بالـ API من Angular.
3. تعرض Angular البيانات التي تصلها من الـ API؛ ولا تحتاج إلى كتابة أسعار الذهب داخل مكوناتها.

### التحقق من أثر انقطاع الاتصال

1. أوقف الـ API من نافذته الأولى بالضغط على `Ctrl+C`.
2. حدّث صفحة Angular.
3. تحقق من ظهور رسالة تعذّر تحميل الأسعار.
4. أعد تشغيل الـ API، ثم حدّث الصفحة مرة أخرى.

عند توقف الـ API، لا تستطيع الواجهة جلب الأسعار. يوضح ذلك أن مصدر البيانات هو الـ API، وليس أرقامًا مخزنة داخل الشاشة.

## ٦) تجربة اختيارية: تغيير ناتج الخدمة مؤقتًا

توضح هذه التجربة انتقال التغيير من الخدمة إلى الـ API ثم إلى Angular. وهي لا تغيّر سعر المزوّد الخارجي نفسه؛ بل تغيّر الرقم الذي تحسبه الخدمة مؤقتًا.

1. أوقف الـ API باستخدام `Ctrl+C`.
2. افتح `GoldPriceApi/Services/GoldPriceService.cs`.
3. ابحث عن السطر:

```csharp
PricePerGram = decimal.Round(omrPerGram24 * karat / 24m, 3)
```

4. غيّره مؤقتًا إلى:

```csharp
PricePerGram = decimal.Round(omrPerGram24 * karat / 24m * 1.10m, 3)
```

5. أعد تشغيل الـ API بالأمر الموجود في القسم الأول.
6. أرسل الطلب مجددًا من Postman، ثم حدّث Angular. ستظهر القيم الجديدة في الرد والشاشة.
7. بعد التجربة، أوقف الـ API، وأعد السطر الأصلي، ثم شغّله مجددًا.

إعادة تشغيل الـ API مهمة لأنها تمسح الأسعار المخزنة في الذاكرة لخمس دقائق. أعد السطر الأصلي بعد التجربة حتى لا تبقى الأسعار مضروبة في 1.10.

## ٧) ملخص الدرس

في هذا الدرس، اختبرت الـ API مباشرة من Postman، وتحققت من نجاح الطلبات ومن حالة `404` عند طلب عيار غير موجود. بعد ذلك شغّلت Angular وقارنت أسعار الشاشة برد الـ API، ثم أوقفت الـ API ولاحظت أثر انقطاع الاتصال. تساعد هذه الخطوات على تحديد مصدر المشكلة بدل التخمين.
