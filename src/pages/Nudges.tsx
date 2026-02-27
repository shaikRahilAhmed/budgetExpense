import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Bell, Sparkles, CheckCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const nudgeTypeColors: Record<string, string> = {
  info: "bg-primary/10 text-primary",
  caution: "bg-accent/20 text-accent-foreground",
  warning: "bg-orange-100 text-orange-700",
  critical: "bg-destructive/10 text-destructive",
};

const nudgeEmojis: Record<string, string> = {
  info: "💡",
  caution: "⚠️",
  warning: "🔥",
  critical: "🚨",
};

const Nudges = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [nudges, setNudges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchNudges();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("nudges-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "nudges", filter: `user_id=eq.${user.id}` }, (payload) => {
        setNudges((prev) => [payload.new as any, ...prev]);
        toast({ title: `${nudgeEmojis[(payload.new as any).nudge_type] || "🔔"} New nudge!`, description: (payload.new as any).message?.slice(0, 60) });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchNudges = async () => {
    const { data } = await supabase.from("nudges").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
    setNudges(data || []);
    setLoading(false);
  };

  const markAllRead = async () => {
    await supabase.from("nudges").update({ is_read: true }).eq("user_id", user!.id).eq("is_read", false);
    fetchNudges();
  };

  const generateNudge = async () => {
    try {
      const { data: profile } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
      const { data: txs } = await supabase.from("transactions").select("*").eq("user_id", user!.id).eq("category", "food_delivery");
      const spent = (txs || []).reduce((s, t) => s + Number(t.amount), 0);
      
      const { data, error } = await supabase.functions.invoke("generate-nudge", {
        body: {
          spending_amount: spent,
          budget_limit: profile?.food_delivery_budget || 2000,
          category: "food delivery",
          personality: profile?.personality || "sarcastic",
          user_name: profile?.display_name,
        },
      });
      if (error) throw error;

      await supabase.from("nudges").insert({
        user_id: user!.id,
        message: data.message,
        nudge_type: data.nudge_type,
        spending_amount: spent,
        budget_limit: profile?.food_delivery_budget || 2000,
      });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const unreadCount = nudges.filter((n) => !n.is_read).length;

  return (
    <AppLayout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Nudges 🤖</h1>
            <p className="text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread nudges` : "All caught up!"}
            </p>
          </div>
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <Button variant="outline" onClick={markAllRead} className="gap-2">
                <CheckCheck className="w-4 h-4" /> Mark All Read
              </Button>
            )}
            <Button onClick={generateNudge} className="gap-2">
              <Sparkles className="w-4 h-4" /> Generate Nudge
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="animate-pulse text-center py-12 text-muted-foreground">Loading nudges...</div>
        ) : nudges.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No nudges yet</h3>
              <p className="text-muted-foreground mb-4">Add some transactions and generate your first AI nudge!</p>
              <Button onClick={generateNudge} className="gap-2"><Sparkles className="w-4 h-4" /> Get Your First Nudge</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {nudges.map((n, i) => (
              <motion.div key={n.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className={`transition-all ${!n.is_read ? "ring-2 ring-primary/20 shadow-md" : ""}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${nudgeTypeColors[n.nudge_type] || "bg-secondary"}`}>
                        <span className="text-lg">{nudgeEmojis[n.nudge_type] || "🔔"}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="secondary" className="text-xs capitalize">{n.nudge_type}</Badge>
                          {!n.is_read && <Badge className="bg-primary text-primary-foreground text-xs">New</Badge>}
                        </div>
                        <p className="text-sm leading-relaxed">{n.message}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{new Date(n.created_at).toLocaleString()}</span>
                          {n.spending_amount && <span>₹{Number(n.spending_amount).toLocaleString()} / ₹{Number(n.budget_limit).toLocaleString()}</span>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Nudges;
