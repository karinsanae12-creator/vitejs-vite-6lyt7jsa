import React, { useEffect, useState } from "react";
import { supabase } from "../api/supabaseClient";

export default function ChatPage() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [messageCount, setMessageCount] = useState(0);
  const [bookingStatus, setBookingStatus] = useState("none");

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    const fetchConversations = async () => {
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .or(`client_id.eq.${currentUser.id},craftsman_id.eq.${currentUser.id}`)
        .order("updated_at", { ascending: false });

      if (!error) setConversations(data || []);
    };

    fetchConversations();
  }, [currentUser]);

  useEffect(() => {
    if (!selectedConversation) return;

    const fetchMessages = async () => {
      const { data, error, count } = await supabase
        .from("messages")
        .select("*", { count: "exact" })
        .eq("conversation_id", selectedConversation.id)
        .order("created_at", { ascending: true });

      if (!error) {
        setMessages(data || []);
        setMessageCount(count || 0);
      }
    };

    fetchMessages();

    // جلب حالة الحجز للعميل
    const fetchBooking = async () => {
      if (!currentUser) return;
      const { data: bookingData } = await supabase
        .from("bookings")
        .select("status")
        .eq("client_id", currentUser.id)
        .eq("craftsman_id", selectedConversation.craftsman_id)
        .maybeSingle();
      setBookingStatus(bookingData?.status ?? "none");
    };
    fetchBooking();

    const channel = supabase
      .channel(`messages-${selectedConversation.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${selectedConversation.id}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
          setMessageCount((c) => c + 1);
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [selectedConversation, currentUser]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !currentUser) return;

    if (bookingStatus !== "paid" && messageCount >= 5) {
      alert("لقد وصلت للحد الأقصى (5 رسائل). يرجى الحجز لمتابعة المحادثة.");
      return;
    }

    const { data: inserted, error } = await supabase
      .from("messages")
      .insert({
        conversation_id: selectedConversation.id,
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
  };

  return (
    <div className="flex h-screen">
      <div className="w-1/3 border-r border-gray-300 p-4 overflow-y-auto">
        <h2 className="text-lg font-bold mb-4">محادثاتك</h2>
        {conversations.length === 0 ? (
          <p className="text-gray-500">لا توجد محادثات</p>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => setSelectedConversation(conv)}
              className={`p-3 mb-2 rounded cursor-pointer ${
                selectedConversation?.id === conv.id ? "bg-blue-100" : "hover:bg-gray-100"
              }`}
            >
              المحادثة #{conv.id}
            </div>
          ))
        )}
      </div>

      <div className="w-2/3 flex flex-col">
        {selectedConversation ? (
          <>
            <div className="flex-1 p-4 overflow-y-auto">
              {messages.length === 0 ? (
                <p className="text-gray-500">لا توجد رسائل</p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`mb-2 p-2 rounded max-w-xs ${
                      msg.sender_client ? "bg-blue-500 text-white ml-auto" : "bg-gray-200 text-gray-800 mr-auto"
                    }`}
                  >
                    {msg.content}
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="اكتب رسالتك..."
                className="flex-1 border rounded px-3 py-2"
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button
                onClick={sendMessage}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                إرسال
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            اختر محادثة من القائمة
          </div>
        )}
      </div>
    </div>
  );
}