import { useState, useEffect, useRef } from "react";
import { Users, Crown, MessageCircle, Award, Lock, Plus, Send, Trash2, Pin, LogIn, LogOut } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const StudioFanClub = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [chatRooms, setChatRooms] = useState<any[]>([]);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [showPostForm, setShowPostForm] = useState(false);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [roomName, setRoomName] = useState("");
  const [roomDesc, setRoomDesc] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      loadAll();
    }
  }, [user]);

  useEffect(() => {
    if (!activeRoom) return;
    loadMessages(activeRoom);
    const channel = supabase
      .channel(`fan-chat-${activeRoom}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "fan_club_messages", filter: `room_id=eq.${activeRoom}` }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [activeRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadAll = async () => {
    if (!user) return;
    setLoading(true);
    const [postsRes, membersRes, roomsRes] = await Promise.all([
      supabase.from("fan_club_posts").select("*").eq("creator_id", user.id).order("is_pinned", { ascending: false }).order("created_at", { ascending: false }),
      supabase.from("fan_club_members").select("*, profiles:member_id(display_name, avatar_url, username)").eq("club_owner_id", user.id).order("joined_at", { ascending: false }),
      supabase.from("fan_club_chat_rooms").select("*").eq("owner_id", user.id).order("created_at", { ascending: false }),
    ]);
    if (postsRes.data) setPosts(postsRes.data);
    if (membersRes.data) setMembers(membersRes.data);
    if (roomsRes.data) setChatRooms(roomsRes.data);
    setLoading(false);
  };

  const loadMessages = async (roomId: string) => {
    const { data } = await supabase.from("fan_club_messages").select("*, profiles:sender_id(display_name, avatar_url)").eq("room_id", roomId).order("created_at", { ascending: true }).limit(100);
    if (data) setMessages(data);
  };

  const createPost = async () => {
    if (!user || !postTitle.trim()) return;
    const { error } = await supabase.from("fan_club_posts").insert({ creator_id: user.id, title: postTitle, content: postContent } as any);
    if (error) { toast.error("Failed to create post"); return; }
    toast.success("Post created!");
    setPostTitle(""); setPostContent(""); setShowPostForm(false);
    loadAll();
  };

  const deletePost = async (id: string) => {
    await supabase.from("fan_club_posts").delete().eq("id", id);
    toast.success("Post deleted");
    loadAll();
  };

  const togglePin = async (id: string, pinned: boolean) => {
    await supabase.from("fan_club_posts").update({ is_pinned: !pinned } as any).eq("id", id);
    toast.success(pinned ? "Unpinned" : "Pinned!");
    loadAll();
  };

  const createRoom = async () => {
    if (!user || !roomName.trim()) return;
    const { error } = await supabase.from("fan_club_chat_rooms").insert({ owner_id: user.id, name: roomName, description: roomDesc } as any);
    if (error) { toast.error("Failed to create room"); return; }
    toast.success("Chat room created!");
    setRoomName(""); setRoomDesc(""); setShowRoomForm(false);
    loadAll();
  };

  const deleteRoom = async (id: string) => {
    await supabase.from("fan_club_chat_rooms").delete().eq("id", id);
    toast.success("Room deleted");
    if (activeRoom === id) setActiveRoom(null);
    loadAll();
  };

  const sendMessage = async () => {
    if (!user || !activeRoom || !newMessage.trim()) return;
    const { error } = await supabase.from("fan_club_messages").insert({ room_id: activeRoom, sender_id: user.id, message: newMessage } as any);
    if (error) { toast.error("Failed to send"); return; }
    setNewMessage("");
  };

  const removeMember = async (id: string) => {
    await supabase.from("fan_club_members").delete().eq("id", id);
    toast.success("Member removed");
    loadAll();
  };

  const tierBadge = (tier: string) => {
    const map: Record<string, string> = { gold: "🥇", silver: "🥈", bronze: "🥉" };
    return map[tier] || "🥉";
  };

  const updateTier = async (id: string, tier: string) => {
    await supabase.from("fan_club_members").update({ tier } as any).eq("id", id);
    toast.success(`Tier updated to ${tier}`);
    loadAll();
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <LogIn className="h-12 w-12 text-muted-foreground" />
        <p className="mt-4 text-lg font-semibold text-foreground">Login required</p>
        <p className="text-sm text-muted-foreground">Please log in to manage your Fan Club.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Fan Club & Community</h1>
      <p className="mt-1 text-sm text-muted-foreground">Build exclusive communities for your loyal followers</p>

      <div className="mt-6 grid gap-4 grid-cols-2 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Members</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{members.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Posts</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{posts.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Chat Rooms</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{chatRooms.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Messages</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{messages.length}</p>
        </div>
      </div>

      <Tabs defaultValue="members" className="mt-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="exclusive">Exclusive Content</TabsTrigger>
          <TabsTrigger value="chat">Chat Rooms</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
        </TabsList>

        {/* Members Tab */}
        <TabsContent value="members" className="mt-4">
          {members.length === 0 ? (
            <div className="flex flex-col items-center py-12">
              <Users className="h-12 w-12 text-muted-foreground" />
              <p className="mt-4 font-semibold text-foreground">No members yet</p>
              <p className="text-sm text-muted-foreground">Share your channel to attract fans!</p>
            </div>
          ) : (
            <div className="rounded-xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-secondary/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Member</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Tier</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Joined</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {members.map((m: any) => (
                    <tr key={m.id}>
                      <td className="px-4 py-3 font-medium text-foreground flex items-center gap-2">
                        {m.profiles?.avatar_url ? (
                          <img src={m.profiles.avatar_url} className="h-7 w-7 rounded-full object-cover" />
                        ) : (
                          <div className="h-7 w-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                            {(m.profiles?.display_name || "?")[0]}
                          </div>
                        )}
                        {m.profiles?.display_name || "Unknown"}
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <select
                          value={m.tier}
                          onChange={(e) => updateTier(m.id, e.target.value)}
                          className="rounded border border-border bg-secondary px-2 py-1 text-xs text-foreground"
                        >
                          <option value="bronze">🥉 Bronze</option>
                          <option value="silver">🥈 Silver</option>
                          <option value="gold">🥇 Gold</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{new Date(m.joined_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => removeMember(m.id)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* Exclusive Content Tab */}
        <TabsContent value="exclusive" className="mt-4">
          {!showPostForm ? (
            <button onClick={() => setShowPostForm(true)} className="mb-4 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Plus className="h-4 w-4" /> Create Post
            </button>
          ) : (
            <div className="mb-4 rounded-xl border border-border bg-card p-4 space-y-3">
              <input
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Post title..."
                className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <textarea
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                placeholder="Write exclusive content for your fans..."
                rows={4}
                className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
              <div className="flex gap-2">
                <button onClick={createPost} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Publish</button>
                <button onClick={() => { setShowPostForm(false); setPostTitle(""); setPostContent(""); }} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-secondary">Cancel</button>
              </div>
            </div>
          )}

          {posts.length === 0 && !showPostForm ? (
            <div className="flex flex-col items-center py-12">
              <Lock className="h-12 w-12 text-muted-foreground" />
              <h2 className="mt-4 font-heading text-lg font-bold text-foreground">No exclusive content yet</h2>
              <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">Post exclusive videos, behind-the-scenes content, and early access for your fan club members.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {posts.map((p: any) => (
                <div key={p.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        {p.is_pinned && <Pin className="h-3.5 w-3.5 text-primary" />}
                        <h3 className="font-semibold text-foreground">{p.title}</h3>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">{p.content}</p>
                      <p className="mt-2 text-[10px] text-muted-foreground">{new Date(p.created_at).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <button onClick={() => togglePin(p.id, p.is_pinned)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground" title={p.is_pinned ? "Unpin" : "Pin"}>
                        <Pin className="h-4 w-4" />
                      </button>
                      <button onClick={() => deletePost(p.id)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Chat Rooms Tab */}
        <TabsContent value="chat" className="mt-4">
          {activeRoom ? (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-border bg-secondary/50 px-4 py-3">
                <p className="font-semibold text-foreground text-sm">{chatRooms.find((r: any) => r.id === activeRoom)?.name || "Chat"}</p>
                <button onClick={() => { setActiveRoom(null); setMessages([]); }} className="text-xs text-muted-foreground hover:text-foreground">← Back</button>
              </div>
              <div className="h-72 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-8">No messages yet. Start the conversation!</p>
                )}
                {messages.map((msg: any) => (
                  <div key={msg.id} className={`flex gap-2 ${msg.sender_id === user?.id ? "flex-row-reverse" : ""}`}>
                    <div className={`max-w-[70%] rounded-xl px-3 py-2 text-sm ${msg.sender_id === user?.id ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
                      <p className="text-[10px] font-medium opacity-70 mb-0.5">{msg.profiles?.display_name || "User"}</p>
                      <p>{msg.message}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="flex items-center gap-2 border-t border-border p-3">
                <input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button onClick={sendMessage} className="rounded-lg bg-primary p-2 text-primary-foreground hover:opacity-90">
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {!showRoomForm ? (
                <button onClick={() => setShowRoomForm(true)} className="mb-4 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                  <Plus className="h-4 w-4" /> Create Room
                </button>
              ) : (
                <div className="mb-4 rounded-xl border border-border bg-card p-4 space-y-3">
                  <input
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder="Room name..."
                    className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <input
                    value={roomDesc}
                    onChange={(e) => setRoomDesc(e.target.value)}
                    placeholder="Description (optional)..."
                    className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <div className="flex gap-2">
                    <button onClick={createRoom} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Create</button>
                    <button onClick={() => { setShowRoomForm(false); setRoomName(""); setRoomDesc(""); }} className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-secondary">Cancel</button>
                  </div>
                </div>
              )}

              {chatRooms.length === 0 && !showRoomForm ? (
                <div className="flex flex-col items-center py-12">
                  <MessageCircle className="h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 font-semibold text-foreground">No chat rooms</p>
                  <p className="text-sm text-muted-foreground">Create a room to chat with your fans!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {chatRooms.map((room: any) => (
                    <div key={room.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <MessageCircle className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{room.name}</p>
                          <p className="text-xs text-muted-foreground">{room.description || "No description"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setActiveRoom(room.id)} className="rounded-full border border-border px-4 py-1.5 text-xs font-medium text-foreground hover:bg-secondary">Enter</button>
                        <button onClick={() => deleteRoom(room.id)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </TabsContent>

        {/* Badges Tab */}
        <TabsContent value="badges" className="mt-4">
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
            {[
              { name: "Gold Member", icon: "🥇", requirement: "6+ months membership" },
              { name: "Silver Member", icon: "🥈", requirement: "3+ months membership" },
              { name: "Bronze Member", icon: "🥉", requirement: "New member" },
              { name: "Top Contributor", icon: "⭐", requirement: "100+ messages" },
              { name: "Early Supporter", icon: "💎", requirement: "First 50 members" },
              { name: "Super Fan", icon: "❤️", requirement: "Attended 5+ live streams" },
            ].map((badge) => (
              <div key={badge.name} className="rounded-xl border border-border bg-card p-4 text-center">
                <span className="text-3xl">{badge.icon}</span>
                <p className="mt-2 font-semibold text-foreground text-sm">{badge.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{badge.requirement}</p>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudioFanClub;
