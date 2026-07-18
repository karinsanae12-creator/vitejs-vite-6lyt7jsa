import React, { useState, useEffect } from "react";
import { supabase } from "../api/supabaseClient";

export default function ChatBox({ conversationId, user, craftsman }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  // تحميل الرسائل عند فتح المحادثة
  useEffect(() => {
    const loadMessages = async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (error) console.error(error);
      else setMessages(data);
    };

    loadMessages();

    // الاشتراك في التحديثات الفورية
    const channel = supabase
      .channel("chat-room")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          if (payload.new.conversation_id === conversationId) {
            setMessages((prev) => [...prev, payload.new]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  // إرسال رسالة جديدة
  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    const { error } = await supabase.from("messages").insert([
      {
        conversation_id: conversationId,
        sender_id: user.id,
        receiver_id: craftsman.id,
        content: newMessage,
      },
    ]);

    if (error) console.error(error);
    else setNewMessage("");
  };

  return (
    <div className="w-full max-w-lg mx-auto p-4 border rounded-2xl shadow bg-white" dir="rtl">
      <div className="h-80 overflow-y-auto p-2 border-b">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`my-2 p-2 rounded-lg max-w-xs ${
              msg.sender_id === user.id
                ? "bg-blue-500 text-white ml-auto"
                : "bg-gray-200 text-black mr-auto"
            }`}
          >
            {msg.content}
          </div>
        ))}
      </div>

      <div className="flex mt-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="اكتب رسالتك..."
          className="flex-grow border rounded-full px-3 py-2 text-sm"
        />
        <button
          onClick={sendMessage}
          className="ml-2 bg-blue-600 text-white px-4 py-2 rounded-full"
        >
          إرسال
        </button>
      </div>
    </div>
  );
}