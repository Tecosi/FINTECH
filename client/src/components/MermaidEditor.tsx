import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Eye, Code } from "lucide-react";
import { toast } from "sonner";
import mermaid from "mermaid";

interface MermaidEditorProps {
  initialCode: string;
  onSave: (code: string) => Promise<void>;
  readonly?: boolean;
}

export default function MermaidEditor({ initialCode, onSave, readonly = false }: MermaidEditorProps) {
  const [code, setCode] = useState(initialCode);
  const [isPreview, setIsPreview] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const mermaidRef = useRef<HTMLDivElement>(null);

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
      if (isPreview && mermaidRef.current && code) {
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
  }, [isPreview, code]);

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

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Éditeur de Logigramme</CardTitle>
          <div className="flex gap-2">
            <Button
              variant={isPreview ? "default" : "outline"}
              size="sm"
              onClick={() => setIsPreview(true)}
            >
              <Eye className="w-4 h-4 mr-2" />
              Aperçu
            </Button>
            {!readonly && (
              <Button
                variant={!isPreview ? "default" : "outline"}
                size="sm"
                onClick={() => setIsPreview(false)}
              >
                <Code className="w-4 h-4 mr-2" />
                Code
              </Button>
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
        {isPreview ? (
          <div className="bg-white p-6 rounded-lg border border-slate-200 overflow-auto min-h-[400px] flex items-center justify-center">
            <div ref={mermaidRef} className="w-full"></div>
          </div>
        ) : (
          <Textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="font-mono text-sm min-h-[400px]"
            placeholder="Entrez votre code Mermaid ici..."
          />
        )}
      </CardContent>
    </Card>
  );
}
