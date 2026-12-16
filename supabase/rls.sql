-- الشفق للسياحة — سياسات الوصول (Row Level Security)
-- نفّذ بعد schema.sql. يفترض أن anon و authenticated موجودان (Supabase).

alter table public.destinations enable row level security;
alter table public.tours        enable row level security;
alter table public.tour_dates   enable row level security;
alter table public.bookings     enable row level security;
alter table public.enquiries    enable row level security;

-- ---------- صلاحيات الجداول (ما يستطيعه كل دور على مستوى الجدول)
grant usage on schema public to anon, authenticated;
grant select on public.destinations, public.tours, public.tour_dates to anon, authenticated;
grant insert on public.bookings, public.enquiries to anon, authenticated;
revoke all on public.bookings from anon, authenticated;      -- لا قراءة مباشرة
grant insert on public.bookings to anon, authenticated;      -- إدراج فقط
revoke all on public.enquiries from anon, authenticated;
grant insert on public.enquiries to anon, authenticated;

-- ---------- المحتوى المنشور: قراءة للجميع
drop policy if exists dest_read on public.destinations;
create policy dest_read on public.destinations
  for select to anon, authenticated using (published);

drop policy if exists tours_read on public.tours;
create policy tours_read on public.tours
  for select to anon, authenticated using (published);

drop policy if exists dates_read on public.tour_dates;
create policy dates_read on public.tour_dates
  for select to anon, authenticated using (published);

-- ---------- الحجوزات: إدراج فقط، ولا قراءة لأحد عبر الجدول
drop policy if exists bookings_insert on public.bookings;
create policy bookings_insert on public.bookings
  for insert to anon, authenticated
  with check (
    status = 'new'
    and char_length(contact_name) between 3 and 80
    and contact_phone ~ '^(\+?966|0)?5[0-9]{8}$'
  );

-- العميل المسجّل يقرأ حجوزاته المرتبطة ببريده في التوكن فقط
drop policy if exists bookings_read_own on public.bookings;
create policy bookings_read_own on public.bookings
  for select to authenticated
  using (contact_email is not null and lower(contact_email) = lower(auth.jwt() ->> 'email'));

-- ---------- الاستفسارات والشكاوى: إدراج فقط
drop policy if exists enquiries_insert on public.enquiries;
create policy enquiries_insert on public.enquiries
  for insert to anon, authenticated
  with check (status = 'new' and char_length(message) between 10 and 2000);

-- ---------- البحث برقم الطلب (بدون حساب)
-- الرقم المرجعي يعمل كرمز حمولة: من يعرفه يقرأ الطلب، ولا أحد يقرأ غيره.
create or replace function public.get_booking(p_reference text)
returns table (
  reference text, tour_title text, travel_month text,
  party_adults smallint, party_children smallint,
  contact_name text, contact_phone text, contact_email text, contact_method text,
  notes text, status text, created_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select b.reference, b.tour_title, b.travel_month, b.party_adults, b.party_children,
         b.contact_name, b.contact_phone, b.contact_email, b.contact_method,
         b.notes, b.status, b.created_at
  from public.bookings b
  where upper(b.reference) = upper(trim(p_reference))
  limit 1;
$$;

revoke all on function public.get_booking(text) from public;
grant execute on function public.get_booking(text) to anon, authenticated;

-- ---------- ما يفعله المشرف (service_role)
-- service_role يتجاوز RLS بالكامل: قراءة/تحديث كل الحجوزات وتغيير الحالة
-- (new → contacted → quoted → confirmed / cancelled). لا يوضع مفتاحه في الموقع أبدًا؛
-- يُستخدم فقط من لوحة إدارة أو سكربت على الخادم.
