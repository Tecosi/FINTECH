import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useParams } from "wouter";
import { ArrowLeft, Download, ZoomIn, AlertCircle, FileText } from "lucide-react";
import { useState } from "react";

const processData: Record<string, {
  title: string;
  description: string;
  problems: Array<{ severity: "critical" | "medium"; text: string }>;
  tools: string[];
  keySteps: string[];
}> = {
  "00": {
    title: "Cartographie Globale de l'Organisation",
    description: "Vue d'ensemble de l'organisation FINTECH avec les trois catégories de processus (Pilotage, Métier, Support) et les responsables associés.",
    problems: [],
    tools: ["ERP Clipper", "Excel", "Papier"],
    keySteps: [
      "Processus de Pilotage : Groupe MH, Manager FIN'TECH, Qualité, HSE",
      "Processus Métier : Commerce, Méthodes & Industrialisation, Production",
      "Processus Support : Achats, Ressources Humaines, Affaires Financières"
    ]
  },
  "01": {
    title: "Processus Commercial",
    description: "Flux complet de la réception des demandes clients jusqu'à l'enregistrement des commandes par le service ADV (Administration Des Ventes).",
    problems: [
      { severity: "critical", text: "Saisies manuelles multiples (Excel → Clipper → ERP) → Risque d'erreur Fort" },
      { severity: "critical", text: "Documentation non intégrée → Fichiers dispersés sur le réseau" },
      { severity: "critical", text: "Fonctionnalités ERP sous-utilisées → Pas d'exploitation EDI" }
    ],
    tools: ["ERP Clipper", "Excel devis classiques", "Excel nuanciers", "Mail", "Papier"],
    keySteps: [
      "Réception et analyse des demandes clients",
      "Élaboration des devis (Excel devis classiques OU Excel nuanciers selon type)",
      "Envoi et suivi des devis",
      "Réception et validation des commandes",
      "Transmission au SERVICE ADV",
      "ADV: Saisie manuelle et création commande dans l'ERP"
    ]
  },
  "02": {
    title: "Processus Ordonnancement et Planification",
    description: "Flux de planification et d'ordonnancement de la production, de la commande validée jusqu'à l'approvisionnement au poste.",
    problems: [
      { severity: "critical", text: "Excel partagé non intégré → Pas de vue dynamique du capacitaire" },
      { severity: "critical", text: "Ordonnancement manuel → Subjectivité + Chronophage" },
      { severity: "critical", text: "Appels appro par mail → Rupture flux information" },
      { severity: "medium", text: "Sur-contrôle possible (Méthodes + Ordo)" }
    ],
    tools: ["ERP Clipper", "Excel partagé", "Papier", "Mail"],
    keySteps: [
      "Préparation des documents de production",
      "Planification initiale (dates entrée/sortie)",
      "Ordonnancement via Excel partagé",
      "Réception des pièces clients",
      "Approvisionnement au poste"
    ]
  },
  "03": {
    title: "Processus Production",
    description: "Flux de production complet couvrant la préparation de surface, le traitement, la peinture et le montage.",
    problems: [
      { severity: "critical", text: "Documentation papier dispersée → Classeurs couleur non numériques" },
      { severity: "critical", text: "Stock peinture déconnecté ERP → Gestion parallèle Excel" },
      { severity: "critical", text: "Appels appro par mail → Pas d'intégration flux" },
      { severity: "medium", text: "Consultation Excel partagé → Ordonnancement non temps réel" }
    ],
    tools: ["Excel", "Classeurs papier", "Mail", "ERP Clipper"],
    keySteps: [
      "Préparation de surface (dégraissage, décapage, sablage)",
      "Traitement de surface (réglage paramètres, passage four)",
      "Peinture liquide ou poudre (application, polymérisation)",
      "Montage / Assemblage"
    ]
  },
  "04": {
    title: "Processus Contrôle Qualité",
    description: "Flux de contrôle qualité final, gestion des non-conformités et retouches.",
    problems: [
      { severity: "critical", text: "Pas de dossier technique reprise → Gamme FNC manquante" },
      { severity: "critical", text: "Documentation qualité dispersée → Réseau + Classeurs papier" },
      { severity: "medium", text: "Arbitrage subjectif sur-qualité → Besoin critères objectifs" },
      { severity: "medium", text: "Manuel système incomplet → Procédures à consolider" }
    ],
    tools: ["ERP Clipper", "Excel", "Papier", "Mail"],
    keySteps: [
      "Contrôle qualité final (visuel + technique)",
      "Délégation de contrôle à la production",
      "Gestion des non-conformités (émission AQ)",
      "Retouches selon dossier technique",
      "Validation finale"
    ]
  },
  "05": {
    title: "Processus Emballage et Facturation",
    description: "Flux d'emballage, expédition et facturation des commandes terminées.",
    problems: [
      { severity: "critical", text: "Consolidation coûts manuelle → Excel + Papier + ERP" },
      { severity: "critical", text: "Pas d'automatisation calculs → Chronophage et erreurs" },
      { severity: "medium", text: "Vigilance spécifiques ERP → Intégration forte à préserver" },
      { severity: "medium", text: "Regroupement factures manuel → Complexité gestion" }
    ],
    tools: ["ERP Clipper", "Excel", "Papier", "Mail"],
    keySteps: [
      "Emballage adapté et étiquetage",
      "Organisation du transport",
      "Expédition et sortie stock",
      "Consolidation des coûts (matières, MO, énergie)",
      "Émission et envoi de la facture"
    ]
  },
  "06": {
    title: "Flux d'Information et Intégration ERP",
    description: "Vue systémique du flux d'information montrant la fracture numérique entre l'ERP et les outils parallèles.",
    problems: [
      { severity: "critical", text: "Saisies manuelles multiples → Risque erreur + Temps perdu" },
      { severity: "critical", text: "Outils parallèles non intégrés → Perte productivité" },
      { severity: "critical", text: "Documentation dispersée → Accessibilité difficile" },
      { severity: "critical", text: "Reporting manuel → Pas de pilotage temps réel" }
    ],
    tools: ["ERP Clipper", "Excel ordonnancement", "Excel stocks", "Fichiers réseau", "Classeurs papier", "Mails"],
    keySteps: [
      "INPUT : Saisies manuelles multiples",
      "ERP Core : Base de données centrale",
      "Outils parallèles : Excel, papier, mails",
      "OUTPUT : Reporting manuel, KPI statiques"
    ]
  }
};

