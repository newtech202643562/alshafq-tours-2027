# SECURITY

نموذج ثابت على GitHub Pages. هذا ما هو مفروض فعليًا، وما لا يمكن فرضه على Pages.

## مفروض داخل الموقع
- **HTTPS فقط**: GitHub Pages يقدّم الموقع على HTTPS (مع `https://` إجباري عبر "Enforce HTTPS" في إعدادات الصفحة). لا يوجد أي مورد بـ `http://` ولا أي رابط مختلط.
- **CSP عبر `<meta http-equiv="Content-Security-Policy">`** في كل صفحة: `default-src 'self'`، `script-src 'self'`، `style-src 'self'`، `img-src 'self' data:`، `font-src 'self'`، `object-src 'none'`، `base-uri 'none'`، `form-action 'self'`.
- **لا سكربتات أو أنماط مضمّنة (inline)**: كل JS في `assets/js/app.js` وكل CSS في `assets/css/style.css`، بدون `onclick` ولا `javascript:` ولا `eval`.
- **إدخال المستخدم**: لا يُكتب أبدًا بـ `innerHTML`؛ يُعرض بـ `textContent`. النموذج يتحقق من الاسم (نمط محارف وطول)، والجوال (نمط `^(?:\+?966|0)?5[0-9]{8}$`)، والبريد (نمط صيغة)، والملاحظات (حد ٥٠٠ حرف) قبل أي إرسال.
- **لا جمع بيانات على الموقع**: لا خادم ولا قاعدة بيانات ولا كوكيز تحليلية. بيانات النموذج تبقى في الصفحة وتُرسل برسالة واتساب يضغطها المستخدم بنفسه؛ لا تُخزَّن في `localStorage`.
- **روابط خارجية**: كل رابط خارجي بـ `target="_blank"` و`rel="noopener noreferrer"`.
- **لا أسرار**: لا مفاتيح ولا توكنات ولا معرّفات حساب في المستودع أو في العميل.
- **لا موردين خارجيين**: لا CDN ولا خطوط جوجل ولا صور من خوادم أخرى → لا حاجة لـ SRI، ولا تسريب IP للمستخدم لطرف ثالث.
- **الصور**: صيغ ثابتة محسّنة (WebP/PNG) بلا رفع ملفات، فلا يوجد سطح رفع.
- **الخدمة العاملة (Service Worker)**: تخزين مؤقت للأصول من نفس الأصل فقط، مع تجاهل أي طلب غير GET أو من أصل مختلف.

## لا يمكن فرضه على GitHub Pages (يحتاج خادمًا أو CDN أمامه)
- ترويسات HTTP حقيقية: `Content-Security-Policy` (كترويسة، وهي الأقوى من `meta`)، `Strict-Transport-Security`، `X-Content-Type-Options: nosniff`، `X-Frame-Options`/`frame-ancestors` (لا يعمل `frame-ancestors` داخل `meta`)، `Referrer-Policy` كترويسة، `Permissions-Policy`.
- منع التضمين داخل iframe على مستوى الترويسة.
- تحديد معدل الطلبات (rate limiting) وWAF.
- أي استقبال حقيقي للنماذج (لا يوجد خادم خلف GitHub Pages).

## التوصية عند الانتقال للنطاق الرسمي
1. ضع Cloudflare (أو ما يعادله) أمام النطاق وأضف الترويسات أعلاه.
2. انقل النموذج إلى خادم/API مع CSRF وحد معدل وتحقق من المدخلات على الخادم أيضًا.
3. أضف `report-uri`/`report-to` لمراقبة مخالفات CSP.
