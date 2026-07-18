import React, { useState } from "react";
import { useParams } from "react-router-dom";
import useChatMessages from "../hooks/useChatMessages";
import { supabase } from "../api/supabaseClient";

export default function ChatPage() {
  const { userId } = useParams(); // id الحرفي الذي نريد مراسلته
  const messages = useChatMessages(userId);
  const [newMessage, setNewMessage] = useState("");

  const sendMessage = async () => {
    if (!newMessage) return;

    const userResponse = await supabase.auth.getUser();
    const currentUser = userResponse.data.user;

    if (!currentUser) return alert("يجب تسجيل الدخول أولاً!");

    const { error } = await supabase.from("messages").insert([
      {
        sender_id: currentUser.id,
        receiver_id: userId,
        content: newMessage,
      },
    ]);

    if (error) {
      console.error("خطأ عند إرسال الرسالة:", error.message);
    } else {
      setNewMessage("");
    }
  };

  return (
    <div dir="rtl" className="bg-gray-100 min-h-screen p-6 flex flex-col">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow flex-1 flex flex-col p-4">
        <h2 className="text-xl font-bold text-blue-600 mb-4">المحادثة</h2>

        {/* صندوق الرسائل */}
        <div className="flex-1 overflow-y-auto mb-4 space-y-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-2 rounded-lg max-w-xs break-words ${
                msg.sender_id === supabase.auth.getUser()?.data?.user?.id
                  ? "bg-blue-400 text-white self-end"
                  : "bg-gray-200 self-start"
              }`}
            >
              {msg.content}
            </div>
          ))}
        </div>

        {/* إدخال الرسالة */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="اكتب رسالتك هنا..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1 p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-400"
          />
          <button
            onClick={sendMessage}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition"
          >
            إرسال
          </button>
        </div>
      </div>
    </div>
  );
}