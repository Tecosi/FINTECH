import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Eye, Code, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import mermaid from "mermaid";

interface MermaidEditorProps {
  initialCode: string;
  onSave: (code: string) => Promise<void>;
  readonly?: boolean;
}

type ViewMode = "preview" | "code" | "visual";

export default function MermaidEditor({ initialCode, onSave, readonly = false }: MermaidEditorProps) {
  const [code, setCode] = useState(initialCode);
  const [viewMode, setViewMode] = useState<ViewMode>("preview");
  const [isSaving, setIsSaving] = useState(false);
  const mermaidRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setCode(initialCode);
  }, [initialCode]);

  useEffect(() => {
    // Initialize Mermaid
    mermaid.initialize({ 
      startOnLoad: false, 
      theme: "default",
      securityLevel: "loose"
    });
  }, []);

  useEffect(() => {
    const renderDiagram = async () => {
      if ((viewMode === "preview" || viewMode === "visual") && mermaidRef.current && code) {
        try {
          // Clear previous content
          mermaidRef.current.innerHTML = "";
          
          // Generate unique ID for this diagram
          const id = `mermaid-${Date.now()}`;
          
          // Render the diagram
          const { svg } = await mermaid.render(id, code);
          mermaidRef.current.innerHTML = svg;
        } catch (error) {
          console.error("Mermaid rendering error:", error);
          mermaidRef.current.innerHTML = `<div class="text-red-600 p-4">Erreur de rendu du diagramme. Vérifiez la syntaxe Mermaid.</div>`;
        }
      }
    };

    renderDiagram();
  }, [viewMode, code]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(code);
      toast.success("Logigramme sauvegardé avec succès");
    } catch (error) {
      toast.error("Erreur lors de la sauvegarde");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  // Helper function to insert text at cursor position
  const insertAtCursor = (text: string) => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      const newCode = code.substring(0, start) + text + code.substring(end);
      setCode(newCode);
      
      // Set cursor position after inserted text
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + text.length;
          textareaRef.current.focus();
        }
      }, 0);
    }
  };

  const quickInsertButtons = [
    {
      label: "📦 Étape",
      code: "\nEtape[📋 Nom de l'étape]\n",
      tooltip: "Ajouter une étape (boîte rectangulaire)"
    },
    {
      label: "❓ Décision",
      code: "\nDecision{❓ Question?}\n",
      tooltip: "Ajouter une décision (losange)"
    },
    {
      label: "➡️ Flèche",
      code: " --> ",
      tooltip: "Ajouter une flèche simple"
    },
    {
      label: "🔀 Flèche avec label",
      code: " -->|Label| ",
      tooltip: "Ajouter une flèche avec texte"
    },
    {
      label: "🎨 Couleur verte",
      code: "\nstyle NomBoite fill:#e1f5e1\n",
      tooltip: "Appliquer couleur verte (succès)"
    },
    {
      label: "🎨 Couleur rouge",
      code: "\nstyle NomBoite fill:#ffe1e1\n",
      tooltip: "Appliquer couleur rouge (erreur)"
    },
    {
      label: "🎨 Couleur jaune",
      code: "\nstyle NomBoite fill:#fff3cd\n",
      tooltip: "Appliquer couleur jaune (avertissement)"
    },
    {
      label: "🎨 Couleur bleue",
      code: "\nstyle NomBoite fill:#d1ecf1\n",
      tooltip: "Appliquer couleur bleue (information)"
    },
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Éditeur de Logigramme</CardTitle>
          <div className="flex gap-2">
            <Button
              variant={viewMode === "preview" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("preview")}
            >
              <Eye className="w-4 h-4 mr-2" />
              Aperçu
            </Button>
            {!readonly && (
              <>
                <Button
                  variant={viewMode === "code" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("code")}
                >
                  <Code className="w-4 h-4 mr-2" />
                  Code
                </Button>
                <Button
                  variant={viewMode === "visual" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("visual")}
                  title="Éditeur visuel assisté"
                >
                  <Pencil className="w-4 h-4 mr-2" />
                  Visuel
                </Button>
              </>
            )}
            {!readonly && (
              <Button
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={isSaving}
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? "Sauvegarde..." : "Sauvegarder"}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {viewMode === "preview" ? (
          <div className="bg-white p-6 rounded-lg border border-slate-200 overflow-auto min-h-[400px] flex items-center justify-center">
            <div ref={mermaidRef} className="w-full"></div>
          </div>
        ) : viewMode === "code" ? (
          <Textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="font-mono text-sm min-h-[400px]"
            placeholder="Entrez votre code Mermaid ici..."
          />
        ) : (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900 mb-3">
                <strong>💡 Astuce :</strong> Utilisez les boutons ci-dessous pour insérer rapidement des éléments dans votre logigramme. 
                Positionnez le curseur dans le code où vous voulez insérer, puis cliquez sur un bouton.
              </p>
              <div className="flex flex-wrap gap-2">
                {quickInsertButtons.map((button, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => insertAtCursor(button.code)}
                    title={button.tooltip}
                    className="text-xs"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    {button.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-sm mb-2">Code Mermaid :</h4>
                <Textarea
                  ref={textareaRef}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="font-mono text-sm min-h-[400px]"
                  placeholder="Entrez votre code Mermaid ici..."
                />
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-2">Aperçu en temps réel :</h4>
                <div className="bg-white p-4 rounded-lg border border-slate-200 overflow-auto min-h-[400px] flex items-center justify-center">
                  <div ref={mermaidRef} className="w-full"></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
