import { useMutation } from "@tanstack/react-query";
import { Eye, FileText, Trash2, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { type InsertNewsArticle } from "@shared/schema";
import { useState, useEffect } from "react";

interface PreviewPanelProps {
  newsData: Partial<InsertNewsArticle>;
  imagePreview: string | null;
  onClearForm: () => void;
}

export default function PreviewPanel({ newsData, imagePreview, onClearForm }: PreviewPanelProps) {
  const [currentDate, setCurrentDate] = useState("");
  const [isFormValid, setIsFormValid] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const now = new Date();
    setCurrentDate(now.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }));
  }, []);

  useEffect(() => {
    const requiredFields = ['author', 'title', 'subtitle', 'body'] as const;
    const valid = requiredFields.every(field => {
      const value = newsData[field];
      return value && value.trim().length > 0;
    }) && (newsData.body?.length || 0) >= 100;
    
    setIsFormValid(valid);
  }, [newsData]);

  const generatePdfMutation = useMutation({
    mutationFn: async (data: InsertNewsArticle) => {
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al generar el PDF');
      }

      // Get the PDF blob
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      // Create download link
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `noticia-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      return { success: true };
    },
    onSuccess: () => {
      toast({
        title: "¡PDF generado exitosamente!",
        description: "El archivo se ha descargado automáticamente.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error al generar PDF",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGeneratePdf = () => {
    if (!isFormValid) {
      toast({
        title: "Formulario incompleto",
        description: "Por favor, completa todos los campos requeridos antes de generar el PDF.",
        variant: "destructive",
      });
      return;
    }

    generatePdfMutation.mutate(newsData as InsertNewsArticle);
  };

  const handleClearForm = () => {
    onClearForm();
    toast({
      title: "Formulario limpiado",
      description: "Todos los campos han sido restablecidos.",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-material">
        <CardHeader>
          <CardTitle className="flex items-center text-secondary-800">
            <Eye className="text-primary-700 mr-2" size={20} />
            Vista Previa
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* PDF Preview */}
          <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 min-h-[500px]">
            <article className="bg-white p-6 rounded shadow-sm" data-testid="article-preview">
              <header className="border-b border-gray-200 pb-4 mb-6">
                <h1 
                  className="text-2xl font-bold text-secondary-800 mb-2" 
                  data-testid="text-preview-title"
                >
                  {newsData.title || "[Titular aparecerá aquí]"}
                </h1>
                <h2 
                  className="text-lg text-secondary-600 mb-3" 
                  data-testid="text-preview-subtitle"
                >
                  {newsData.subtitle || "[Bajada aparecerá aquí]"}
                </h2>
                <div className="flex items-center justify-between text-sm text-secondary-600">
                  <span>
                    Por: <span data-testid="text-preview-author">{newsData.author || "[Autor]"}</span>
                  </span>
                  <span data-testid="text-current-date">{currentDate}</span>
                </div>
              </header>

              {/* Preview Image */}
              {imagePreview && (
                <div className="mb-6" data-testid="preview-image-container">
                  <img
                    src={imagePreview}
                    alt="Imagen de la noticia"
                    className="w-full h-64 object-cover rounded-lg"
                    data-testid="img-preview"
                  />
                </div>
              )}

              <div className="prose prose-gray max-w-none">
                <p 
                  className="text-secondary-800 leading-relaxed whitespace-pre-wrap"
                  data-testid="text-preview-body"
                >
                  {newsData.body || "[El cuerpo de la noticia aparecerá aquí. Puedes escribir múltiples párrafos y el texto se mostrará exactamente como lo escribas en el formulario.]"}
                </p>
              </div>
            </article>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 space-y-3">
            <Button
              onClick={handleGeneratePdf}
              disabled={!isFormValid || generatePdfMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:text-gray-700 text-white font-medium py-3 px-6"
              data-testid="button-generate-pdf"
            >
              <FileText className="mr-2" size={16} />
              {generatePdfMutation.isPending ? "Generando PDF..." : "Generar y Descargar PDF"}
            </Button>

            <Button
              variant="outline"
              onClick={handleClearForm}
              className="w-full bg-gray-100 hover:bg-gray-200 text-secondary-800 font-medium py-3 px-6"
              data-testid="button-clear-form"
            >
              <Trash2 className="mr-2" size={16} />
              Limpiar Formulario
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Status Messages */}
      <div className="space-y-3" data-testid="status-messages">
        {generatePdfMutation.isPending && (
          <Alert className="bg-blue-50 border-blue-200 text-blue-800" data-testid="loading-message">
            <Download className="h-4 w-4" />
            <AlertDescription>
              Generando PDF...
            </AlertDescription>
          </Alert>
        )}

        {!isFormValid && Object.values(newsData).some(value => value && value.toString().trim().length > 0) && (
          <Alert className="bg-red-50 border-red-200 text-red-800" data-testid="error-message">
            <AlertDescription>
              {!newsData.author?.trim() && "• Falta el autor\n"}
              {!newsData.title?.trim() && "• Falta el titular\n"}
              {!newsData.subtitle?.trim() && "• Falta la bajada\n"}
              {!newsData.body?.trim() && "• Falta el cuerpo de la noticia\n"}
              {newsData.body && newsData.body.length < 100 && "• El cuerpo debe tener al menos 100 caracteres\n"}
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}
