import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { FileText, GitBranch, AlertCircle, TrendingUp, ArrowRight, Network, Factory, ShoppingCart, ClipboardCheck, Package } from "lucide-react";

export default function Home() {
  const processes = [
    {
      id: "00",
      title: "Cartographie Globale",
      description: "Vue d'ensemble de l'organisation avec processus de Pilotage, Métier et Support",
      icon: Network,
      color: "bg-blue-500",
      path: "/process/00"
    },
    {
      id: "01",
      title: "Processus Commercial",
      description: "De la demande client à l'enregistrement de la commande",
      icon: ShoppingCart,
      color: "bg-green-500",
      path: "/process/01"
    },
    {
      id: "02",
      title: "Ordonnancement & Planification",
      description: "Planification et approvisionnement au poste de travail",
      icon: GitBranch,
      color: "bg-purple-500",
      path: "/process/02"
    },
    {
      id: "03",
      title: "Production",
      description: "Préparation, traitement de surface, peinture et montage",
      icon: Factory,
      color: "bg-orange-500",
      path: "/process/03"
    },
    {
      id: "04",
      title: "Contrôle Qualité",
      description: "Contrôle final et gestion des non-conformités",
      icon: ClipboardCheck,
      color: "bg-red-500",
      path: "/process/04"
    },
    {
      id: "05",
      title: "Emballage & Facturation",
      description: "Expédition et facturation des commandes",
      icon: Package,
      color: "bg-teal-500",
      path: "/process/05"
    },
    {
      id: "06",
      title: "Flux d'Information ERP",
      description: "Analyse systémique de la fracture numérique",
      icon: AlertCircle,
      color: "bg-yellow-500",
      path: "/process/06"
    }
  ];

  const stats = [
    { label: "Observations", value: "23", icon: FileText },
    { label: "Quick Wins", value: "9", icon: TrendingUp },
    { label: "Processus", value: "7", icon: GitBranch },
    { label: "Problèmes Critiques", value: "5", icon: AlertCircle }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                FINTECH Process Mapping
              </h1>
              <p className="text-muted-foreground mt-1">
                MH INDUSTRIES - Cartographie complète des processus
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/quick-wins">
                <Button variant="outline" className="gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Quick Wins
                </Button>
              </Link>
              <Link href="/observations">
                <Button variant="outline" className="gap-2">
                  <FileText className="h-4 w-4" />
                  Observations
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-12">
        <div className="max-w-3xl">
          <Badge className="mb-4" variant="secondary">
            Étude terrain IT - 26-30 Janvier 2026
          </Badge>
          <h2 className="text-5xl font-bold mb-6 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            Cartographie Interactive des Processus FINTECH
          </h2>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Explorez les 7 logigrammes détaillés couvrant l'ensemble de la chaîne de valeur, 
            de la réception des demandes clients jusqu'à la facturation. Identifiez les opportunités 
            d'amélioration et les Quick Wins à fort impact.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {stats.map((stat, idx) => (
            <Card key={idx} className="border-2 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <stat.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Process Grid */}
      <section className="container pb-16">
        <h3 className="text-2xl font-bold mb-6">Processus Cartographiés</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processes.map((process) => {
            const Icon = process.icon;
            return (
              <Link key={process.id} href={process.path}>
                <Card className="h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group border-2">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-3">
                      <div className={`p-3 rounded-xl ${process.color} text-white`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                    <CardTitle className="text-xl">{process.title}</CardTitle>
                    <CardDescription className="text-base leading-relaxed">
                      {process.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm py-8 mt-12">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2026 MH INDUSTRIES - FIN'TECH INDUSTRIES
            </p>
            <p className="text-sm text-muted-foreground">
              Cartographie générée par Manus AI - Consultant en Transformation Digitale
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
