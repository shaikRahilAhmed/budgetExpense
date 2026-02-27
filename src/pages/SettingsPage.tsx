import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Save, User, Wallet, MessageSquare } from "lucide-react";

const personalities = [
  { value: "sarcastic", label: "😏 Sarcastic Roaster", desc: "Witty burns with love" },
  { value: "friendly", label: "🤗 Friendly Buddy", desc: "Warm and supportive" },
  { value: "strict", label: "👨‍👧 Strict Parent", desc: "Indian parent energy" },
  { value: "gen_z", label: "🤙 Gen-Z Meme Lord", desc: "Internet slang vibes" },
  { value: "bollywood", label: "🎬 Bollywood Drama", desc: "Filmy dialogues" },
];

const SettingsPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("user_id", user!.id).single();
    setProfile(data);
    setLoading(false);
  };

  const saveProfile = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: profile.display_name,
        monthly_budget: profile.monthly_budget,
        food_delivery_budget: profile.food_delivery_budget,
        personality: profile.personality,
      })
      .eq("user_id", user!.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Settings saved! ✅" });
    }
    setSaving(false);
  };

  if (loading) return <AppLayout><div className="flex items-center justify-center h-full animate-pulse">Loading...</div></AppLayout>;

  return (
    <AppLayout>
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Settings ⚙️</h1>
          <p className="text-muted-foreground">Configure your budget and nudge preferences</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><User className="w-5 h-5" /> Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Display Name</Label>
              <Input value={profile?.display_name || ""} onChange={(e) => setProfile({ ...profile, display_name: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><Wallet className="w-5 h-5" /> Budget Limits</CardTitle>
            <CardDescription>Set your monthly spending limits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Monthly Budget (₹)</Label>
              <Input type="number" value={profile?.monthly_budget || ""} onChange={(e) => setProfile({ ...profile, monthly_budget: parseFloat(e.target.value) })} />
            </div>
            <div className="space-y-2">
              <Label>Food Delivery Budget (₹)</Label>
              <Input type="number" value={profile?.food_delivery_budget || ""} onChange={(e) => setProfile({ ...profile, food_delivery_budget: parseFloat(e.target.value) })} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><MessageSquare className="w-5 h-5" /> Nudge Personality</CardTitle>
            <CardDescription>Choose how your AI budget buddy talks to you</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {personalities.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setProfile({ ...profile, personality: p.value })}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    profile?.personality === p.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <p className="font-medium text-sm">{p.label}</p>
                  <p className="text-xs text-muted-foreground mt-1">{p.desc}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button onClick={saveProfile} disabled={saving} className="w-full gap-2" size="lg">
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
