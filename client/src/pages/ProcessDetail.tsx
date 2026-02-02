import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Save, Edit, FileText, AlertCircle, TrendingUp, Download } from "lucide-react";
import { toast } from "sonner";

interface Processus {
  id: string;
  code: string;
  nom: string;
  categorie: string;
  responsable: string;
  objectif: string;
  description: string;
  entrees: string[];
  sorties: string[];
  etapes: Array<{
    numero: number;
    nom: string;
    responsable: string;
    description: string;
  }>;
  indicateurs: Array<{
    nom: string;
    cible: string;
    mesure: string;
  }>;
  documents: string[];
  problemes: string[];
  solutions: string[];
  logigramme: string | null;
}

export default function ProcessDetail() {
  const [, params] = useRoute("/process/:id");
  const [, setLocation] = useLocation();
  const [processus, setProcessus] = useState<Processus | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProcessus, setEditedProcessus] = useState<Processus | null>(null);

  useEffect(() => {
    // Charger les données du processus
    fetch('/data/processus.json')
      .then(res => res.json())
      .then(data => {
        const proc = data.processus.find((p: Processus) => p.id === params?.id);
        if (proc) {
          setProcessus(proc);
          setEditedProcessus(proc);
        }
      })
      .catch(err => {
        console.error('Erreur chargement processus:', err);
        toast.error('Erreur lors du chargement du processus');
      });
  }, [params?.id]);

  const handleSave = () => {
    if (!editedProcessus) return;
    
    // Sauvegarder les modifications (à implémenter avec backend)
    setProcessus(editedProcessus);
    setIsEditing(false);
    toast.success('Modifications enregistrées avec succès');
  };

  const handleExportPDF = () => {
    toast.info('Export PDF en cours de développement');
  };

  if (!processus) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-slate-600">Chargement du processus...</p>
        </div>
      </div>
    );
  }

  const getCategorieColor = (categorie: string) => {
    switch (categorie) {
      case 'metier': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'support': return 'bg-green-100 text-green-800 border-green-300';
      case 'pilotage': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const getCategorieLabel = (categorie: string) => {
    switch (categorie) {
      case 'metier': return 'Processus Métier';
      case 'support': return 'Processus Support';
      case 'pilotage': return 'Processus Pilotage';
      default: return 'Processus';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setLocation("/")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour
              </Button>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-slate-900">{processus.nom}</h1>
                  <Badge className={getCategorieColor(processus.categorie)}>
                    {getCategorieLabel(processus.categorie)}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600 mt-1">
                  <span>{processus.code} | Responsable:</span>
                  {isEditing ? (
                    <Input
                      value={editedProcessus?.responsable || ''}
                      onChange={(e) => setEditedProcessus(prev => prev ? {...prev, responsable: e.target.value} : null)}
                      className="h-7 w-48 text-sm"
                      placeholder="Nom du responsable"
                    />
                  ) : (
                    <span className="font-medium">{processus.responsable}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={() => {
                    setEditedProcessus(processus);
                    setIsEditing(false);
                  }}>
                    Annuler
                  </Button>
                  <Button onClick={handleSave}>
                    <Save className="w-4 h-4 mr-2" />
                    Enregistrer
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" onClick={handleExportPDF}>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                  <Button onClick={() => setIsEditing(true)}>
                    <Edit className="w-4 h-4 mr-2" />
                    Modifier
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-white border border-slate-200">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="details">Détails</TabsTrigger>
            <TabsTrigger value="logigramme">Logigramme</TabsTrigger>
            <TabsTrigger value="analyse">Analyse</TabsTrigger>
          </TabsList>

          {/* Vue d'ensemble */}
          <TabsContent value="overview" className="space-y-6">
            <Card className="border-slate-200 shadow-lg">
              <CardHeader className="bg-slate-50">
                <CardTitle>Objectif du Processus</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {isEditing ? (
                  <Textarea
                    value={editedProcessus?.objectif || ''}
                    onChange={(e) => setEditedProcessus(prev => prev ? {...prev, objectif: e.target.value} : null)}
                    className="min-h-[100px]"
                  />
                ) : (
                  <p className="text-slate-700 leading-relaxed">{processus.objectif}</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-lg">
              <CardHeader className="bg-slate-50">
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {isEditing ? (
                  <Textarea
                    value={editedProcessus?.description || ''}
                    onChange={(e) => setEditedProcessus(prev => prev ? {...prev, description: e.target.value} : null)}
                    className="min-h-[150px]"
                  />
                ) : (
                  <p className="text-slate-700 leading-relaxed">{processus.description}</p>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-slate-200 shadow-lg">
                <CardHeader className="bg-green-50">
                  <CardTitle className="text-green-900">Entrées</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-2">
                    {processus.entrees.map((entree, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-green-600 mt-1">→</span>
                        <span className="text-slate-700">{entree}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-lg">
                <CardHeader className="bg-blue-50">
                  <CardTitle className="text-blue-900">Sorties</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-2">
                    {processus.sorties.map((sortie, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-blue-600 mt-1">→</span>
                        <span className="text-slate-700">{sortie}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Détails */}
          <TabsContent value="details" className="space-y-6">
            <Card className="border-slate-200 shadow-lg">
              <CardHeader className="bg-slate-50">
                <CardTitle>Étapes du Processus</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {processus.etapes.map((etape) => (
                    <Card key={etape.numero} className="border-slate-200">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                            {etape.numero}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-slate-900">{etape.nom}</h4>
                            <p className="text-sm text-slate-600 mt-1">Responsable: {etape.responsable}</p>
                            <p className="text-sm text-slate-700 mt-2">{etape.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-lg">
              <CardHeader className="bg-slate-50">
                <CardTitle>Indicateurs de Performance</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {processus.indicateurs.map((indicateur, idx) => (
                    <Card key={idx} className="border-slate-200">
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-slate-900">{indicateur.nom}</h4>
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-slate-600">
                            <span className="font-medium">Cible:</span> {indicateur.cible}
                          </p>
                          <p className="text-sm text-slate-600">
                            <span className="font-medium">Mesure:</span> {indicateur.mesure}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-lg">
              <CardHeader className="bg-slate-50">
                <CardTitle>Documents Associés</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <ul className="space-y-2">
                  {processus.documents.map((doc, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span className="text-slate-700">{doc}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logigramme */}
          <TabsContent value="logigramme" className="space-y-6">
            <Card className="border-slate-200 shadow-lg">
              <CardHeader className="bg-slate-50">
                <CardTitle>Logigramme Détaillé</CardTitle>
                <CardDescription>Représentation visuelle du flux du processus</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                {processus.logigramme ? (
                  <div className="bg-white rounded-lg border border-slate-200 p-4">
                    <img 
                      src={processus.logigramme} 
                      alt={`Logigramme ${processus.nom}`}
                      className="w-full h-auto"
                    />
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-600">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                    <p>Logigramme en cours de création</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analyse */}
          <TabsContent value="analyse" className="space-y-6">
            {processus.problemes.length > 0 && (
              <Card className="border-orange-200 shadow-lg">
                <CardHeader className="bg-orange-50">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    <CardTitle className="text-orange-900">Problèmes Identifiés</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-3">
                    {processus.problemes.map((probleme, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-orange-600 mt-1">⚠</span>
                        <span className="text-slate-700">{probleme}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {processus.solutions.length > 0 && (
              <Card className="border-green-200 shadow-lg">
                <CardHeader className="bg-green-50">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <CardTitle className="text-green-900">Solutions Proposées</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-3">
                    {processus.solutions.map((solution, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-green-600 mt-1">✓</span>
                        <span className="text-slate-700">{solution}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {processus.problemes.length === 0 && processus.solutions.length === 0 && (
              <Card className="border-slate-200 shadow-lg">
                <CardContent className="p-12 text-center text-slate-600">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                  <p>Aucune analyse disponible pour ce processus</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
