import React, { useEffect, useRef, useState } from "react";
import { supabase } from "../api/supabaseClient";
import "./ChatWindow.css";

export default function ChatWindow({ 
  conversationId, 
  craftsmanProfile, 
  currentUser, 
  bookingStatus,
  onBack
}) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [messageCount, setMessageCount] = useState(0);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!conversationId) return;

    const fetchMessages = async () => {
      const { data, error, count } = await supabase
        .from("messages")
        .select("*", { count: "exact" })
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (!error) {
        setMessages(data || []);
        setMessageCount(count || 0);
        setTimeout(() => scrollToBottom(), 50);
      }
    };

    fetchMessages();

    const channel = supabase
      .channel(`messages_window_${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
          setMessageCount((c) => c + 1);
          setTimeout(() => scrollToBottom(), 30);
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [conversationId]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !currentUser) return;

    if (bookingStatus !== "paid" && messageCount >= 5) {
      alert("لقد وصلت للحد الأقصى (5 رسائل). يرجى الحجز لمتابعة المحادثة.");
      return;
    }

    const { data: inserted, error } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        content: newMessage.trim(),
        sender_client: true
      })
      .select()
      .single();

    if (error) {
      console.error("خطأ عند الإرسال:", error.message);
      return;
    }

    setMessages((prev) => [...prev, inserted]);
    setMessageCount((c) => c + 1);
    setNewMessage("");
    setTimeout(() => scrollToBottom(), 20);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="cw-container">
      <div className="cw-header">
        {onBack && <button className="cw-back" onClick={onBack}>←</button>}
        <div>
          <h2>{craftsmanProfile.full_name}</h2>
          <span className="cw-subtitle">
            {craftsmanProfile.city} • {craftsmanProfile.years_experience ?? "-"} سنة خبرة
          </span>
        </div>
      </div>

      <div className="cw-body">
        {messages.length === 0 ? (
          <div className="cw-empty">لا توجد رسائل بعد — ابدأ المحادثة الآن</div>
        ) : (
          messages.map((msg) => {
            const mine = msg.sender_client === true;
            return (
              <div key={msg.id} className={`cw-msg ${mine ? "sent" : "recv"}`}>
                {msg.content}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="cw-footer">
        <input
          dir="rtl"
          placeholder="اكتب رسالتك..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button className="cw-send" onClick={sendMessage}>➤</button>
      </div>
    </div>
  );
}