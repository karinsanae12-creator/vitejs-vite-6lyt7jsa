-- ==========================================
-- جدول التعليقات (Comments)
-- ==========================================
drop table if exists comments cascade;

create table comments (
    id uuid primary key default gen_random_uuid(),
    craftsman_id uuid references craftsman_profiles(id) on delete cascade, -- الحرفي الذي يُكتب له التعليق
    user_id uuid references auth.users(id) on delete cascade,                -- المستخدم الذي كتب التعليق
    content text not null,                                                   -- نص التعليق
    created_at timestamptz default now()
);

-- تفعيل RLS
alter table comments enable row level security;

-- سياسة: يمكن لأي مستخدم قراءة التعليقات لأي حرفي
create policy "Allow select comments"
on comments for select
using (true);

-- سياسة: يمكن للمستخدم المصادق كتابة تعليق لنفسه فقط
create policy "Allow insert own comments"
on comments for insert
with check (auth.uid() = user_id);

-- سياسة: لا يسمح بالتعديل أو الحذف إلا للمعلق نفسه
create policy "Allow update/delete own comments"
on comments for update
using (auth.uid() = user_id);

create policy "Allow delete own comments"
on comments for delete
using (auth.uid() = user_id);


-- ==========================================
-- جدول التقييمات (Ratings)
-- ==========================================
drop table if exists ratings cascade;

