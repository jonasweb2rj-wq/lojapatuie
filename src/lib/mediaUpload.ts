import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, storage } from './firebase';

/**
 * Faz upload de foto ou vídeo diretamente do dispositivo.
 * Usa Firebase Storage quando autenticado na nuvem e faz fallback seguro
 * para preview otimizado (data URL compacta) apenas se o Storage não estiver acessível.
 */
export async function uploadMediaFile(
  file: File,
  folder: 'products/images' | 'products/videos' = 'products/images'
): Promise<{ url: string; mode: 'cloud' | 'local' }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').toLowerCase();
  const objectPath = `${folder}/${Date.now()}-${safeName}`;

  if (auth.currentUser) {
    try {
      const storageRef = ref(storage, objectPath);
      const snapshot = await uploadBytes(storageRef, file, {
        contentType: file.type,
      });
      const url = await getDownloadURL(snapshot.ref);
      return { url, mode: 'cloud' };
    } catch (error) {
      console.warn('Firebase Storage indisponível, usando pré-visualização local:', error);
    }
  }

  // Fallback local seguro para imagens (compactada via canvas) ou URL temporária para vídeo
  if (file.type.startsWith('image/')) {
    const dataUrl = await compressImageToDataUrl(file, 960, 0.8);
    return { url: dataUrl, mode: 'local' };
  }

  const objectUrl = URL.createObjectURL(file);
  return { url: objectUrl, mode: 'local' };
}

function compressImageToDataUrl(file: File, maxWidth: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagem inválida.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
