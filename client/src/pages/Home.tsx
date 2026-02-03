import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { FileText, TrendingUp, AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Home() {
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [, setLocation] = useLocation();

  // Charger les processus depuis la base de données
  const { data: processus, isLoading: processusLoading } = trpc.processus.list.useQuery();

  const stats = [
    { label: "Processus Cartographiés", value: "8", icon: FileText, color: "text-blue-600" },
    { label: "Quick Wins Identifiés", value: "9", icon: TrendingUp, color: "text-green-600" },
    { label: "Observations Terrain", value: "23", icon: AlertCircle, color: "text-orange-600" },
  ];

  // Filtrer les processus par catégorie
  const processusMetier = processus?.filter(p => p.categorie === 'metier') || [];
  const processusSupport = processus?.filter(p => p.categorie === 'support') || [];
  const processusPilotage = processus?.filter(p => p.categorie === 'pilotage') || [];

  // Fonction pour calculer un pourcentage de complétion basé sur les champs remplis
  const calculateCompletion = (proc: any) => {
    let total = 0;
    let filled = 0;

    // Vérifier les champs principaux
    if (proc.responsable) { filled++; total++; } else { total++; }
    if (proc.objectif) { filled++; total++; } else { total++; }
    if (proc.description) { filled++; total++; } else { total++; }
    
    // Vérifier les tableaux
    const entrees = typeof proc.entrees === 'string' ? JSON.parse(proc.entrees) : proc.entrees;
    const sorties = typeof proc.sorties === 'string' ? JSON.parse(proc.sorties) : proc.sorties;
    const documents = typeof proc.documents === 'string' ? JSON.parse(proc.documents) : proc.documents;
    
    if (entrees && entrees.length > 0) { filled++; total++; } else { total++; }
    if (sorties && sorties.length > 0) { filled++; total++; } else { total++; }
    if (documents && documents.length > 0) { filled++; total++; } else { total++; }
    if (proc.logigramme) { filled++; total++; } else { total++; }

    return Math.round((filled / total) * 100);
  };

  if (processusLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-lg text-slate-600">Chargement de la cartographie...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">FINTECH - Cartographie des Processus</h1>
                <p className="text-sm text-slate-600">MH INDUSTRIES - Solution Métallique Globale</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setLocation("/quick-wins")}>
                <TrendingUp className="w-4 h-4 mr-2" />
                Quick Wins
              </Button>
              <Button variant="outline" onClick={() => setLocation("/observations")}>
                <AlertCircle className="w-4 h-4 mr-2" />
                Observations
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat) => (
            <Card key={stat.label} className="border-slate-200 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Cartographie Officielle */}
        <Card className="mb-8 border-slate-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
            <CardTitle className="text-2xl">Cartographie Officielle des Processus</CardTitle>
            <CardDescription className="text-blue-100">
              Vue d'ensemble de l'organisation FINTECH selon la norme ISO 9001
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="bg-white rounded-lg overflow-hidden border border-slate-200">
              <img 
                src="/cartographie-officielle.webp" 
                alt="Cartographie Officielle FINTECH" 
                className="w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => window.open('/DOC-FT-QLT01Ind.-C-CartographiedesProcessus.pdf', '_blank')}
              />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-slate-600">
                <strong>Document :</strong> DOC-FT-QLT 01 Ind. -C | <strong>Date :</strong> 14/05/2024 | 
                <strong> Rédaction :</strong> Hugo BELMONTE | <strong>Validation :</strong> Clément ROUX
              </p>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open('/DOC-FT-QLT01Ind.-C-CartographiedesProcessus.pdf', '_blank')}
              >
                Télécharger PDF
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Processus Métier */}
        <Card className="mb-8 border-slate-200 shadow-lg">
          <CardHeader className="bg-blue-50">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <CardTitle className="text-xl text-blue-900">Processus Métier</CardTitle>
            </div>
            <CardDescription>Processus cœur de l'activité FINTECH</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {processusMetier.map((proc) => (
                <Card key={proc.id} className="border-blue-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation(`/process/${proc.id}`)}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-slate-900">{proc.nom}</h3>
                        <p className="text-sm text-slate-600 mt-1">Responsable: {proc.responsable}</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Complétion</span>
                        <span className="font-semibold text-slate-900">{calculateCompletion(proc)}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all" 
                          style={{ width: `${calculateCompletion(proc)}%` }}
                        ></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Processus Support */}
        <Card className="mb-8 border-slate-200 shadow-lg">
          <CardHeader className="bg-green-50">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <CardTitle className="text-xl text-green-900">Processus Support</CardTitle>
            </div>
            <CardDescription>Processus nécessaires au bon fonctionnement</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {processusSupport.map((proc) => (
                <Card key={proc.id} className="border-green-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation(`/process/${proc.id}`)}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-slate-900">{proc.nom}</h3>
                        <p className="text-sm text-slate-600 mt-1">Responsable: {proc.responsable}</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Complétion</span>
                        <span className="font-semibold text-slate-900">{calculateCompletion(proc)}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full transition-all" 
                          style={{ width: `${calculateCompletion(proc)}%` }}
                        ></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Processus Pilotage */}
        <Card className="mb-8 border-slate-200 shadow-lg">
          <CardHeader className="bg-yellow-50">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <CardTitle className="text-xl text-yellow-900">Processus Pilotage</CardTitle>
            </div>
            <CardDescription>Processus de direction et d'amélioration continue</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {processusPilotage.map((proc) => (
                <Card key={proc.id} className="border-yellow-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setLocation(`/process/${proc.id}`)}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-slate-900">{proc.nom}</h3>
                        <p className="text-sm text-slate-600 mt-1">Responsable: {proc.responsable}</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Complétion</span>
                        <span className="font-semibold text-slate-900">{calculateCompletion(proc)}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-yellow-600 h-2 rounded-full transition-all" 
                          style={{ width: `${calculateCompletion(proc)}%` }}
                        ></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-slate-600 mt-12 pb-8">
          <p>© 2024 MH INDUSTRIES - FINTECH INDUSTRIE | Traitement de surface, peinture liquide et poudre</p>
          <p className="mt-2">Cartographie des processus - Version 2.0 | Dernière mise à jour: {new Date().toLocaleDateString('fr-FR')}</p>
        </div>
      </main>
    </div>
  );
}
