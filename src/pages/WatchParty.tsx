import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Users, Send, Copy, Play, Pause, X, MessageSquare } from "lucide-react";
import Layout from "@/components/Layout";
import VideoPlayer from "@/components/VideoPlayer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { motion } from "framer-motion";

const WatchParty = () => {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [room, setRoom] = useState<any>(null);
  const [video, setVideo] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMsg, setNewMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!roomId) return;
    const fetchRoom = async () => {
      const { data: roomData } = await supabase.from("watch_rooms").select("*").eq("id", roomId).single();
      if (!roomData) { toast.error("Room not found"); navigate("/"); return; }
      setRoom(roomData);

      if (roomData.video_id) {
        const { data: vid } = await supabase.from("videos").select("*").eq("id", roomData.video_id).single();
        if (vid) setVideo(vid);
      }

      const { data: msgs } = await supabase.from("watch_room_messages").select("*").eq("room_id", roomId).order("created_at", { ascending: true }).limit(100);
      setMessages(msgs || []);
      setLoading(false);
    };
    fetchRoom();

    // Subscribe to new messages
    const channel = supabase.channel(`room-${roomId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'watch_room_messages', filter: `room_id=eq.${roomId}` }, (payload) => {
        setMessages(prev => [...prev, payload.new]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [roomId, navigate]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim() || !user || !roomId) return;
    await supabase.from("watch_room_messages").insert({ room_id: roomId, user_id: user.id, message: newMsg.trim() });
    setNewMsg("");
  };

  const copyInviteLink = () => {
    if (!room) return;
    navigator.clipboard.writeText(`${window.location.origin}/watch-party/${roomId}`);
    toast.success("Invite link copied!");
  };

  if (loading) return <Layout><div className="flex h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div></Layout>;
  if (!room) return <Layout><div className="flex h-[60vh] items-center justify-center"><p className="text-muted-foreground">Room not found</p></div></Layout>;

  return (
    <Layout fullWidth>
      <div className="mx-auto max-w-[1800px] px-4 py-4 lg:flex lg:gap-4 lg:px-6">
        {/* Video area */}
        <div className="flex-1 min-w-0">
          {video ? (
            <VideoPlayer src={video.video_url} poster={video.thumbnail_url} title={video.title} />
          ) : (
            <div className="aspect-video rounded-xl bg-secondary flex items-center justify-center">
              <p className="text-muted-foreground">No video selected</p>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between">
            <div>
              <h1 className="font-heading text-lg font-bold text-foreground">{room.name}</h1>
              <p className="text-xs text-muted-foreground">{video?.title || "Watch Party Room"}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={copyInviteLink} className="flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20">
                <Copy className="h-4 w-4" /> Invite
              </button>
              {user?.id === room.host_id && (
                <button onClick={async () => { await supabase.from("watch_rooms").delete().eq("id", roomId); navigate("/"); toast.success("Room closed"); }} className="flex items-center gap-1.5 rounded-full bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/20">
                  <X className="h-4 w-4" /> Close
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Chat */}
        <div className="mt-4 lg:mt-0 lg:w-80 flex flex-col rounded-xl border border-border bg-card overflow-hidden" style={{ height: "calc(100vh - 120px)" }}>
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <MessageSquare className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Live Chat</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map((m, i) => (
              <div key={m.id || i} className={`rounded-lg px-3 py-2 text-sm ${m.user_id === user?.id ? "bg-primary/10 text-foreground ml-4" : "bg-secondary text-foreground mr-4"}`}>
                <p className="text-xs text-muted-foreground mb-0.5">{m.user_id === user?.id ? "You" : m.user_id?.slice(0, 6)}</p>
                <p>{m.message}</p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          {user ? (
            <form onSubmit={sendMessage} className="border-t border-border p-3 flex gap-2">
              <input value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="Type a message..." className="flex-1 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              <button type="submit" className="rounded-lg bg-primary p-2 text-primary-foreground"><Send className="h-4 w-4" /></button>
            </form>
          ) : (
            <div className="border-t border-border p-3 text-center">
              <Link to="/login" className="text-sm text-primary hover:underline">Login to chat</Link>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default WatchParty;