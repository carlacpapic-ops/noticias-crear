import { useState } from "react";
import { Newspaper, FileText } from "lucide-react";
import NewsForm from "@/components/news-form";
import PreviewPanel from "@/components/preview-panel";
import { type InsertNewsArticle } from "@shared/schema";
import newspaperBoyImage from "@/assets/newspaper-boy.png";

export default function Home() {
  const [newsData, setNewsData] = useState<Partial<InsertNewsArticle>>({
    author: "",
    title: "",
    subtitle: "",
    body: "",
    imageUrl: undefined,
    imageName: undefined,
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const updateNewsData = (field: keyof InsertNewsArticle, value: string) => {
    setNewsData(prev => ({ ...prev, [field]: value }));
  };

  const clearForm = () => {
    setNewsData({
      author: "",
      title: "",
      subtitle: "",
      body: "",
      imageUrl: undefined,
      imageName: undefined,
    });
    setImagePreview(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-primary-700 rounded-lg flex items-center justify-center mr-3">
                <Newspaper className="text-white" size={20} />
              </div>
              <div className="flex items-center">
                <img 
                  src={newspaperBoyImage} 
                  alt="Vendedor de periódicos" 
                  className="h-12 w-auto opacity-80 hover:opacity-100 transition-opacity mr-1"
                />
                <div>
                  <h1 className="text-xl font-semibold text-secondary-800">Generador de Noticias</h1>
                  <p className="text-sm text-secondary-600">Crea y exporta noticias en PDF</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-sm text-secondary-600">
              <FileText size={16} />
              <span>Exportación PDF</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <NewsForm 
            newsData={newsData}
            updateNewsData={updateNewsData}
            imagePreview={imagePreview}
            setImagePreview={setImagePreview}
          />
          <PreviewPanel 
            newsData={newsData}
            imagePreview={imagePreview}
            onClearForm={clearForm}
          />
        </div>

        {/* Help Section */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center">
            <FileText className="mr-2" size={20} />
            Cómo usar el generador
          </h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-blue-800">
            <div>
              <h4 className="font-medium mb-2">1. Completa la información</h4>
              <ul className="space-y-1 text-blue-700">
                <li>• Todos los campos marcados con * son obligatorios</li>
                <li>• El cuerpo debe tener al menos 100 caracteres</li>
                <li>• La imagen es opcional pero recomendada</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">2. Revisa la vista previa</h4>
              <ul className="space-y-1 text-blue-700">
                <li>• Verifica que toda la información sea correcta</li>
                <li>• La imagen aparecerá en el PDF como la ves aquí</li>
                <li>• El formato final será profesional</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-sm text-secondary-600">
            <p>© 2024 Generador de Noticias PDF. Herramienta para crear noticias profesionales.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
