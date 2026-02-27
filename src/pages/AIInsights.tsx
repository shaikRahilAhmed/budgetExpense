import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Brain, TrendingUp, Loader2 } from "lucide-react";

const AIInsights = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateAnalysis = async () => {
    setLoading(true);
    try {
      const [{ data: txs }, { data: profile }] = await Promise.all([
        supabase.from("transactions").select("*").eq("user_id", user!.id).order("transaction_date", { ascending: false }).limit(50),
        supabase.from("profiles").select("*").eq("user_id", user!.id).single(),
      ]);

      if (!txs || txs.length === 0) {
        toast({ title: "Add some transactions first!", variant: "destructive" });
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.functions.invoke("analyze-spending", {
        body: {
          transactions: txs,
          budget_limit: profile?.food_delivery_budget || 2000,
          personality: profile?.personality || "sarcastic",
        },
      });
      if (error) throw error;
      setAnalysis(data.analysis);
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">AI Insights 🧠</h1>
          <p className="text-muted-foreground">Deep analysis of your spending patterns</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6 text-center">
              <Brain className="w-8 h-8 mx-auto mb-2 text-primary" />
              <h3 className="font-semibold text-sm">Pattern Detection</h3>
              <p className="text-xs text-muted-foreground mt-1">AI identifies your spending habits</p>
            </CardContent>
          </Card>
          <Card className="bg-accent/10 border-accent/20">
            <CardContent className="pt-6 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-accent-foreground" />
              <h3 className="font-semibold text-sm">Trend Analysis</h3>
              <p className="text-xs text-muted-foreground mt-1">Track spending velocity over time</p>
            </CardContent>
          </Card>
          <Card className="bg-secondary border-border">
            <CardContent className="pt-6 text-center">
              <Sparkles className="w-8 h-8 mx-auto mb-2 text-foreground" />
              <h3 className="font-semibold text-sm">Smart Predictions</h3>
              <p className="text-xs text-muted-foreground mt-1">Forecast month-end spending</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Spending Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analysis ? (
              <div className="prose prose-sm max-w-none">
                <div className="whitespace-pre-wrap text-sm leading-relaxed">{analysis}</div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Brain className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                <p className="text-muted-foreground mb-4">Click below to generate AI-powered insights from your spending data</p>
              </div>
            )}
            <Button onClick={generateAnalysis} disabled={loading} className="w-full mt-4 gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? "Analyzing..." : analysis ? "Refresh Analysis" : "Generate Insights"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default AIInsights;
