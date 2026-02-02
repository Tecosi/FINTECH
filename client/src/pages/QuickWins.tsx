import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowLeft, TrendingUp, Clock, Target, User } from "lucide-react";
import { useEffect, useState } from "react";

interface QuickWin {
  id: string;
  titre: string;
  description: string;
  process: string;
  cause: string;
  impact: string;
  effort: string;
  owner: string;
  echeance: string;
  statut: string;
  priorite: string;
  score: number;
}

export default function QuickWins() {
  const [quickWins, setQuickWins] = useState<QuickWin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/data/FINTECH_QuickWins_Export.csv")
      .then(res => res.text())
      .then(csv => {
        const lines = csv.split("\n");
        const headers = lines[0].split(";").map(h => h.trim().replace(/"/g, ""));
        
        const data = lines.slice(1)
          .filter(line => line.trim())
          .map(line => {
            const values = line.split(";").map(v => v.trim().replace(/"/g, ""));
            const obj: any = {};
            headers.forEach((header, idx) => {
              obj[header] = values[idx] || "";
            });
            
            // Calculate score (lower is better)
            const impactScore = obj.Impact === "Fort" ? 3 : obj.Impact === "Moyen" ? 2 : 1;
            const effortScore = obj.Effort?.includes("Formation") ? 1 : 
                               obj.Effort?.includes("Mini-chantier") ? 2 : 3;
            obj.score = effortScore * 10 + (4 - impactScore);
            
            return obj as QuickWin;
          })
          .sort((a, b) => a.score - b.score);
        
        setQuickWins(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading Quick Wins:", err);
        setLoading(false);
      });
  }, []);

  const getPriorityColor = (score: number) => {
    if (score <= 15) return "bg-red-500";
    if (score <= 25) return "bg-orange-500";
    return "bg-yellow-500";
  };

  const getPriorityLabel = (score: number) => {
    if (score <= 15) return "CRITIQUE";
    if (score <= 25) return "Haute";
    return "Moyenne";
  };

  const getImpactBadge = (impact: string) => {
    if (impact === "Fort") return <Badge variant="destructive">Impact Fort</Badge>;
    if (impact === "Moyen") return <Badge variant="secondary">Impact Moyen</Badge>;
    return <Badge variant="outline">Impact Faible</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Chargement des Quick Wins...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                  Quick Wins Identifiés
                </h1>
                <p className="text-muted-foreground mt-1">
                  {quickWins.length} opportunités d'amélioration à fort impact
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        <div className="mb-8">
          <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0">
            <CardHeader>
              <CardTitle className="text-2xl">Matrice Impact / Effort</CardTitle>
              <CardDescription className="text-blue-50">
                Les Quick Wins sont classés par score de priorité (Impact vs Effort). 
                Plus le score est bas, plus la priorité est élevée.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="space-y-4">
          {quickWins.map((qw, idx) => (
            <Card key={idx} className={`border-l-4 hover:shadow-lg transition-shadow ${getPriorityColor(qw.score)}`}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Badge className={`${getPriorityColor(qw.score)} text-white`}>
                        {getPriorityLabel(qw.score)}
                      </Badge>
                      <Badge variant="outline">Score: {qw.score}</Badge>
                      {getImpactBadge(qw.impact)}
                    </div>
                    <CardTitle className="text-xl mb-2">{qw.titre}</CardTitle>
                    <CardDescription className="text-base text-foreground">
                      {qw.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Processus</p>
                      <p className="text-sm font-medium">{qw.process}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Effort</p>
                      <p className="text-sm font-medium">{qw.effort}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Owner</p>
                      <p className="text-sm font-medium">{qw.owner || "À définir"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Échéance</p>
                      <p className="text-sm font-medium">{qw.echeance || "À définir"}</p>
                    </div>
                  </div>
                </div>
                {qw.cause && (
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Cause probable</p>
                    <p className="text-sm">{qw.cause}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
