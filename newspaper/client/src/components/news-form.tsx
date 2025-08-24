import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit, User } from "lucide-react";
import { insertNewsArticleSchema, type InsertNewsArticle } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ImageUpload from "@/components/image-upload";
import { useState, useEffect } from "react";

interface NewsFormProps {
  newsData: Partial<InsertNewsArticle>;
  updateNewsData: (field: keyof InsertNewsArticle, value: string) => void;
  imagePreview: string | null;
  setImagePreview: (url: string | null) => void;
}

export default function NewsForm({ newsData, updateNewsData, imagePreview, setImagePreview }: NewsFormProps) {
  const [charCount, setCharCount] = useState(0);
  
  const form = useForm<InsertNewsArticle>({
    resolver: zodResolver(insertNewsArticleSchema),
    defaultValues: {
      author: "",
      title: "",
      subtitle: "",
      body: "",
      imageUrl: undefined,
      imageName: undefined,
    },
    mode: "onChange",
  });

  // Update character count
  useEffect(() => {
    const bodyValue = form.watch("body") || "";
    setCharCount(bodyValue.length);
  }, [form.watch("body")]);

  // Sync form with parent state
  useEffect(() => {
    if (newsData) {
      form.reset(newsData);
    }
  }, [newsData, form]);

  const handleFieldChange = (field: keyof InsertNewsArticle, value: string) => {
    form.setValue(field, value);
    updateNewsData(field, value);
  };

  const handleImageUpload = (imageUrl: string, imageName: string) => {
    updateNewsData("imageUrl", imageUrl);
    updateNewsData("imageName", imageName);
    setImagePreview(imageUrl);
  };

  const handleImageRemove = () => {
    updateNewsData("imageUrl", "");
    updateNewsData("imageName", "");
    setImagePreview(null);
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-material">
        <CardHeader>
          <CardTitle className="flex items-center text-secondary-800">
            <Edit className="text-primary-700 mr-2" size={20} />
            Información de la Noticia
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <div className="space-y-6">
              {/* Author Field */}
              <FormField
                control={form.control}
                name="author"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary-800 font-medium">
                      Autor <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          {...field}
                          data-testid="input-author"
                          placeholder="Nombre del autor"
                          className="pr-10"
                          onChange={(e) => {
                            field.onChange(e);
                            handleFieldChange("author", e.target.value);
                          }}
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                          <User className="text-secondary-400" size={16} />
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Title Field */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary-800 font-medium">
                      Titular <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        data-testid="input-title"
                        placeholder="Titular de la noticia"
                        onChange={(e) => {
                          field.onChange(e);
                          handleFieldChange("title", e.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Subtitle Field */}
              <FormField
                control={form.control}
                name="subtitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary-800 font-medium">
                      Bajada <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        data-testid="textarea-subtitle"
                        placeholder="Resumen o bajada de la noticia"
                        rows={3}
                        className="resize-none"
                        onChange={(e) => {
                          field.onChange(e);
                          handleFieldChange("subtitle", e.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Body Field */}
              <FormField
                control={form.control}
                name="body"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-secondary-800 font-medium">
                      Cuerpo de la Noticia <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        data-testid="textarea-body"
                        placeholder="Contenido completo de la noticia..."
                        rows={8}
                        className="resize-y"
                        onChange={(e) => {
                          field.onChange(e);
                          handleFieldChange("body", e.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                    <div className="flex justify-between text-xs text-secondary-600">
                      <span>Mínimo 100 caracteres recomendado</span>
                      <span data-testid="text-char-count">{charCount} caracteres</span>
                    </div>
                  </FormItem>
                )}
              />
            </div>
          </Form>
        </CardContent>
      </Card>

      <ImageUpload
        onImageUpload={handleImageUpload}
        onImageRemove={handleImageRemove}
        imagePreview={imagePreview}
      />
    </div>
  );
}
