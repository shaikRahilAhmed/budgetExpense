import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, UtensilsCrossed, ShoppingCart, Film, Car, Package } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const categoryIcons: Record<string, any> = {
  food_delivery: UtensilsCrossed,
  groceries: ShoppingCart,
  entertainment: Film,
  transport: Car,
  other: Package,
};

const categoryColors: Record<string, string> = {
  food_delivery: "bg-accent/20 text-accent-foreground",
  groceries: "bg-primary/10 text-primary",
  entertainment: "bg-purple-100 text-purple-700",
  transport: "bg-blue-100 text-blue-700",
  other: "bg-secondary text-secondary-foreground",
};

const Transactions = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ amount: "", category: "food_delivery", platform: "", description: "", transaction_date: new Date().toISOString().split("T")[0] });

  useEffect(() => {
    if (user) fetchTransactions();
  }, [user]);

  const fetchTransactions = async () => {
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user!.id)
      .order("transaction_date", { ascending: false });
    setTransactions(data || []);
    setLoading(false);
  };

  const addTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("transactions").insert({
      user_id: user!.id,
      amount: parseFloat(form.amount),
      category: form.category,
      platform: form.platform || null,
      description: form.description || null,
      transaction_date: form.transaction_date,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Transaction added! 💸" });
      setForm({ amount: "", category: "food_delivery", platform: "", description: "", transaction_date: new Date().toISOString().split("T")[0] });
      setOpen(false);
      fetchTransactions();
    }
  };

  const deleteTransaction = async (id: string) => {
    await supabase.from("transactions").delete().eq("id", id);
    toast({ title: "Deleted" });
    fetchTransactions();
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Transactions 💳</h1>
            <p className="text-muted-foreground">Track every rupee</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Add Transaction</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Transaction</DialogTitle>
              </DialogHeader>
              <form onSubmit={addTransaction} className="space-y-4">
                <div className="space-y-2">
                  <Label>Amount (₹)</Label>
                  <Input type="number" step="0.01" placeholder="299" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="food_delivery">🍔 Food Delivery</SelectItem>
                      <SelectItem value="groceries">🛒 Groceries</SelectItem>
                      <SelectItem value="entertainment">🎬 Entertainment</SelectItem>
                      <SelectItem value="transport">🚗 Transport</SelectItem>
                      <SelectItem value="other">📦 Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Platform</Label>
                  <Select value={form.platform} onValueChange={(v) => setForm({ ...form, platform: v })}>
                    <SelectTrigger><SelectValue placeholder="Select platform" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Swiggy">Swiggy</SelectItem>
                      <SelectItem value="Zomato">Zomato</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input placeholder="Butter Chicken Biryani combo" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={form.transaction_date} onChange={(e) => setForm({ ...form, transaction_date: e.target.value })} />
                </div>
                <Button type="submit" className="w-full">Add Transaction</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="animate-pulse text-muted-foreground text-center py-12">Loading...</div>
        ) : transactions.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <UtensilsCrossed className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No transactions yet</h3>
              <p className="text-muted-foreground mb-4">Start tracking your spending by adding your first transaction</p>
              <Button onClick={() => setOpen(true)} className="gap-2"><Plus className="w-4 h-4" /> Add First Transaction</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {transactions.map((tx, i) => {
                const Icon = categoryIcons[tx.category] || Package;
                return (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${categoryColors[tx.category] || "bg-secondary"}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium">{tx.description || tx.category.replace("_", " ")}</p>
                            <div className="flex items-center gap-2 mt-1">
                              {tx.platform && <Badge variant="secondary" className="text-xs">{tx.platform}</Badge>}
                              <span className="text-xs text-muted-foreground">{new Date(tx.transaction_date).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-lg">₹{Number(tx.amount).toLocaleString()}</span>
                          <Button variant="ghost" size="icon" onClick={() => deleteTransaction(tx.id)} className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Transactions;
