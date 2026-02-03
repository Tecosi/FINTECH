import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Save, Edit, FileText, AlertCircle, TrendingUp, Download, X, Plus } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import MermaidEditor from "@/components/MermaidEditor";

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

interface Logigramme {
  id: number;
  processusId: string;
  nom: string;
  code: string;
  createdAt: Date;
  updatedAt: Date;
}

export default function ProcessDetail() {
  const [, params] = useRoute("/process/:id");
  const [, setLocation] = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [editedProcessus, setEditedProcessus] = useState<Processus | null>(null);

  // Charger le processus depuis l'API
  const { data: processus, isLoading, refetch } = trpc.processus.getById.useQuery(
    { id: params?.id || "" },
    { enabled: !!params?.id }
  );

  // Charger les logigrammes du processus
  const { data: logigrammes } = trpc.logigrammes.getByProcessusId.useQuery(
    { processusId: params?.id || "" },
    { enabled: !!params?.id }
  );

  const currentLogigramme = logigrammes && logigrammes.length > 0 ? logigrammes[0] : null;

  // Mutation pour mettre à jour le processus
  const utils = trpc.useUtils();
  
  const updateMutation = trpc.processus.update.useMutation({
    onSuccess: () => {
      toast.success('Modifications enregistrées avec succès');
      setIsEditing(false);
      // Invalider le cache pour rafraîchir la liste sur la page d'accueil
      utils.processus.list.invalidate();
      if (params?.id) {
        utils.processus.getById.invalidate({ id: params.id });
      }
      refetch();
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  // Mutation pour créer/mettre à jour le logigramme
  const createLogigrammeMutation = trpc.logigrammes.create.useMutation({
    onSuccess: () => {
      toast.success('Logigramme créé avec succès');
      refetch();
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  const updateLogigrammeMutation = trpc.logigrammes.update.useMutation({
    onSuccess: () => {
      toast.success('Logigramme mis à jour avec succès');
      refetch();
    },
    onError: (error) => {
      toast.error(`Erreur: ${error.message}`);
    },
  });

  useEffect(() => {
    if (processus) {
      setEditedProcessus(processus as Processus);
    }
  }, [processus]);

  const handleSave = () => {
    if (!editedProcessus || !processus) return;
    
    updateMutation.mutate({
      id: editedProcessus.id,
      code: processus.code,
      nom: editedProcessus.nom,
      categorie: processus.categorie as "metier" | "support" | "pilotage",
      responsable: editedProcessus.responsable,
      objectif: editedProcessus.objectif,
      description: editedProcessus.description,
      entrees: JSON.stringify(editedProcessus.entrees),
      sorties: JSON.stringify(editedProcessus.sorties),
      etapes: JSON.stringify(editedProcessus.etapes),
      indicateurs: JSON.stringify(editedProcessus.indicateurs),
      documents: JSON.stringify(editedProcessus.documents),
      problemes: JSON.stringify(editedProcessus.problemes),
      solutions: JSON.stringify(editedProcessus.solutions),
      logigramme: processus.logigramme,
    });
  };

  const handleSaveLogigramme = async (code: string) => {
    if (!processus) return;
    
    // Si un logigramme existe déjà, on le met à jour, sinon on en crée un nouveau
    if (currentLogigramme) {
      await updateLogigrammeMutation.mutateAsync({
        id: currentLogigramme.id,
        nom: `Logigramme ${processus.nom}`,
        code,
      });
    } else {
      await createLogigrammeMutation.mutateAsync({
        processusId: processus.id,
        nom: `Logigramme ${processus.nom}`,
        code,
      });
    }
  };

  const handleExportPDF = () => {
    toast.info('Export PDF en cours de développement');
  };

  const handleAddItem = (field: 'entrees' | 'sorties' | 'documents' | 'problemes' | 'solutions') => {
    if (!editedProcessus) return;
    setEditedProcessus({
      ...editedProcessus,
      [field]: [...editedProcessus[field], ''],
    });
  };

  const handleRemoveItem = (field: 'entrees' | 'sorties' | 'documents' | 'problemes' | 'solutions', index: number) => {
    if (!editedProcessus) return;
    setEditedProcessus({
      ...editedProcessus,
      [field]: editedProcessus[field].filter((_, i) => i !== index),
    });
  };

  const handleUpdateItem = (field: 'entrees' | 'sorties' | 'documents' | 'problemes' | 'solutions', index: number, value: string) => {
    if (!editedProcessus) return;
    const newArray = [...editedProcessus[field]];
    newArray[index] = value;
    setEditedProcessus({
      ...editedProcessus,
      [field]: newArray,
    });
  };

  const handleAddEtape = () => {
    if (!editedProcessus) return;
    const newEtape = {
      numero: editedProcessus.etapes.length + 1,
      nom: '',
      responsable: '',
      description: '',
    };
    setEditedProcessus({
      ...editedProcessus,
      etapes: [...editedProcessus.etapes, newEtape],
    });
  };

  const handleRemoveEtape = (index: number) => {
    if (!editedProcessus) return;
    setEditedProcessus({
      ...editedProcessus,
      etapes: editedProcessus.etapes.filter((_, i) => i !== index),
    });
  };

  const handleUpdateEtape = (index: number, field: 'numero' | 'nom' | 'responsable' | 'description', value: string | number) => {
    if (!editedProcessus) return;
    const newEtapes = [...editedProcessus.etapes];
    newEtapes[index] = {
      ...newEtapes[index],
      [field]: value,
    };
    setEditedProcessus({
      ...editedProcessus,
      etapes: newEtapes,
    });
  };

  if (isLoading || !processus || !editedProcessus) {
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
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => setLocation('/')}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  {isEditing ? (
                    <Input
                      value={editedProcessus.responsable}
                      onChange={(e) => setEditedProcessus({...editedProcessus, responsable: e.target.value})}
                      className="text-sm font-medium"
                      placeholder="Responsable"
                    />
                  ) : (
                    <span className="text-sm font-medium text-slate-600">Responsable: {processus.responsable}</span>
                  )}
                  <Badge className={getCategorieColor(processus.categorie)}>
                    {getCategorieLabel(processus.categorie)}
                  </Badge>
                </div>
                <h1 className="text-3xl font-bold text-slate-900">{processus.nom}</h1>
              </div>
            </div>
            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={() => {
                    setEditedProcessus(processus as Processus);
                    setIsEditing(false);
                  }}>
                    Annuler
                  </Button>
                  <Button onClick={handleSave} disabled={updateMutation.isPending}>
                    <Save className="w-4 h-4 mr-2" />
                    {updateMutation.isPending ? 'Sauvegarde...' : 'Enregistrer'}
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
                    value={editedProcessus.objectif}
                    onChange={(e) => setEditedProcessus({...editedProcessus, objectif: e.target.value})}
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
                    value={editedProcessus.description}
                    onChange={(e) => setEditedProcessus({...editedProcessus, description: e.target.value})}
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
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-green-900">Entrées</CardTitle>
                    {isEditing && (
                      <Button size="sm" variant="outline" onClick={() => handleAddItem('entrees')}>
                        <Plus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-2">
                    {editedProcessus.entrees.map((entree, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        {isEditing ? (
                          <>
                            <Input
                              value={entree}
                              onChange={(e) => handleUpdateItem('entrees', idx, e.target.value)}
                              className="flex-1"
                            />
                            <Button size="sm" variant="ghost" onClick={() => handleRemoveItem('entrees', idx)}>
                              <X className="w-4 h-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <span className="text-green-600 mt-1">→</span>
                            <span className="text-slate-700">{entree}</span>
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-lg">
                <CardHeader className="bg-blue-50">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-blue-900">Sorties</CardTitle>
                    {isEditing && (
                      <Button size="sm" variant="outline" onClick={() => handleAddItem('sorties')}>
                        <Plus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-2">
                    {editedProcessus.sorties.map((sortie, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        {isEditing ? (
                          <>
                            <Input
                              value={sortie}
                              onChange={(e) => handleUpdateItem('sorties', idx, e.target.value)}
                              className="flex-1"
                            />
                            <Button size="sm" variant="ghost" onClick={() => handleRemoveItem('sorties', idx)}>
                              <X className="w-4 h-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <span className="text-blue-600 mt-1"></span>
                            <span className="text-slate-700">{sortie}</span>
                          </>
                        )}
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
                <div className="flex items-center justify-between">
                  <CardTitle>Étapes du Processus</CardTitle>
                  {isEditing && (
                    <Button size="sm" variant="outline" onClick={() => handleAddEtape()}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {editedProcessus.etapes && editedProcessus.etapes.length > 0 ? (
                    editedProcessus.etapes.map((etape: any, idx: number) => (
                      <div key={idx} className="border-l-4 border-blue-500 pl-4 py-2">
                        {isEditing ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                value={etape.numero}
                                onChange={(e) => handleUpdateEtape(idx, 'numero', parseInt(e.target.value) || 0)}
                                className="w-20"
                                placeholder="N°"
                              />
                              <Input
                                value={etape.nom}
                                onChange={(e) => handleUpdateEtape(idx, 'nom', e.target.value)}
                                className="flex-1"
                                placeholder="Nom de l'étape"
                              />
                              <Button size="sm" variant="ghost" onClick={() => handleRemoveEtape(idx)}>
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                            <Input
                              value={etape.responsable}
                              onChange={(e) => handleUpdateEtape(idx, 'responsable', e.target.value)}
                              placeholder="Responsable"
                            />
                            <Textarea
                              value={etape.description}
                              onChange={(e) => handleUpdateEtape(idx, 'description', e.target.value)}
                              placeholder="Description"
                              className="min-h-[60px]"
                            />
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline">{etape.numero}</Badge>
                              <h4 className="font-semibold text-slate-900">{etape.nom}</h4>
                            </div>
                            <p className="text-sm text-slate-600 mb-1">Responsable: {etape.responsable}</p>
                            <p className="text-sm text-slate-700">{etape.description}</p>
                          </>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-600 text-center py-4">Aucune étape définie</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-lg">
              <CardHeader className="bg-slate-50">
                <div className="flex items-center justify-between">
                  <CardTitle>Documents Associés</CardTitle>
                  {isEditing && (
                    <Button size="sm" variant="outline" onClick={() => handleAddItem('documents')}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <ul className="space-y-2">
                  {editedProcessus.documents.map((doc, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      {isEditing ? (
                        <>
                          <Input
                            value={doc}
                            onChange={(e) => handleUpdateItem('documents', idx, e.target.value)}
                            className="flex-1"
                          />
                          <Button size="sm" variant="ghost" onClick={() => handleRemoveItem('documents', idx)}>
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span className="text-slate-700">{doc}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logigramme */}
          <TabsContent value="logigramme" className="space-y-6">
            {currentLogigramme ? (
              <MermaidEditor
                initialCode={currentLogigramme.code}
                onSave={handleSaveLogigramme}
                readonly={!isEditing}
              />
            ) : processus.logigramme ? (
              <Card className="border-slate-200 shadow-lg">
                <CardHeader className="bg-slate-50">
                  <CardTitle>Logigramme Détaillé</CardTitle>
                  <CardDescription>Représentation visuelle du flux du processus</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="bg-white rounded-lg border border-slate-200 p-4">
                    <img 
                      src={processus.logigramme} 
                      alt={`Logigramme ${processus.nom}`}
                      className="w-full h-auto"
                    />
                  </div>
                  {isEditing && (
                    <div className="mt-4">
                      <p className="text-sm text-slate-600 mb-2">Pour éditer ce logigramme, créez une nouvelle version avec l'éditeur Mermaid :</p>
                      <Button onClick={() => handleSaveLogigramme('graph TD\n  A[Début] --> B[Fin]')}>
                        Créer version éditable
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-slate-200 shadow-lg">
                <CardHeader className="bg-slate-50">
                  <CardTitle>Logigramme Détaillé</CardTitle>
                  <CardDescription>Créez votre logigramme avec l'éditeur Mermaid</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  {isEditing ? (
                    <MermaidEditor
                      initialCode="graph TD\n  A[Début] --> B[Étape 1]\n  B --> C[Étape 2]\n  C --> D[Fin]"
                      onSave={handleSaveLogigramme}
                      readonly={false}
                    />
                  ) : (
                    <div className="text-center py-12 text-slate-600">
                      <FileText className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                      <p>Aucun logigramme disponible</p>
                      <p className="text-sm mt-2">Activez le mode édition pour en créer un</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Analyse */}
          <TabsContent value="analyse" className="space-y-6">
            <Card className="border-orange-200 shadow-lg">
              <CardHeader className="bg-orange-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    <CardTitle className="text-orange-900">Problèmes Identifiés</CardTitle>
                  </div>
                  {isEditing && (
                    <Button size="sm" variant="outline" onClick={() => handleAddItem('problemes')}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <ul className="space-y-3">
                  {editedProcessus.problemes.map((probleme, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      {isEditing ? (
                        <>
                          <Textarea
                            value={probleme}
                            onChange={(e) => handleUpdateItem('problemes', idx, e.target.value)}
                            className="flex-1"
                          />
                          <Button size="sm" variant="ghost" onClick={() => handleRemoveItem('problemes', idx)}>
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-orange-600 mt-1">⚠</span>
                          <span className="text-slate-700">{probleme}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-green-200 shadow-lg">
              <CardHeader className="bg-green-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <CardTitle className="text-green-900">Solutions Proposées</CardTitle>
                  </div>
                  {isEditing && (
                    <Button size="sm" variant="outline" onClick={() => handleAddItem('solutions')}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <ul className="space-y-3">
                  {editedProcessus.solutions.map((solution, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      {isEditing ? (
                        <>
                          <Textarea
                            value={solution}
                            onChange={(e) => handleUpdateItem('solutions', idx, e.target.value)}
                            className="flex-1"
                          />
                          <Button size="sm" variant="ghost" onClick={() => handleRemoveItem('solutions', idx)}>
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <span className="text-green-600 mt-1">✓</span>
                          <span className="text-slate-700">{solution}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
