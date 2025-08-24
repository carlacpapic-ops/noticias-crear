import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertNewsArticleSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import PDFDocument from "pdfkit";

// Configure multer for image uploads
const upload = multer({
  storage: multer.diskStorage({
    destination: async (req, file, cb) => {
      const uploadDir = path.join(process.cwd(), 'uploads');
      try {
        await fs.mkdir(uploadDir, { recursive: true });
      } catch (error) {
        // Directory might already exist
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes (PNG, JPG, JPEG, GIF, WebP)'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Upload image endpoint
  app.post("/api/upload-image", upload.single('image'), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No se proporcionó ninguna imagen" });
      }

      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({
        imageUrl,
        imageName: req.file.originalname,
        message: "Imagen subida exitosamente"
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      res.status(500).json({ message: "Error al subir la imagen" });
    }
  });

  // Serve uploaded images
  app.use('/uploads', async (req, res, next) => {
    try {
      const filePath = path.join(process.cwd(), 'uploads', req.path);
      await fs.access(filePath);
      res.sendFile(filePath);
    } catch {
      res.status(404).json({ message: "Imagen no encontrada" });
    }
  });

  // Generate PDF endpoint
  app.post("/api/generate-pdf", async (req, res) => {
    try {
      const validatedData = insertNewsArticleSchema.parse(req.body);
      
      // Create PDF
      const doc = new PDFDocument({ margin: 50 });
      const filename = `noticia-${Date.now()}.pdf`;

      // Set response headers for PDF download
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

      // Pipe PDF to response
      doc.pipe(res);

      // Add content to PDF
      doc.fontSize(24)
         .font('Times-Bold')
         .text(validatedData.title, { align: 'center' });

      doc.moveDown(0.5);

      doc.fontSize(16)
         .font('Times-Italic')
         .text(validatedData.subtitle, { align: 'center' });

      doc.moveDown(0.5);

      doc.fontSize(12)
         .font('Times-Roman');
      
      // Guardar la posición Y actual para mantener ambos textos en la misma línea
      const authorDateY = doc.y;
      
      // Texto del autor (izquierda)
      doc.text(`Por: ${validatedData.author}`, 50, authorDateY, { align: 'left' });
      
      // Texto de la fecha (derecha, en la misma línea)
      doc.text(`Fecha: ${new Date().toLocaleDateString('es-ES', {
         year: 'numeric',
         month: 'long',
         day: 'numeric'
       })}`, 50, authorDateY, { align: 'right' });

      doc.moveDown(1);

      // Add a line separator
      doc.moveTo(50, doc.y)
         .lineTo(550, doc.y)
         .stroke();

      doc.moveDown(1);

      // Add image if provided
      if (validatedData.imageUrl) {
        try {
          const imagePath = path.join(process.cwd(), 'uploads', path.basename(validatedData.imageUrl));
          await fs.access(imagePath);
          
          const imageX = 50;
          const imageY = doc.y;
          const imageWidth = 495;
          const imageHeight = 250;
          
          // Colocar la imagen manteniendo proporciones, centrada en el espacio asignado
          doc.image(imagePath, imageX, imageY, {
            fit: [imageWidth, imageHeight],
            align: 'center',
            valign: 'center'
          });
          
          // Espacio fijo después de la imagen para evitar superposición
          doc.y = imageY + imageHeight + 20; // Posición exacta después de la imagen
          doc.moveDown(0.5); // Espacio adicional
        } catch (imageError) {
          console.warn('Could not add image to PDF:', imageError);
        }
      }

      // Add body text
      doc.fontSize(13.5)
         .font('Times-Roman')
         .text(validatedData.body, {
           align: 'justify',
           lineGap: 4
         });

      // Finalize PDF
      doc.end();

      // Save article to storage (optional)
      await storage.createNewsArticle(validatedData);

    } catch (error) {
      console.error('Error generating PDF:', error);
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Error interno del servidor" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
