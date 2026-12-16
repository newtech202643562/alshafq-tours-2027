/* ============================================================
   إعدادات الشفق — املأ القيمتين لتفعيل الوضع الحقيقي (Supabase)
   ------------------------------------------------------------
   1) أنشئ مشروعًا مجانيًا على supabase.com
   2) نفّذ supabase/schema.sql ثم rls.sql ثم seed.sql في SQL Editor
   3) من Project Settings → API انسخ Project URL و anon public key
   4) الصقهما هنا ثم أعد نشر الموقع
   ملاحظة أمنية: anon key مفتاح عام مسموح نشره، وRLS هي التي تحمي البيانات.
   لا تضع service_role key هنا أبدًا.
   ============================================================ */
window.ALSHAFQ_CONFIG = {
  SUPABASE_URL: '',        // مثال: 'https://xxxxxxxxxxxx.supabase.co'
  SUPABASE_ANON_KEY: '',   // مفتاح anon public فقط
  BOOKING_TABLE: 'bookings',
  LOOKUP_RPC: 'get_booking'
};
