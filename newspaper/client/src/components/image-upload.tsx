import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Image, CloudUpload, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ImageUploadProps {
  onImageUpload: (imageUrl: string, imageName: string) => void;
  onImageRemove: () => void;
  imagePreview: string | null;
}

export default function ImageUpload({ onImageUpload, onImageRemove, imagePreview }: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al subir la imagen');
      }

      return response.json();
    },
    onSuccess: (data) => {
      onImageUpload(data.imageUrl, data.imageName);
      toast({
        title: "¡Imagen subida exitosamente!",
        description: "La imagen se ha cargado correctamente.",
      });
      setUploadProgress(0);
    },
    onError: (error) => {
      toast({
        title: "Error al subir imagen",
        description: error.message,
        variant: "destructive",
      });
      setUploadProgress(0);
    },
  });

  const handleFileSelect = (file: File) => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Tipo de archivo no válido",
        description: "Solo se permiten imágenes PNG, JPG, JPEG, GIF y WebP.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Archivo demasiado grande",
        description: "La imagen no puede superar los 5MB.",
        variant: "destructive",
      });
      return;
    }

    setUploadProgress(10);
    uploadMutation.mutate(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0 && files[0].type.startsWith('image/')) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleRemoveImage = () => {
    onImageRemove();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="shadow-material">
      <CardHeader>
        <CardTitle className="flex items-center text-secondary-800">
          <Image className="text-primary-700 mr-2" size={20} />
          Imagen de la Noticia
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!imagePreview ? (
          <>
            {/* Upload Zone */}
            <div
              data-testid="upload-zone"
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                isDragOver 
                  ? 'border-primary-400 bg-primary-50' 
                  : 'border-gray-300 hover:border-primary-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="space-y-4">
                <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto flex items-center justify-center">
                  <CloudUpload className="text-secondary-400" size={32} />
                </div>
                <div>
                  <p className="text-secondary-800 font-medium">Arrastra una imagen aquí</p>
                  <p className="text-sm text-secondary-600">o haz clic para seleccionar</p>
                </div>
                <div className="text-xs text-secondary-400">
                  PNG, JPG hasta 5MB
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileInputChange}
                data-testid="file-input"
              />
            </div>

            {/* Upload Progress */}
            {uploadMutation.isPending && (
              <div data-testid="upload-progress" className="space-y-2">
                <div className="flex items-center justify-between text-sm text-secondary-600">
                  <span>Subiendo imagen...</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <Progress value={uploadProgress} className="w-full" />
              </div>
            )}
          </>
        ) : (
          /* Image Preview */
          <div data-testid="image-preview" className="space-y-3">
            <div className="relative">
              <img
                src={imagePreview}
                alt="Vista previa"
                className="w-full h-48 object-cover rounded-lg"
                data-testid="preview-image"
              />
              <Button
                type="button"
                size="icon"
                variant="destructive"
                className="absolute top-2 right-2 w-8 h-8 rounded-full"
                onClick={handleRemoveImage}
                data-testid="button-remove-image"
              >
                <X size={16} />
              </Button>
            </div>
            <p className="text-sm text-secondary-600" data-testid="text-image-info">
              Imagen cargada exitosamente
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