create table ratings (
    id uuid primary key default gen_random_uuid(),
    craftsman_id uuid references craftsman_profiles(id) on delete cascade, -- الحرفي الذي يُقيّم
    user_id uuid references auth.users(id) on delete cascade,                -- المستخدم الذي قام بالتقييم
    skill_rating int check (skill_rating >= 1 and skill_rating <= 5),       -- تقييم الاتقان (1-5 نجوم)
    behavior_rating int check (behavior_rating >= 1 and behavior_rating <= 5), -- تقييم التعامل (1-5 نجوم)
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- تفعيل RLS
alter table ratings enable row level security;

-- سياسة: يمكن لأي مستخدم قراءة التقييمات
create policy "Allow select ratings"
on ratings for select
using (true);

-- سياسة: يمكن للمستخدم المصادق التقييم مرة واحدة فقط لكل حرفي
create policy "Allow insert own rating"
on ratings for insert
with check (auth.uid() = user_id);

-- سياسة: يمكن للمستخدم تحديث تقييمه فقط
create policy "Allow update own rating"
on ratings for update
using (auth.uid() = user_id);

-- لا يسمح بالحذف إلا من قبل نفس المستخدم
create policy "Allow delete own rating"
on ratings for delete
using (auth.uid() = user_id);


-- ==========================================
-- Bucket للصور الخاصة بالعملاء والحرفيين
-- ==========================================
-- إنشاء Bucket خاص بالصور
insert into storage.buckets (id, name, public)
values ('craftsman-images', 'craftsman-images', false)
on conflict (id) do nothing;

-- تفعيل RLS (يفعل تلقائيًا على storage.objects)
-- سياسة: يسمح للمستخدم المصادق برفع صوره فقط
create policy "Users can upload their images"
on storage.objects for insert
with check (
    bucket_id = 'craftsman-images' AND
    auth.role() = 'authenticated'
);

-- سياسة: يمكن للمستخدم المصادق قراءة الصور
create policy "Users can read images"
on storage.objects for select
using (
    bucket_id = 'craftsman-images' AND
    auth.role() = 'authenticated'
);

-- سياسة: يمكن للمستخدم حذف صورته فقط
create policy "Users can delete own images"
on storage.objects for delete
using (
    bucket_id = 'craftsman-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
);
-- تحديث كل الحرفيين ليصبحوا معتمدين تلقائياً
update craftsman_profiles
set is_verified = true;

-- =========================================
-- جدول الحرفيين
-- =========================================
create table if not exists craftsman_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  full_name text not null,
  category text,
  region text,
  city text,
  description text,
  years_experience int,
  avatar_url text,
  is_verified boolean default true, -- كل الحرفيين يظهرون كمعتمدين تلقائيًا
  social_links jsonb,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- =========================================
-- تحديث كل الحرفيين الحاليين ليصبحوا معتمدين
-- =========================================
update craftsman_profiles
set is_verified = true;

-- =========================================
-- تفعيل Row Level Security
-- =========================================
alter table craftsman_profiles enable row level security;

-- قراءة: الجميع يمكنهم مشاهدة الملفات

-- تحديث: الحرفي فقط يمكنه تعديل ملفه


-- =========================================
-- جدول معرض الصور للحرفيين
-- =========================================

select id, full_name, is_verified
from craftsman_profiles;

-- أولًا نكتب دالة لتدخل المستخدم الجديد في جدول الحرفيين
create or replace function insert_new_craftsman()
returns trigger as $$
begin
  insert into craftsman_profiles(
    user_id,
    full_name,
    whatsapp_number,
    city,
    description,
    is_verified
  ) values (
    new.id,       -- user_id من auth.users
    new.user_metadata->>'full_name',  -- إذا خزنت الاسم هنا
    new.user_metadata->>'phone',      -- رقم الهاتف
    new.user_metadata->>'city',       -- المدينة
    new.user_metadata->>'description', -- وصف
    true
  );
  return new;
end;
$$ language plpgsql;

-- إنشاء Trigger على auth.users
create trigger add_to_craftsman_profiles
after insert on auth.users
for each row
execute function insert_new_craftsman();

-- أولًا نحذف أي نسخة قديمة من الـ Trigger والدالة
drop trigger if exists add_to_craftsman_profiles on auth.users;
drop function if exists insert_new_craftsman();

-- ثم نعيد إنشاء الدالة بشكل صحيح
create or replace function insert_new_craftsman()
returns trigger as $$
begin
  insert into craftsman_profiles(
    user_id,
    full_name,
    city,
    description,
    is_verified,
    created_at,
    update_at
  ) values (
    new.id,                                 -- user_id من auth.users
    new.raw_user_meta_data->>'full_name',   -- الاسم من metadata
    new.raw_user_meta_data->>'city',        -- المدينة من metadata
    new.raw_user_meta_data->>'description', -- الوصف من metadata
    false,                                  -- التحقق false افتراضيًا
    now(),
    now()
  );
  return new;
end;
$$ language plpgsql;

-- إنشاء Trigger على auth.users
create trigger add_to_craftsman_profiles
after insert on auth.users
for each row
execute function insert_new_craftsman();

select tgname, tgrelid::regclass, tgfoid::regprocedure
from pg_trigger
where tgname = 'add_to_craftsman_profiles';

insert into craftsman_profiles(
  user_id,
  full_name,
  city,
  description,
  is_verified,
  created_at,
  updated_at
)
values (
'83bbb62e-1192-455f-a03c-90a0fbe10d41',
  'اسمي',
  'مدينتي',
  'وصفي',
  false,
  now(),
  now()
);
-- 1️⃣ حذف أي قيود قديمة على user_id
ALTER TABLE craftsman_profiles
DROP CONSTRAINT IF EXISTS craftsman_profiles_user_id_fkey;

-- 2️⃣ إنشاء foreign key صحيح مرتبط بـ auth.users
ALTER TABLE craftsman_profiles
ADD CONSTRAINT craftsman_profiles_user_id_fkey
FOREIGN KEY (user_id) REFERENCES auth.users(id)
ON DELETE CASCADE;

-- 3️⃣ إعادة ضبط الأعمدة إذا لزم
ALTER TABLE craftsman_profiles
ALTER COLUMN is_verified SET DEFAULT true,
ALTER COLUMN created_at SET DEFAULT now(),
ALTER COLUMN updated_at SET DEFAULT now();

-- 4️⃣ إنشاء أو استبدال دالة trigger لإضافة المستخدمين الجدد تلقائيًا
CREATE OR REPLACE FUNCTION insert_new_craftsman()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO craftsman_profiles(
    user_id,
    full_name,
    city,
    description,
    is_verified,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.user_metadata->>'full_name',   -- الاسم الكامل من auth
    NEW.user_metadata->>'city',        -- المدينة
    NEW.user_metadata->>'description', -- وصف شامل
    true,                              -- الحرفي يظهر معتمد تلقائيًا
    now(),
    now()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 5️⃣ إنشاء trigger على جدول auth.users بعد إدخال أي مستخدم جديد
DROP TRIGGER IF EXISTS add_to_craftsman_profiles ON auth.users;

CREATE TRIGGER add_to_craftsman_profiles
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION insert_new_craftsman();

  image_url text, -- رابط صورة (اختياري)
drop table if exists messages cascade;

create table messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references auth.users(id) on delete cascade, -- المرسل
  receiver_id uuid references auth.users(id) on delete cascade, -- المستقبل
  content text, -- نص الرسالة
  image_url text, -- رابط صورة (اختياري)
  created_at timestamptz default now()
);

-- الفهارس
create index idx_messages_sender on messages(sender_id);
create index idx_messages_receiver on messages(receiver_id);
create index idx_messages_created_at on messages(created_at);

-- تفعيل RLS
alter table messages enable row level security;

-- سياسات
create policy "Users can view their messages"
on messages for select
using (
  auth.uid() = sender_id or auth.uid() = receiver_id
);

create policy "Users can send messages"
on messages for insert
with check (
  auth.uid() = sender_id
);

create policy "Users cannot update messages"
on messages for update
using (false);

create policy "Sender can delete their messages"
on messages for delete
using (auth.uid() = sender_id);

-- إنشاء bucket خاص بالصور
insert into storage.buckets (id, name, public)
values ('chat-images', 'chat-images', false)
on conflict (id) do nothing;

-- تفعيل RLS
-- (يجب أن يكون RLS مفعّل تلقائيًا في storage.objects)

-- سياسة: السماح للمرسل (auth.uid) بإضافة صورة
create policy "Users can upload their chat images"
on storage.objects for insert
with check (
  bucket_id = 'chat-images'
  and auth.role() = 'authenticated'
);

-- سياسة: السماح للمستخدم (المرسل أو المستقبل) بقراءة الصورة
-- مبدئيًا سنبسطها: أي مستخدم مصدّق يمكنه عرض الصور
-- (يمكنك لاحقًا تخصيصها أكثر عبر metadata)
create policy "Users can view chat images"
on storage.objects for select
using (
  bucket_id = 'chat-images'
  and auth.role() = 'authenticated'
);

-- سياسة: المرسل فقط يمكنه حذف صورته
create policy "Users can delete their own chat images"
on storage.objects for delete
using (
  bucket_id = 'chat-images'
  and auth.uid()::text = (storage.foldername(name))[1] -- مقارنة مع المسار
);

-- ملاحظة: لكي تعمل سياسة الحذف بشكل صحيح
-- الأفضل عند رفع الصور أن نخزنها في مسار مثل: user_id/filename.png
-- بحيث يكون uid جزء من المسار ويسهل التحقق.

-- ==========================================
-- جدول التعليقات (Comments)
-- ==========================================
drop table if exists comments cascade;

create table comments (
    id uuid primary key default gen_random_uuid(),
    craftsman_id uuid references craftsman_profiles(id) on delete cascade, -- الحرفي الذي يُكتب له التعليق
    user_id uuid references auth.users(id) on delete cascade,                -- المستخدم الذي كتب التعليق
    content text not null,                                                   -- نص التعليق
    created_at timestamptz default now()
);

-- تفعيل RLS
alter table comments enable row level security;

-- سياسة: يمكن لأي مستخدم قراءة التعليقات لأي حرفي
create policy "Allow select comments"
on comments for select
using (true);

-- سياسة: يمكن للمستخدم المصادق كتابة تعليق لنفسه فقط
create policy "Allow insert own comments"
on comments for insert
with check (auth.uid() = user_id);

-- سياسة: لا يسمح بالتعديل أو الحذف إلا للمعلق نفسه
create policy "Allow update/delete own comments"
on comments for update
using (auth.uid() = user_id);

create policy "Allow delete own comments"
on comments for delete
using (auth.uid() = user_id);


-- ==========================================
-- جدول التقييمات (Ratings)
-- ==========================================
drop table if exists ratings cascade;

create table ratings (
    id uuid primary key default gen_random_uuid(),
    craftsman_id uuid references craftsman_profiles(id) on delete cascade, -- الحرفي الذي يُقيّم
    user_id uuid references auth.users(id) on delete cascade,                -- المستخدم الذي قام بالتقييم
    skill_rating int check (skill_rating >= 1 and skill_rating <= 5),       -- تقييم الاتقان (1-5 نجوم)
    behavior_rating int check (behavior_rating >= 1 and behavior_rating <= 5), -- تقييم التعامل (1-5 نجوم)
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- تفعيل RLS
alter table ratings enable row level security;

-- سياسة: يمكن لأي مستخدم قراءة التقييمات
create policy "Allow select ratings"
on ratings for select
using (true);

-- سياسة: يمكن للمستخدم المصادق التقييم مرة واحدة فقط لكل حرفي
create policy "Allow insert own rating"
on ratings for insert
with check (auth.uid() = user_id);

-- سياسة: يمكن للمستخدم تحديث تقييمه فقط
create policy "Allow update own rating"
on ratings for update
using (auth.uid() = user_id);

-- لا يسمح بالحذف إلا من قبل نفس المستخدم
create policy "Allow delete own rating"
on ratings for delete
using (auth.uid() = user_id);


-- ==========================================
-- Bucket للصور الخاصة بالعملاء والحرفيين
-- ==========================================
-- إنشاء Bucket خاص بالصور
insert into storage.buckets (id, name, public)
values ('craftsman-images', 'craftsman-images', false)
on conflict (id) do nothing;

-- تفعيل RLS (يفعل تلقائيًا على storage.objects)
-- سياسة: يسمح للمستخدم المصادق برفع صوره فقط
create policy "Users can upload their images"
on storage.objects for insert
with check (
    bucket_id = 'craftsman-images' AND
    auth.role() = 'authenticated'
);

-- سياسة: يمكن للمستخدم المصادق قراءة الصور
create policy "Users can read images"
on storage.objects for select
using (
    bucket_id = 'craftsman-images' AND
    auth.role() = 'authenticated'
);

-- سياسة: يمكن للمستخدم حذف صورته فقط
create policy "Users can delete own images"
on storage.objects for delete
using (
    bucket_id = 'craftsman-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
);



