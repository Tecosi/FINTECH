import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { ArrowLeft, Search, AlertCircle, Factory } from "lucide-react";
import { useEffect, useState } from "react";

interface Observation {
  id: string;
  date: string;
  creneau: string;
  processActivite: string;
  etapeWorkflow: string;
  atelier: string;
  referent: string;
  outilPrincipal: string;
  outilsSecondaires: string;
  contournement: string;
  descriptionContournement: string;
  causeProbable: string;
  titre: string;
  remarques: string;
  quickWin: string;
  impact: string;
  effort: string;
}

export default function Observations() {
  const [observations, setObservations] = useState<Observation[]>([]);
  const [filteredObs, setFilteredObs] = useState<Observation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAtelier, setFilterAtelier] = useState<string>("all");

  useEffect(() => {
    fetch("/data/FINTECH_Observations_Export.csv")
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
            return obj as Observation;
          });
        
        setObservations(data);
        setFilteredObs(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading observations:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    let filtered = observations;
    
    if (searchTerm) {
      filtered = filtered.filter(obs => 
        obs.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        obs.remarques?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        obs.processActivite?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterAtelier !== "all") {
      filtered = filtered.filter(obs => obs.atelier === filterAtelier);
    }
    
    setFilteredObs(filtered);
  }, [searchTerm, filterAtelier, observations]);

  const ateliers = ["all", ...Array.from(new Set(observations.map(o => o.atelier).filter(Boolean)))];

  const getImpactColor = (impact: string) => {
    if (impact === "Fort") return "text-red-500";
    if (impact === "Moyen") return "text-orange-500";
    return "text-yellow-500";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Chargement des observations...</p>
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
                  Observations Terrain
                </h1>
                <p className="text-muted-foreground mt-1">
                  {observations.length} observations collectées lors de l'étude terrain IT
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        {/* Filters */}
        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher dans les observations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {ateliers.map(atelier => (
              <Button
                key={atelier}
                variant={filterAtelier === atelier ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterAtelier(atelier)}
              >
                {atelier === "all" ? "Tous" : atelier}
              </Button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold">{filteredObs.length}</p>
                <p className="text-sm text-muted-foreground">Observations</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-red-500">
                  {filteredObs.filter(o => o.impact === "Fort").length}
                </p>
                <p className="text-sm text-muted-foreground">Impact Fort</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-500">
                  {filteredObs.filter(o => o.impact === "Moyen").length}
                </p>
                <p className="text-sm text-muted-foreground">Impact Moyen</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-500">
                  {filteredObs.filter(o => o.quickWin === "Oui").length}
                </p>
                <p className="text-sm text-muted-foreground">Quick Wins</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Observations List */}
        <div className="space-y-4">
          {filteredObs.map((obs, idx) => (
            <Card key={idx} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {obs.quickWin === "Oui" && (
                        <Badge className="bg-green-500 text-white">Quick Win</Badge>
                      )}
                      <Badge variant="outline">{obs.atelier}</Badge>
                      <Badge variant="secondary">{obs.etapeWorkflow}</Badge>
                      {obs.impact && (
                        <Badge variant="outline" className={getImpactColor(obs.impact)}>
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {obs.impact}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg">{obs.titre}</CardTitle>
                    <CardDescription className="mt-2">
                      {obs.processActivite}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {obs.remarques && (
                  <div className="mb-4 p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">{obs.remarques}</p>
                  </div>
                )}
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Référent</p>
                    <p className="font-medium">{obs.referent}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Outil Principal</p>
                    <p className="font-medium">{obs.outilPrincipal}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Cause Probable</p>
                    <p className="font-medium">{obs.causeProbable}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredObs.length === 0 && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-muted-foreground">
                <Factory className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune observation ne correspond aux critères de recherche.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