export default function ProcessView() {
  const params = useParams();
  const processId = params.id as string;
  const process = processData[processId];
  const [zoomLevel, setZoomLevel] = useState(100);

  if (!process) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardHeader>
            <CardTitle>Processus non trouvé</CardTitle>
            <CardDescription>Le processus demandé n'existe pas.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button>Retour à l'accueil</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const imagePath = `/logigrammes/${processId}_${processId === "00" ? "cartographie_globale" : 
    processId === "01" ? "processus_commercial" :
    processId === "02" ? "processus_ordonnancement" :
    processId === "03" ? "processus_production" :
    processId === "04" ? "processus_controle_qualite" :
    processId === "05" ? "processus_emballage_facturation" :
    "flux_information_erp"}.png`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {process.title}
                </h1>
                <p className="text-sm text-muted-foreground">{process.description}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setZoomLevel(Math.min(200, zoomLevel + 25))}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setZoomLevel(Math.max(50, zoomLevel - 25))}>
                <ZoomIn className="h-4 w-4 rotate-180" />
              </Button>
              <a href={imagePath} download>
                <Button variant="outline" size="sm" className="gap-2">
                  <Download className="h-4 w-4" />
                  Télécharger
                </Button>
              </a>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-8">
        <Tabs defaultValue="diagram" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="diagram">Logigramme</TabsTrigger>
            <TabsTrigger value="problems">Problèmes</TabsTrigger>
            <TabsTrigger value="details">Détails</TabsTrigger>
          </TabsList>

          <TabsContent value="diagram" className="mt-6">
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-auto bg-white p-8" style={{ maxHeight: "80vh" }}>
                  <img 
                    src={imagePath} 
                    alt={process.title}
                    className="mx-auto transition-transform duration-300"
                    style={{ width: `${zoomLevel}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="problems" className="mt-6">
            <div className="space-y-4">
              {process.problems.length > 0 ? (
                process.problems.map((problem, idx) => (
                  <Card key={idx} className={`border-l-4 ${problem.severity === "critical" ? "border-l-red-500" : "border-l-yellow-500"}`}>
                    <CardHeader>
                      <div className="flex items-start gap-3">
                        <AlertCircle className={`h-5 w-5 mt-0.5 ${problem.severity === "critical" ? "text-red-500" : "text-yellow-500"}`} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant={problem.severity === "critical" ? "destructive" : "secondary"}>
                              {problem.severity === "critical" ? "🔴 Critique" : "🟡 Moyen"}
                            </Badge>
                          </div>
                          <CardDescription className="text-base text-foreground">
                            {problem.text}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-muted-foreground text-center">Aucun problème identifié pour ce processus.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="details" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Étapes Clés</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {process.keySteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">
                          {idx + 1}
                        </span>
                        <span className="text-sm">{step}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Outils Utilisés</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {process.tools.map((tool, idx) => (
                      <Badge key={idx} variant="secondary" className="text-sm">
                        <FileText className="h-3 w-3 mr-1" />
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
