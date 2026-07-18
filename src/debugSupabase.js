// اختبار اتّصال Supabase ووجود الباكت و auth
import { supabase } from "./api/supabaseClient";

(async () => {
  console.log("=== اختبار Supabase ===");
  // 1) تحقق من المستخدم المسجل
  const { data: userData, error: userErr } = await supabase.auth.getUser();
  console.log("userData:", userData, "userErr:", userErr);

  // 2) تحقق من الباكت (profile_pictures)
  try {
    const { data: listData, error: listErr } = await supabase.storage.from("profile_pictures").list("", { limit: 1 });
    console.log("bucket profile_pictures listData:", listData, "listErr:", listErr);
  } catch (e) {
    console.error("خطأ عند فحص الباكت:", e);
  }
})();