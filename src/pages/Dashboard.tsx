import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Wallet, UtensilsCrossed, Bell, Sparkles, IndianRupee } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { useToast } from "@/hooks/use-toast";

const COLORS = ["hsl(155, 70%, 40%)", "hsl(200, 80%, 50%)", "hsl(35, 95%, 55%)", "hsl(280, 60%, 55%)", "hsl(0, 75%, 55%)"];

const Dashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [nudges, setNudges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    const [profileRes, txRes, nudgeRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("user_id", user!.id).single(),
      supabase.from("transactions").select("*").eq("user_id", user!.id).order("transaction_date", { ascending: false }),
      supabase.from("nudges").select("*").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(5),
    ]);
    setProfile(profileRes.data);
    setTransactions(txRes.data || []);
    setNudges(nudgeRes.data || []);
    setLoading(false);
  };

  const totalSpent = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
  const foodDeliverySpent = transactions.filter((t) => t.category === "food_delivery").reduce((sum, t) => sum + Number(t.amount), 0);
  const budget = profile?.food_delivery_budget || 2000;
  const percentUsed = Math.round((foodDeliverySpent / budget) * 100);

  const generateNudge = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("generate-nudge", {
        body: {
          spending_amount: foodDeliverySpent,
          budget_limit: budget,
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
        spending_amount: foodDeliverySpent,
        budget_limit: budget,
      });

      toast({ title: "🔔 New Nudge!", description: data.message });
      fetchData();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  // Chart data
  const categoryData = ["food_delivery", "groceries", "entertainment", "transport", "other"].map((cat) => ({
    name: cat.replace("_", " "),
    value: transactions.filter((t) => t.category === cat).reduce((s, t) => s + Number(t.amount), 0),
  })).filter((d) => d.value > 0);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toISOString().split("T")[0];
    const dayTxs = transactions.filter((t) => t.transaction_date.startsWith(dateStr));
    return {
      day: date.toLocaleDateString("en", { weekday: "short" }),
      amount: dayTxs.reduce((s, t) => s + Number(t.amount), 0),
    };
  });

  const platformData = ["Swiggy", "Zomato", "Other"].map((p) => ({
    name: p,
    value: transactions.filter((t) => (t.platform || "Other") === p).reduce((s, t) => s + Number(t.amount), 0),
  })).filter((d) => d.value > 0);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-full">
          <div className="animate-pulse text-muted-foreground">Loading your dashboard...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Hey, {profile?.display_name || "there"}! 👋</h1>
            <p className="text-muted-foreground">Here's your spending snapshot</p>
          </div>
          <Button onClick={generateNudge} className="gap-2">
            <Sparkles className="w-4 h-4" />
            Get AI Nudge
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <IndianRupee className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Spent</p>
                    <p className="text-2xl font-bold">₹{totalSpent.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                    <UtensilsCrossed className="w-5 h-5 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Food Delivery</p>
                    <p className="text-2xl font-bold">₹{foodDeliverySpent.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                    {percentUsed > 80 ? <TrendingUp className="w-5 h-5 text-destructive" /> : <TrendingDown className="w-5 h-5 text-primary" />}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Budget Used</p>
                    <p className="text-2xl font-bold">{percentUsed}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Bell className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Nudges</p>
                    <p className="text-2xl font-bold">{nudges.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Budget Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Food Delivery Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>₹{foodDeliverySpent.toLocaleString()} spent</span>
                <span>₹{budget.toLocaleString()} budget</span>
              </div>
              <Progress value={Math.min(percentUsed, 100)} className="h-3" />
              <div className="flex gap-2">
                {percentUsed >= 100 && <Badge variant="destructive">Over Budget! 🚨</Badge>}
                {percentUsed >= 80 && percentUsed < 100 && <Badge className="bg-accent text-accent-foreground">Almost There! ⚠️</Badge>}
                {percentUsed < 80 && <Badge className="bg-primary text-primary-foreground">On Track ✅</Badge>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Last 7 Days Spending</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={last7Days}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="amount" fill="hsl(155, 70%, 40%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">By Category</CardTitle>
            </CardHeader>
            <CardContent>
              {categoryData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={categoryData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {categoryData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                  No transactions yet. Add some to see the breakdown!
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Nudges */}
        {nudges.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Nudges 🤖</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {nudges.slice(0, 3).map((n) => (
                <div key={n.id} className="p-3 rounded-lg bg-secondary/50 text-sm">
                  <p>{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(n.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
};

export default Dashboard;
